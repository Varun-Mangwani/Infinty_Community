import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import {
  canAccessProjectWorkspace,
  canCreateProjectTask,
} from "@/lib/permissions";
import { taskCreateSchema } from "@/lib/validators";
import { createNotification, logActivity } from "@/lib/notifications";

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

  const tasks = await db.projectTask.findMany({
    where: { projectId: id },
    include: {
      assignee: { select: { id: true, name: true, username: true } },
      createdBy: { select: { id: true, name: true, username: true } },
    },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
  });
  return NextResponse.json({ tasks });
}

export async function POST(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const project = await db.project.findUnique({
    where: { id },
    include: { members: { where: { userId: user.id } } },
  });
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const memberRole = project.members[0]?.role;
  if (!canCreateProjectTask(user.role, project.ownerId, user.id, memberRole)) {
    return NextResponse.json(
      { error: "Only project owners, co-admins, maintainers, or bug hunters can create tasks." },
      { status: 403 },
    );
  }

  const body = await req.json();
  const parsed = taskCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const task = await db.projectTask.create({
    data: {
      projectId: project.id,
      title: d.title,
      description: d.description,
      status: d.status,
      priority: d.priority,
      assigneeId: d.assigneeId || null,
      dueDate: d.dueDate ? new Date(d.dueDate) : null,
      githubIssueUrl: d.githubIssueUrl || null,
      createdById: user.id,
      historyJson: JSON.stringify([
        { at: new Date().toISOString(), by: user.name, event: "Created task" },
      ]),
    },
    include: {
      assignee: { select: { id: true, name: true, username: true } },
    },
  });

  if (task.assigneeId && task.assigneeId !== user.id) {
    await createNotification({
      userId: task.assigneeId,
      type: "task_assigned",
      title: `Task assigned: ${task.title}`,
      body: `${user.name} assigned you a task in ${project.name}.`,
      link: "/dashboard/tasks",
    });
  }

  await logActivity({
    projectId: project.id,
    actorId: user.id,
    type: "task_created",
    summary: `${user.name} created task "${task.title}"`,
  });

  return NextResponse.json({ task }, { status: 201 });
}
