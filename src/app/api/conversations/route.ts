import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { directConversationSchema } from "@/lib/validators";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const conversations = await db.conversation.findMany({
    where: {
      OR: [
        { type: "channel" },
        { members: { some: { userId: user.id } } },
      ],
    },
    include: {
      channel: { select: { slug: true, name: true } },
      project: { select: { id: true, slug: true, name: true } },
      members: {
        include: {
          user: { select: { id: true, name: true, username: true } },
        },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: { sender: { select: { name: true, username: true } } },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ conversations });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = directConversationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a valid recipient username." },
      { status: 400 },
    );
  }

  const recipient = await db.user.findUnique({
    where: { username: parsed.data.recipientUsername },
    select: { id: true, name: true, username: true },
  });

  if (!recipient) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (recipient.id === user.id) {
    return NextResponse.json(
      { error: "You cannot start a direct message with yourself." },
      { status: 400 },
    );
  }

  const existing = await db.conversation.findFirst({
    where: {
      type: "direct",
      AND: [
        { members: { some: { userId: user.id } } },
        { members: { some: { userId: recipient.id } } },
      ],
    },
  });

  if (existing) {
    return NextResponse.json({ conversation: existing });
  }

  const created = await db.conversation.create({
    data: {
      type: "direct",
      title: `${user.name} & ${recipient.name}`,
      members: {
        create: [{ userId: user.id }, { userId: recipient.id }],
      },
    },
  });

  return NextResponse.json({ conversation: created }, { status: 201 });
}
