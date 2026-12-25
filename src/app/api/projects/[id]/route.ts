import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import {
  canAccessProjectWorkspace,
  canManageProject,
} from "@/lib/permissions";
import { projectInputSchema } from "@/lib/validators";
import { parseGitHubRepoUrl } from "@/lib/github";
import { sanitizeImageReference } from "@/lib/storage";
import { logActivity } from "@/lib/notifications";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  const user = await getSessionUser();
  const { id } = await params;
  const project = await db.project.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      owner: { select: { id: true, name: true, username: true } },
      members: {
        include: {
          user: { select: { id: true, name: true, username: true } },
        },
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const isMember = Boolean(
    user && project.members.some((m) => m.user.id === user.id),
  );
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

  return NextResponse.json({ project });
}

export async function PATCH(req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await db.project.findUnique({
    where: { id },
    include: { members: { where: { userId: user.id } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const memberRole = existing.members[0]?.role;
  if (!canManageProject(user.role, existing.ownerId, user.id, memberRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = projectInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const repoParsed =
      data.repoUrl !== undefined
        ? data.repoUrl
          ? parseGitHubRepoUrl(data.repoUrl)
          : null
        : undefined;

    const updated = await db.project.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.tagline !== undefined && { tagline: data.tagline }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.difficulty !== undefined && { difficulty: data.difficulty }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.lifecycleStatus !== undefined && {
          lifecycleStatus: data.lifecycleStatus,
        }),
        ...(data.visibility !== undefined && { visibility: data.visibility }),
        ...(data.maxContributors !== undefined && {
          maxContributors: data.maxContributors,
        }),
        ...(data.license !== undefined && { license: data.license }),
        ...(data.contributionPath !== undefined && {
          contributionPath: data.contributionPath,
        }),
        ...(data.documentation !== undefined && {
          documentation: data.documentation,
        }),
        ...(data.skills !== undefined && {
          skillsJson: JSON.stringify(data.skills),
        }),
        ...(data.techStack !== undefined && {
          techStackJson: JSON.stringify(data.techStack),
        }),
        ...(data.goals !== undefined && {
          goalsJson: JSON.stringify(data.goals),
        }),
        ...(data.setupSteps !== undefined && {
          setupStepsJson: JSON.stringify(data.setupSteps),
        }),
        ...(data.contributionGuidance !== undefined && {
          contributionGuidanceJson: JSON.stringify(data.contributionGuidance),
        }),
        ...(data.coverImage !== undefined && {
          coverImage: sanitizeImageReference(data.coverImage),
        }),
        ...(data.bannerImage !== undefined && {
          bannerImage: sanitizeImageReference(data.bannerImage),
        }),
        ...(repoParsed !== undefined && {
          repoUrl: repoParsed?.normalizedUrl ?? null,
          repoDisplay: repoParsed?.display ?? null,
          repoConnectionState: repoParsed ? "app_not_installed" : "not_linked",
        }),
      },
    });

    await logActivity({
      projectId: updated.id,
      actorId: user.id,
      type: "project_updated",
      summary: `${user.name} updated ${updated.name}`,
    });

    revalidateTag("projects", "max");

    return NextResponse.json({ project: updated });
  } catch (err) {
    console.error("Update project error:", err);
    return NextResponse.json(
      { error: "Unable to update project." },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await db.project.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (!canManageProject(user.role, existing.ownerId, user.id, null)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.project.delete({ where: { id } });
  revalidateTag("projects", "max");
  return NextResponse.json({ ok: true });
}
