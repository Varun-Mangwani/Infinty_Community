import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/require-page-user";
import { canManageProject } from "@/lib/permissions";
import { parseJsonArray } from "@/lib/validators";
import { ProjectForm } from "@/components/project-form";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageUser("/dashboard/projects");
  const { id } = await params;

  const project = await db.project.findUnique({
    where: { id },
    include: { members: { where: { userId: user.id } } },
  });

  if (!project) notFound();

  const memberRole = project.members[0]?.role;
  if (!canManageProject(user.role, project.ownerId, user.id, memberRole)) {
    return (
      <div className="rounded-sm border border-[#3F3F46] bg-[#0A0A0A] p-8 text-center">
        <h1 className="text-base font-semibold text-white">Access denied</h1>
        <p className="mt-1.5 text-xs text-[#A1A1AA]">
          Only the project owner, co-admin, or platform administrator can edit this project.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-[#27272A] pb-5">
        <Link
          href={`/projects/${project.slug}`}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {project.name}
        </Link>
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Edit {project.name}
        </h1>
      </div>

      <ProjectForm
        mode="edit"
        initial={{
          id: project.id,
          name: project.name,
          slug: project.slug,
          tagline: project.tagline,
          description: project.description,
          category: project.category,
          difficulty: project.difficulty,
          status: project.status,
          lifecycleStatus: project.lifecycleStatus,
          visibility: project.visibility,
          maxContributors: project.maxContributors,
          license: project.license,
          repoUrl: project.repoUrl ?? "",
          coverImage: project.coverImage,
          techStackText: parseJsonArray<string>(project.techStackJson).join(", "),
          skillsText: parseJsonArray<string>(project.skillsJson).join(", "),
          goalsText: parseJsonArray<string>(project.goalsJson).join("\n"),
          setupStepsText: parseJsonArray<string>(project.setupStepsJson).join("\n"),
          documentation: project.documentation,
        }}
      />
    </div>
  );
}
