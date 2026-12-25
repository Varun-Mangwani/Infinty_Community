import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import {
  canAccessProjectWorkspace,
  canContributeContent,
} from "@/lib/permissions";
import { postCreateSchema } from "@/lib/validators";
import { logActivity, notifyMentions } from "@/lib/notifications";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeImageReference } from "@/lib/storage";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const channelSlug = searchParams.get("channel");
  const projectId = searchParams.get("projectId");
  const q = searchParams.get("q")?.trim();

  const where: Record<string, unknown> = {};
  if (channelSlug) {
    const ch = await db.communityChannel.findUnique({ where: { slug: channelSlug } });
    if (!ch) return NextResponse.json({ posts: [] });
    where.channelId = ch.id;
  }
  if (projectId) {
    where.projectId = projectId;
  }
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { body: { contains: q } },
    ];
  }

  const posts = await db.communityPost.findMany({
    where,
    include: {
      author: { select: { id: true, name: true, username: true, role: true } },
      channel: { select: { slug: true, name: true } },
      _count: { select: { replies: true } },
    },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    take: 50,
  });

  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to create a discussion post." },
      { status: 401 },
    );
  }

  const rate = checkRateLimit(`community:post:${user.id}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Posting too quickly. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const body = await req.json();
  const parsed = postCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { title, body: postBody, posterImage, channelSlug, projectId } = parsed.data;
  if (!channelSlug && !projectId) {
    return NextResponse.json(
      { error: "A channel or project is required." },
      { status: 400 },
    );
  }

  let channelId: string | null = null;
  let link = "/community";

  if (channelSlug) {
    const ch = await db.communityChannel.findUnique({ where: { slug: channelSlug } });
    if (!ch) {
      return NextResponse.json({ error: "Channel not found." }, { status: 404 });
    }
    channelId = ch.id;
    link = `/community/${ch.slug}`;
  }

  if (projectId) {
    const project = await db.project.findUnique({
      where: { id: projectId },
      include: { members: { where: { userId: user.id } } },
    });
    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    const member = project.members[0];
    if (
      !canAccessProjectWorkspace(
        project.visibility,
        user.role,
        project.ownerId,
        user.id,
        Boolean(member),
      )
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!canContributeContent(member?.role)) {
      return NextResponse.json(
        { error: "Readers cannot create posts in this project." },
        { status: 403 },
      );
    }
    link = `/projects/${project.slug}`;
  }

  const post = await db.communityPost.create({
    data: {
      title,
      body: postBody,
      posterImage: sanitizeImageReference(posterImage),
      authorId: user.id,
      channelId,
      projectId: projectId ?? null,
    },
    include: {
      author: { select: { id: true, name: true, username: true, role: true } },
      channel: { select: { slug: true, name: true } },
      _count: { select: { replies: true } },
    },
  });

  await notifyMentions({
    text: `${title} ${postBody}`,
    actorId: user.id,
    actorName: user.name,
    contextTitle: title,
    link,
  });

  if (projectId) {
    await logActivity({
      projectId,
      actorId: user.id,
      type: "discussion_created",
      summary: `${user.name} started discussion "${title}"`,
    });
  }

  return NextResponse.json({ post }, { status: 201 });
}
