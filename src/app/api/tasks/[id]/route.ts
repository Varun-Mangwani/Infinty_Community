import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { canClaimTask, canManageProjectTasks } from "@/lib/permissions";
import { parseJsonArray, taskUpdateSchema } from "@/lib/validators";
import { createNotification, logActivity } from "@/lib/notifications";

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const task = await db.projectTask.findUnique({
    where: { id },
    include: {
      project: {
        include: { members: { where: { userId: user.id } } },
      },
    },
  });

  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const member = task.project.members[0];
  const isStaff = canManageProjectTasks(
    user.role,
    task.project.ownerId,
    user.id,
    member?.role,
  );
  const isAssignee = task.assigneeId === user.id;
  const isProjectMember = Boolean(member);

  const body = await req.json();

  // Allow eligible approved project members to claim an unassigned task
  if (body.action === "claim") {
    if (!isProjectMember && !isStaff) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!canClaimTask(member?.role, isStaff, task.status, task.priority)) {
      return NextResponse.json(
        {
          error:
            member?.role === "READER"
              ? "Readers cannot claim tasks."
              : "Developing members can only claim backlog or todo non-urgent starter tasks.",
        },
        { status: 403 },
      );
    }
    if (task.assigneeId && task.assigneeId !== user.id) {
      return NextResponse.json(
        { error: "Task is already assigned." },
        { status: 409 },
      );
    }

    const history = parseJsonArray<{ at: string; by: string; event: string }>(
      task.historyJson,
    );
    history.push({
      at: new Date().toISOString(),
      by: user.name,
      event: "Claimed task",
    });

    const claimed = await db.projectTask.update({
      where: { id },
      data: {
        assigneeId: user.id,
        status: task.status === "backlog" ? "todo" : task.status,
        historyJson: JSON.stringify(history.slice(-20)),
      },
    });
    return NextResponse.json({ task: claimed });
  }

  if (!isStaff && !isAssignee) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = taskUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const history = parseJsonArray<{ at: string; by: string; event: string }>(
    task.historyJson,
  );
  if (d.status && d.status !== task.status) {
    history.push({
      at: new Date().toISOString(),
      by: user.name,
      event: `Moved status ${task.status} → ${d.status}`,
    });
  }

  const updated = await db.projectTask.update({
    where: { id },
    data: {
      ...(d.title !== undefined && isStaff && { title: d.title }),
      ...(d.description !== undefined && isStaff && { description: d.description }),
      ...(d.status !== undefined && { status: d.status }),
      ...(d.priority !== undefined && isStaff && { priority: d.priority }),
      ...(d.assigneeId !== undefined && isStaff && { assigneeId: d.assigneeId || null }),
      ...(d.githubIssueUrl !== undefined && isStaff && {
        githubIssueUrl: d.githubIssueUrl || null,
      }),
      historyJson: JSON.stringify(history.slice(-20)),
    },
  });

  if (d.status && d.status !== task.status) {
    if (task.project.ownerId !== user.id) {
      await createNotification({
        userId: task.project.ownerId,
        type: "task_status",
        title: `Task updated: ${updated.title}`,
        body: `${user.name} moved status to ${d.status.replace("_", " ")} in ${task.project.name}.`,
        link: `/projects/${task.project.slug}`,
      });
    }
    await logActivity({
      projectId: task.projectId,
      actorId: user.id,
      type: "task_status",
      summary: `${user.name} moved "${updated.title}" to ${d.status.replace("_", " ")}`,
    });
  }

  return NextResponse.json({ task: updated });
}

export async function DELETE(_req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const task = await db.projectTask.findUnique({
    where: { id },
    include: {
      project: { include: { members: { where: { userId: user.id } } } },
    },
  });
  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const memberRole = task.project.members[0]?.role;
  if (!canManageProjectTasks(user.role, task.project.ownerId, user.id, memberRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.projectTask.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
