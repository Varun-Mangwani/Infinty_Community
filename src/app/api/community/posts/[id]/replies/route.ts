import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { replyCreateSchema } from "@/lib/validators";
import { notifyMentions } from "@/lib/notifications";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const replies = await db.discussionReply.findMany({
    where: { postId: id },
    include: {
      author: { select: { id: true, name: true, username: true, role: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ replies });
}

export async function POST(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to reply." }, { status: 401 });
  }

  const { id } = await params;
  const post = await db.communityPost.findUnique({
    where: { id },
    include: {
      channel: { select: { slug: true } },
      project: { select: { slug: true } },
    },
  });
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = replyCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Reply cannot be empty." }, { status: 400 });
  }

  const reply = await db.discussionReply.create({
    data: {
      postId: post.id,
      authorId: user.id,
      parentId: parsed.data.parentId ?? null,
      body: parsed.data.body,
    },
    include: {
      author: { select: { id: true, name: true, username: true, role: true } },
    },
  });

  const link = post.channel
    ? `/community/${post.channel.slug}`
    : post.project
      ? `/projects/${post.project.slug}`
      : "/community";

  await notifyMentions({
    text: parsed.data.body,
    actorId: user.id,
    actorName: user.name,
    contextTitle: `Reply on: ${post.title}`,
    link,
  });

  return NextResponse.json({ reply }, { status: 201 });
}
