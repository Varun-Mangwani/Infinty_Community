import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { canManageProject } from "@/lib/permissions";
import { enrollmentDecisionSchema } from "@/lib/validators";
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
  const body = await req.json();
  const parsed = enrollmentDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  const enrollment = await db.enrollmentRequest.findUnique({
    where: { id },
    include: {
      project: {
        include: {
          members: { where: { userId: user.id } },
          _count: { select: { members: true } },
        },
      },
      user: { select: { id: true, name: true, username: true } },
    },
  });

  if (!enrollment) {
    return NextResponse.json({ error: "Enrollment request not found" }, { status: 404 });
  }

  const { action, reviewNote } = parsed.data;

  if (action === "withdraw") {
    if (enrollment.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (enrollment.status !== "pending") {
      return NextResponse.json(
        { error: "Only pending requests can be withdrawn." },
        { status: 409 },
      );
    }

    const updated = await db.enrollmentRequest.update({
      where: { id },
      data: { status: "withdrawn" },
    });
    return NextResponse.json({ enrollment: updated });
  }

  const memberRole = enrollment.project.members[0]?.role;
  if (
    !canManageProject(
      user.role,
      enrollment.project.ownerId,
      user.id,
      memberRole,
    )
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (enrollment.status !== "pending") {
    return NextResponse.json(
      { error: "This request has already been processed." },
      { status: 409 },
    );
  }

  if (action === "approve") {
    try {
      const updated = await db.$transaction(async (tx) => {
        const currentCount = await tx.projectMember.count({
          where: { projectId: enrollment.projectId },
        });
        if (currentCount >= enrollment.project.maxContributors) {
          throw new Error("CAPACITY_FULL");
        }

        const updatedReq = await tx.enrollmentRequest.update({
          where: { id },
          data: {
            status: "approved",
            reviewNote,
            reviewedBy: user.id,
            reviewedAt: new Date(),
          },
        });

        await tx.projectMember.upsert({
          where: {
            projectId_userId: {
              projectId: enrollment.projectId,
              userId: enrollment.userId,
            },
          },
          update: {},
          create: {
            projectId: enrollment.projectId,
            userId: enrollment.userId,
            role: "CONTRIBUTOR",
            focus: "Contributor",
          },
        });

        // Add approved member to project chat conversation
        const room = await tx.conversation.findFirst({
          where: { projectId: enrollment.projectId, type: "project" },
        });
        if (room) {
          await tx.conversationMember.upsert({
            where: {
              conversationId_userId: {
                conversationId: room.id,
                userId: enrollment.userId,
              },
            },
            update: {},
            create: { conversationId: room.id, userId: enrollment.userId },
          });
        }

        const nextCount = currentCount + 1;
        if (nextCount >= enrollment.project.maxContributors) {
          await tx.project.update({
            where: { id: enrollment.projectId },
            data: { status: "full" },
          });
        }

        return updatedReq;
      });

      await createNotification({
        userId: enrollment.userId,
        type: "enrollment_decision",
        title: `Enrollment approved: ${enrollment.project.name}`,
        body:
          reviewNote ||
          "Approved for roster access. Use fork + PR for repository contributions.",
        link: `/projects/${enrollment.project.slug}`,
      });

      await logActivity({
        projectId: enrollment.projectId,
        actorId: user.id,
        type: "enrollment_approved",
        summary: `${user.name} approved ${enrollment.user.name} for ${enrollment.project.name}`,
      });

      return NextResponse.json({ enrollment: updated });
    } catch (err) {
      if (err instanceof Error && err.message === "CAPACITY_FULL") {
        return NextResponse.json(
          { error: "Cannot approve: project roster is at capacity." },
          { status: 409 },
        );
      }
      console.error("Approve enrollment error:", err);
      return NextResponse.json(
        { error: "Unable to approve enrollment." },
        { status: 500 },
      );
    }
  }

  const rejected = await db.enrollmentRequest.update({
    where: { id },
    data: {
      status: "rejected",
      reviewNote,
      reviewedBy: user.id,
      reviewedAt: new Date(),
    },
  });

  await createNotification({
    userId: enrollment.userId,
    type: "enrollment_decision",
    title: `Enrollment update: ${enrollment.project.name}`,
    body: reviewNote || "Your enrollment request was not approved at this time.",
    link: `/projects/${enrollment.project.slug}`,
  });

  return NextResponse.json({ enrollment: rejected });
}
