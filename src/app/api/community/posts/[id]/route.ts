import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { canModifyOwnedContent } from "@/lib/permissions";
import { postCreateSchema } from "@/lib/validators";

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const post = await db.communityPost.findUnique({ where: { id } });
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  if (!canModifyOwnedContent(user.role, post.authorId, user.id)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = postCreateSchema.pick({ title: true, body: true }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid post content." }, { status: 400 });
  }

  const updated = await db.communityPost.update({
    where: { id },
    data: {
      title: parsed.data.title,
      body: parsed.data.body,
      isEdited: true,
    },
  });

  return NextResponse.json({ post: updated });
}

export async function DELETE(_req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const post = await db.communityPost.findUnique({ where: { id } });
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  if (!canModifyOwnedContent(user.role, post.authorId, user.id)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.communityPost.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
