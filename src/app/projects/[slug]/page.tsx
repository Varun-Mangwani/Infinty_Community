import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { canAccessProjectWorkspace, canManageProject, canManageProjectTasks } from "@/lib/permissions";
import { ReopenProjectButton } from "@/components/reopen-project-button";
import { getProjectBySlugFromDb } from "@/lib/repositories/projects";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ProjectDetail } from "@/components/project-detail";

export const dynamic = "force-dynamic";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlugFromDb(slug);
  if (!project) return { title: "Project not found" };
  return { title: project.name, description: project.tagline };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const user = await getSessionUser();
  const project = await getProjectBySlugFromDb(slug);

  if (!project || !project.id) notFound();

  const memberRecord = user
    ? await db.projectMember.findUnique({
        where: { projectId_userId: { projectId: project.id, userId: user.id } },
      })
    : null;

  const isMember = Boolean(memberRecord);
  const canView = canAccessProjectWorkspace(
    project.visibility ?? "public",
    user?.role ?? null,
    project.ownerId ?? "",
    user?.id ?? null,
    isMember,
  );

  if (!canView) notFound();

  const canManage = canManageProject(
    user?.role ?? null,
    project.ownerId ?? "",
    user?.id ?? null,
    memberRecord?.role,
  );

  // Closed/ended projects are non-accessible to non-owners; owners can reopen them
  if (project.lifecycleStatus === "done" && !canManage) {
    notFound();
  }
  const canManageTasks = canManageProjectTasks(
    user?.role ?? null,
    project.ownerId ?? "",
    user?.id ?? null,
    memberRecord?.role,
  );

  const [enrollment, posts, tasks, activities, room] = await Promise.all([
    user
      ? db.enrollmentRequest.findUnique({
          where: {
            projectId_userId: { projectId: project.id, userId: user.id },
          },
          select: { status: true },
        })
      : null,
    db.communityPost.findMany({
      where: { projectId: project.id },
      include: {
        author: { select: { name: true, username: true } },
        _count: { select: { replies: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    db.projectTask.findMany({
      where: { projectId: project.id },
      include: { assignee: { select: { id: true, name: true, username: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    db.activityEvent.findMany({
      where: { projectId: project.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    db.conversation.findFirst({
      where: { projectId: project.id, type: "project" },
      select: { id: true },
    }),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-white">
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {project.lifecycleStatus === "done" && canManage && project.id && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#3F3F46] bg-[#111111] px-4 py-3 text-xs">
            <p className="text-[#D4D4D8]">
              This project is marked <strong className="text-white">Closed / Ended</strong> and is hidden from public clicks. Only you can reopen it.
            </p>
            <ReopenProjectButton projectId={project.id} />
          </div>
        )}
        <ProjectDetail
          project={project}
          currentUser={
            user
              ? {
                  id: user.id,
                  name: user.name,
                  username: user.username,
                  role: user.role,
                }
              : null
          }
          enrollmentStatus={enrollment?.status ?? null}
          isMember={isMember}
          canManage={canManage}
          canManageTasks={canManageTasks}
          chatConversationId={room?.id ?? null}
          initialPosts={posts.map((p) => ({
            ...p,
            createdAt: p.createdAt.toISOString(),
          }))}
          initialTasks={tasks}
          initialActivity={activities.map((a) => ({
            id: a.id,
            summary: a.summary,
            type: a.type,
            createdAt: a.createdAt.toISOString(),
          }))}
        />
      </main>
      <PublicFooter />
    </div>
  );
}
