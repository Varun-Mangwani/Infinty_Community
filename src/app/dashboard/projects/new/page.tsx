import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProjectForm } from "@/components/project-form";

export default function NewProjectPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-[#27272A] pb-5">
        <Link
          href="/dashboard/projects"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Projects
        </Link>
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Publish a new project
        </h1>
        <p className="text-xs text-[#A1A1AA]">
          Publish a project with its own workspace, task board, and contributor room.
        </p>
      </div>
      <ProjectForm mode="create" />
    </div>
  );
}
