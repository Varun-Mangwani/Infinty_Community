import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import {
  canAccessProjectWorkspace,
  canManageProject,
} from "@/lib/permissions";
import { announcementCreateSchema } from "@/lib/validators";
import { logActivity } from "@/lib/notifications";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  const user = await getSessionUser();
  const { id } = await params;
  const project = await db.project.findUnique({
    where: { id },
    include: { members: user ? { where: { userId: user.id } } : false },
  });
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  const isMember = Boolean(user && Array.isArray(project.members) && project.members.length > 0);
  if (
    !canAccessProjectWorkspace(
      project.visibility,
      user?.role ?? null,
      project.ownerId,
      user?.id ?? null,
      isMember,
    )
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const announcements = await db.announcement.findMany({
    where: { projectId: id },
    include: { author: { select: { name: true, username: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ announcements });
}

export async function POST(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const project = await db.project.findUnique({
    where: { id },
    include: {
      members: true,
    },
  });
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const memberRole = project.members.find((m) => m.userId === user.id)?.role;
  if (!canManageProject(user.role, project.ownerId, user.id, memberRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = announcementCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid announcement." }, { status: 400 });
  }

  const announcement = await db.announcement.create({
    data: {
      projectId: project.id,
      authorId: user.id,
      title: parsed.data.title,
      body: parsed.data.body,
    },
    include: { author: { select: { name: true, username: true } } },
  });

  const recipients = project.members
    .map((m) => m.userId)
    .filter((uid) => uid !== user.id);

  if (recipients.length > 0) {
    await db.notification.createMany({
      data: recipients.map((uid) => ({
        userId: uid,
        type: "announcement",
        title: `Announcement in ${project.name}`,
        body: announcement.title,
        link: `/projects/${project.slug}`,
      })),
    });
  }

  await logActivity({
    projectId: project.id,
    actorId: user.id,
    type: "announcement",
    summary: `${user.name} published announcement "${announcement.title}"`,
  });

  return NextResponse.json({ announcement }, { status: 201 });
}
