import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { enrollmentCreateSchema } from "@/lib/validators";
import { createNotification, logActivity } from "@/lib/notifications";

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to request enrollment." },
      { status: 401 },
    );
  }

  const { id } = await params;
  const project = await db.project.findUnique({
    where: { id },
    include: {
      _count: { select: { members: true } },
    },
  });
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (project.ownerId === user.id) {
    return NextResponse.json(
      { error: "You already own this project." },
      { status: 400 },
    );
  }

  const existingMember = await db.projectMember.findUnique({
    where: { projectId_userId: { projectId: project.id, userId: user.id } },
  });
  if (existingMember) {
    return NextResponse.json(
      { error: "You are already a member of this project." },
      { status: 409 },
    );
  }

  if (project._count.members >= project.maxContributors || project.status === "full") {
    return NextResponse.json(
      { error: "This project roster is currently at capacity." },
      { status: 409 },
    );
  }

  const body = await req.json().catch(() => ({}));
  const parsed = enrollmentCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request note." }, { status: 400 });
  }

  const existingReq = await db.enrollmentRequest.findUnique({
    where: { projectId_userId: { projectId: project.id, userId: user.id } },
  });

  if (existingReq && existingReq.status === "pending") {
    return NextResponse.json(
      { error: "You already have a pending request for this project." },
      { status: 409 },
    );
  }

  const request = existingReq
    ? await db.enrollmentRequest.update({
        where: { id: existingReq.id },
        data: {
          status: "pending",
          message: parsed.data.message,
          reviewNote: "",
          reviewedBy: null,
          reviewedAt: null,
        },
      })
    : await db.enrollmentRequest.create({
        data: {
          projectId: project.id,
          userId: user.id,
          message: parsed.data.message,
          status: "pending",
        },
      });

  await createNotification({
    userId: project.ownerId,
    type: "enrollment_request",
    title: `New enrollment request: ${project.name}`,
    body: `${user.name} (@${user.username}) requested to join.`,
    link: "/dashboard/enrollments",
  });

  await logActivity({
    projectId: project.id,
    actorId: user.id,
    type: "enrollment_requested",
    summary: `${user.name} requested to join ${project.name}`,
  });

  return NextResponse.json({ enrollment: request }, { status: 201 });
}
