import Link from "next/link";
import { ArrowUpRight, Pencil, Plus } from "lucide-react";
import { requirePageUser } from "@/lib/require-page-user";
import { listUserProjects } from "@/lib/repositories/projects";
import { ProjectCover } from "@/components/project-cover";
import { DifficultyBadge, StatusBadge } from "@/components/status-badge";
import { ReopenProjectButton } from "@/components/reopen-project-button";

export const dynamic = "force-dynamic";

export default async function DashboardProjectsPage() {
  const user = await requirePageUser("/dashboard/projects");
  const projects = await listUserProjects(user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[#27272A] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            My Projects
          </h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Projects you created or joined as an approved contributor.
          </p>
        </div>
        <Link
          href="/dashboard/projects/new"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-sm border border-white bg-white px-4 text-xs font-medium text-black hover:bg-transparent hover:text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Create project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-[#3F3F46] bg-[#0A0A0A] px-6 py-16 text-center">
          <h2 className="text-sm font-medium text-white">No projects yet</h2>
          <p className="mt-1.5 max-w-md text-xs text-[#A1A1AA]">
            Publish your first open-source project or request enrollment in an existing one.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/dashboard/projects/new"
              className="inline-flex h-9 items-center rounded-sm border border-white bg-white px-4 text-xs font-medium text-black"
            >
              Publish a project
            </Link>
            <Link
              href="/dashboard/explore"
              className="inline-flex h-9 items-center rounded-sm border border-[#27272A] px-4 text-xs text-white"
            >
              Explore directory
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => {
            const isOwner = p.ownerId === user.id || user.role === "SUPER_ADMIN";
            return (
              <article
                key={p.slug}
                className="flex flex-col overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]"
              >
                <ProjectCover
                  src={p.coverImage}
                  alt={p.coverAlt}
                  monogram={p.monogram}
                  aspectClass="aspect-[16/9]"
                />
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] tracking-wider text-[#71717A] uppercase">
                        {p.category}
                      </span>
                      <StatusBadge status={p.status} />
                    </div>
                    <h2 className="mt-2 text-base font-semibold text-white">
                      <Link href={`/projects/${p.slug}`} className="hover:underline">
                        {p.name}
                      </Link>
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs text-[#A1A1AA]">
                      {p.tagline}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <DifficultyBadge difficulty={p.difficulty} />
                      <span className="rounded-sm border border-[#27272A] bg-[#050505] px-2 py-0.5 font-mono text-[10px] text-[#71717A] uppercase">
                        {p.visibility ?? "public"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#27272A] pt-3 text-xs">
                    {isOwner && p.id && p.lifecycleStatus === "done" ? (
                      <ReopenProjectButton projectId={p.id} />
                    ) : isOwner && p.id ? (
                      <Link
                        href={`/dashboard/projects/${p.id}/edit`}
                        className="inline-flex items-center gap-1 text-[#A1A1AA] hover:text-white"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Link>
                    ) : (
                      <span className="font-mono text-[11px] text-[#71717A]">
                        Member
                      </span>
                    )}
                    <Link
                      href={`/projects/${p.slug}`}
                      className="inline-flex items-center gap-1 font-medium text-white hover:text-[#D4D4D8]"
                    >
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
