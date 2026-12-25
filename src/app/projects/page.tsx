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
    <div className="flex min-h-screen flex-col bg-[#050505] text-white">
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <ProjectExplorer projects={projects} />
      </main>
      <PublicFooter />
    </div>
  );
}
