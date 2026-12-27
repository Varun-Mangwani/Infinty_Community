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
      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-white">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-white" />
        {formatStatusLabel(status)}
      </span>
    );
  }

  if (status === "limited") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.02] px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-[#D4D4D8]">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full border border-[#D4D4D8]"
        />
        {formatStatusLabel(status)}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-transparent px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-[#666666]">
      <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#666666]" />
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
    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.02] px-2.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
      {formatDifficultyLabel(difficulty)}
    </span>
  );
}
