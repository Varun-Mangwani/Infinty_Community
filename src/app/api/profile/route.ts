import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { parseJsonArray, profileUpdateSchema } from "@/lib/validators";
import { sanitizeImageReference } from "@/lib/storage";

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const updated = await db.user.update({
      where: { id: user.id },
      data: {
        name: parsed.data.name,
        bio: parsed.data.bio,
        location: parsed.data.location,
        githubHandle: parsed.data.githubHandle,
        websiteUrl: parsed.data.websiteUrl,
        avatarUrl: sanitizeImageReference(parsed.data.avatarUrl),
        skillsJson: JSON.stringify(parsed.data.skills),
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        bio: true,
        location: true,
        githubHandle: true,
        websiteUrl: true,
        avatarUrl: true,
        skillsJson: true,
        role: true,
      },
    });

    return NextResponse.json({
      user: {
        ...updated,
        skills: parseJsonArray<string>(updated.skillsJson),
      },
    });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 },
    );
  }
}
