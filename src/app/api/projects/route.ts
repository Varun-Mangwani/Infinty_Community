import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { listPublicProjects } from "@/lib/repositories/projects";
import { mapPrismaProjectToUI } from "@/lib/project-mapper";
import { projectInputSchema } from "@/lib/validators";
import { parseGitHubRepoUrl } from "@/lib/github";
import { sanitizeImageReference } from "@/lib/storage";
import { logActivity } from "@/lib/notifications";
import { generateMonogram } from "@/lib/monogram";

export async function GET() {
  try {
    const projects = await listPublicProjects();
    return NextResponse.json({ projects });
  } catch (err) {
    console.error("List projects error:", err);
    return NextResponse.json(
      { error: "Unable to load projects." },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to publish a project." },
      { status: 401 },
    );
  }

  try {
    const body = await req.json();
    const parsed = projectInputSchema.safeParse(body);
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

    const existingSlug = await db.project.findUnique({
      where: { slug: data.slug },
    });
    if (existingSlug) {
      return NextResponse.json(
        { error: "A project with this slug already exists." },
        { status: 409 },
      );
    }

    const repoParsed = data.repoUrl ? parseGitHubRepoUrl(data.repoUrl) : null;
    const coverImage = sanitizeImageReference(data.coverImage);
    const bannerImage = sanitizeImageReference(data.bannerImage) || coverImage;
    const monogram = generateMonogram(data.name);

    const created = await db.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          slug: data.slug,
          name: data.name,
          monogram,
          tagline: data.tagline,
          description: data.description,
          category: data.category,
          difficulty: data.difficulty,
          status: data.status,
          lifecycleStatus: data.lifecycleStatus,
          visibility: data.visibility,
          maxContributors: data.maxContributors,
          license: data.license,
          contributionPath: data.contributionPath,
          repoUrl: repoParsed?.normalizedUrl ?? null,
          repoDisplay: repoParsed?.display ?? null,
          repoConnectionState: repoParsed ? "app_not_installed" : "not_linked",
          coverImage,
          bannerImage,
          coverAlt: `${data.name} cover artwork`,
          skillsJson: JSON.stringify(data.skills),
          techStackJson: JSON.stringify(data.techStack),
          goalsJson: JSON.stringify(data.goals),
          setupStepsJson: JSON.stringify(data.setupSteps),
          contributionGuidanceJson: JSON.stringify(data.contributionGuidance),
          documentation:
            data.documentation ||
            `# ${data.name}\n\n${data.description}\n`,
          ownerId: user.id,
          isSeeded: false,
        },
        include: {
          owner: { select: { id: true, name: true, username: true } },
          members: {
            include: {
              user: { select: { id: true, name: true, username: true } },
            },
          },
        },
      });

      await tx.projectMember.create({
        data: {
          projectId: project.id,
          userId: user.id,
          role: "OWNER",
          focus: "Project creator",
        },
      });

      const room = await tx.conversation.create({
        data: {
          type: "project",
          title: `${project.name} Room`,
          projectId: project.id,
        },
      });

      await tx.conversationMember.create({
        data: {
          conversationId: room.id,
          userId: user.id,
        },
      });

      return project;
    });

    await logActivity({
      projectId: created.id,
      actorId: user.id,
      type: "project_created",
      summary: `${user.name} published ${created.name}`,
    });

    revalidateTag("projects", "max");

    return NextResponse.json(
      { project: mapPrismaProjectToUI(created) },
      { status: 201 },
    );
  } catch (err) {
    console.error("Create project error:", err);
    return NextResponse.json(
      { error: "Unable to create project." },
      { status: 500 },
    );
  }
}
