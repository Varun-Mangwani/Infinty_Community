import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { canAccessProjectChat, canContributeContent } from "@/lib/permissions";
import { messageCreateSchema } from "@/lib/validators";
import { createNotification, notifyMentions } from "@/lib/notifications";

interface Params {
  params: Promise<{ id: string }>;
}

async function authorizeConversation(conversationId: string, userId: string | null, globalRole: string | null) {
  const conv = await db.conversation.findUnique({
    where: { id: conversationId },
    include: {
      members: true,
      project: { include: { members: true } },
      channel: { select: { slug: true, name: true } },
    },
  });
  if (!conv) return { conv: null, allowed: false, status: 404 as const };

  if (conv.type === "channel") {
    return { conv, allowed: true, status: 200 as const };
  }

  if (!userId) {
    return { conv, allowed: false, status: 401 as const };
  }

  if (conv.type === "direct") {
    const isParticipant = conv.members.some((m) => m.userId === userId);
    return {
      conv,
      allowed: isParticipant,
      status: isParticipant ? (200 as const) : (403 as const),
    };
  }

  if (conv.type === "project" && conv.project) {
    const isMember = conv.project.members.some((m) => m.userId === userId);
    const allowed = canAccessProjectChat(
      globalRole,
      conv.project.ownerId,
      userId,
      isMember,
    );
    return { conv, allowed, status: allowed ? (200 as const) : (403 as const) };
  }

  return { conv, allowed: false, status: 403 as const };
}

export async function GET(_req: Request, { params }: Params) {
  const user = await getSessionUser();
  const { id } = await params;

  const { conv, allowed, status } = await authorizeConversation(
    id,
    user?.id ?? null,
    user?.role ?? null,
  );
  if (!allowed || !conv) {
    return NextResponse.json(
      { error: status === 404 ? "Conversation not found" : status === 401 ? "Authentication required" : "Forbidden" },
      { status },
    );
  }

  const messages = await db.message.findMany({
    where: { conversationId: id },
    include: {
      sender: { select: { id: true, name: true, username: true, role: true } },
    },
    orderBy: { createdAt: "asc" },
    take: 150,
  });

  if (user) {
    await db.conversationMember.upsert({
      where: { conversationId_userId: { conversationId: id, userId: user.id } },
      update: { lastReadAt: new Date() },
      create: { conversationId: id, userId: user.id, lastReadAt: new Date() },
    });
  }

  return NextResponse.json({ messages });
}

export async function POST(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to send messages." }, { status: 401 });
  }

  const rate = checkRateLimit(`chat:msg:${user.id}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Sending too quickly. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const { id } = await params;
  const { conv, allowed, status } = await authorizeConversation(
    id,
    user.id,
    user.role,
  );
  if (!allowed || !conv) {
    return NextResponse.json(
      { error: status === 404 ? "Conversation not found" : "Forbidden" },
      { status },
    );
  }

  if (conv.type === "project" && conv.project) {
    const member = conv.project.members.find((m) => m.userId === user.id);
    if (!canContributeContent(member?.role)) {
      return NextResponse.json(
        { error: "Readers cannot send messages in this project room." },
        { status: 403 },
      );
    }
  }

  const body = await req.json();
  const parsed = messageCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
  }

  const message = await db.message.create({
    data: {
      conversationId: id,
      senderId: user.id,
      body: parsed.data.body,
    },
    include: {
      sender: { select: { id: true, name: true, username: true, role: true } },
    },
  });

  await db.conversation.update({
    where: { id },
    data: { updatedAt: new Date() },
  });

  await db.conversationMember.upsert({
    where: { conversationId_userId: { conversationId: id, userId: user.id } },
    update: { lastReadAt: new Date() },
    create: { conversationId: id, userId: user.id, lastReadAt: new Date() },
  });

  if (conv.type === "direct") {
    const others = conv.members.filter((m) => m.userId !== user.id);
    for (const other of others) {
      await createNotification({
        userId: other.userId,
        type: "direct_message",
        title: `Message from ${user.name}`,
        body: parsed.data.body,
        link: "/dashboard/messages",
      });
    }
  }

  const mentionLink = conv.channel
    ? `/community/${conv.channel.slug}`
    : conv.project
      ? `/projects/${conv.project.slug}`
      : "/dashboard/messages";

  await notifyMentions({
    text: parsed.data.body,
    actorId: user.id,
    actorName: user.name,
    contextTitle: parsed.data.body,
    link: mentionLink,
  });

  return NextResponse.json({ message }, { status: 201 });
}
