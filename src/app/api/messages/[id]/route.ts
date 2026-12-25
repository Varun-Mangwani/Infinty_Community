import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { canModifyOwnedContent } from "@/lib/permissions";
import { messageCreateSchema } from "@/lib/validators";

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const message = await db.message.findUnique({ where: { id } });
  if (!message) {
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }
  if (!canModifyOwnedContent(user.role, message.senderId, user.id)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = messageCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
  }

  const updated = await db.message.update({
    where: { id },
    data: { body: parsed.data.body, isEdited: true },
  });
  return NextResponse.json({ message: updated });
}

export async function DELETE(_req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const message = await db.message.findUnique({ where: { id } });
  if (!message) {
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }
  if (!canModifyOwnedContent(user.role, message.senderId, user.id)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const deleted = await db.message.update({
    where: { id },
    data: { body: "[Message deleted]", isDeleted: true },
  });
  return NextResponse.json({ message: deleted });
}
