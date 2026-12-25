import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { canModerateCommunity } from "@/lib/permissions";
import { channelCreateSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (!canModerateCommunity(user.role)) {
    return NextResponse.json(
      { error: "Only moderators and administrators can create channels." },
      { status: 403 },
    );
  }

  const body = await req.json();
  const parsed = channelCreateSchema.safeParse(body);
  if (!parsed.success) {
    const first =
      Object.values(parsed.error.flatten().fieldErrors).flat()[0] ??
      "Invalid channel payload.";
    return NextResponse.json({ error: first }, { status: 400 });
  }

  const { name, slug, description, categorySlug } = parsed.data;
  const existing = await db.communityChannel.findUnique({ where: { slug } });
  if (existing) {
    return NextResponse.json(
      { error: "A channel with this slug already exists." },
      { status: 409 },
    );
  }

  const category =
    (await db.communityCategory.findUnique({ where: { slug: categorySlug } })) ??
    (await db.communityCategory.findFirst({ orderBy: { order: "asc" } }));

  if (!category) {
    return NextResponse.json(
      { error: "No channel category available." },
      { status: 400 },
    );
  }

  const channel = await db.$transaction(async (tx) => {
    const ch = await tx.communityChannel.create({
      data: {
        name,
        slug,
        description,
        categoryId: category.id,
        order: 99,
      },
    });
    await tx.conversation.create({
      data: {
        type: "channel",
        title: `#${slug}`,
        channelId: ch.id,
      },
    });
    return ch;
  });

  return NextResponse.json({ channel }, { status: 201 });
}
