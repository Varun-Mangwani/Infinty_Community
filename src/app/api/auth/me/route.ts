import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { parseJsonArray } from "@/lib/validators";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      bio: user.bio,
      location: user.location,
      githubHandle: user.githubHandle,
      websiteUrl: user.websiteUrl,
      avatarUrl: user.avatarUrl,
      skills: parseJsonArray<string>(user.skillsJson),
      role: user.role,
      isSeeded: user.isSeeded,
    },
  });
}
