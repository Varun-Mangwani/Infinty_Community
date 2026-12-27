import type { Metadata } from "next";
import { listPublicProjects } from "@/lib/repositories/projects";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { ProjectExplorer } from "@/components/project-explorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Projects",
  description:
    "Search, filter, and sort open-source projects on Infinity Community.",
};

export default async function ProjectsPage() {
  const projects = await listPublicProjects();
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-white">
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
        <span className="mb-3 block font-mono text-[10px] tracking-[0.22em] text-[#666666] uppercase">
          Open-source directory
        </span>
        <ProjectExplorer projects={projects} />
      </main>
      <PublicFooter />
    </div>
  );
}
