import { listPublicProjects } from "@/lib/repositories/projects";
import { ProjectExplorer } from "@/components/project-explorer";

export const dynamic = "force-dynamic";

export default async function DashboardExplorePage() {
  const projects = await listPublicProjects();
  return (
    <ProjectExplorer
      projects={projects}
      title="Explore projects"
      description="Discover active open-source projects across every domain."
      compactHeader
      defaultView="grid"
    />
  );
}
