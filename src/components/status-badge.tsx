import type { ProjectDifficulty, ProjectStatus } from "@/types/project";
import { formatDifficultyLabel, formatStatusLabel } from "@/lib/projects";

/**
 * Strict monochrome status badge.
 * Uses shape and contrast rather than color:
 * - Open: solid white dot
 * - Limited: hollow ring
 * - Full: muted solid square
 */
export function StatusBadge({ status }: { status: ProjectStatus }) {
  if (status === "recruiting") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#3F3F46] bg-[#111111] px-2 py-0.5 text-[11px] font-medium tracking-wide text-white">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-white" />
        {formatStatusLabel(status)}
      </span>
    );
  }

  if (status === "limited") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#27272A] bg-[#0A0A0A] px-2 py-0.5 text-[11px] font-medium tracking-wide text-[#D4D4D8]">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full border border-[#D4D4D8]"
        />
        {formatStatusLabel(status)}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#27272A] bg-[#0A0A0A] px-2 py-0.5 text-[11px] font-medium tracking-wide text-[#71717A]">
      <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#71717A]" />
      {formatStatusLabel(status)}
    </span>
  );
}

export function DifficultyBadge({
  difficulty,
}: {
  difficulty: ProjectDifficulty;
}) {
  return (
    <span className="inline-flex items-center rounded-sm border border-[#27272A] bg-[#0A0A0A] px-2 py-0.5 font-mono text-[11px] text-[#A1A1AA]">
      {formatDifficultyLabel(difficulty)}
    </span>
  );
}
