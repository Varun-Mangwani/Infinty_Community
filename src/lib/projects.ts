import type {
  Project,
  ProjectCategory,
  ProjectDifficulty,
  ProjectFilters,
  ProjectLifecycleStatus,
  ProjectStatus,
  RepoConnectionState,
} from "@/types/project";

export const DEFAULT_FILTERS: ProjectFilters = {
  query: "",
  category: "all",
  difficulty: "all",
  status: "all",
  lifecycleStatus: "all",
  technology: "all",
  sort: "updated",
};

const DIFFICULTY_RANK: Record<ProjectDifficulty, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

export function getAllCategories(projects: Project[]): ProjectCategory[] {
  return Array.from(new Set(projects.map((p) => p.category))).sort((a, b) =>
    a.localeCompare(b),
  );
}

export function getAllTechnologies(projects: Project[]): string[] {
  const set = new Set<string>();
  for (const project of projects) {
    for (const tech of project.techStack) {
      set.add(tech);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

/**
 * Returns unique languages/technologies strictly from currently RUNNING projects.
 */
export function getRunningLanguages(projects: Project[]): string[] {
  const set = new Set<string>();
  for (const project of projects) {
    const lifecycle = project.lifecycleStatus ?? "running";
    if (lifecycle !== "running") continue;
    for (const tech of project.techStack) {
      set.add(tech);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function formatLifecycleLabel(status: ProjectLifecycleStatus): string {
  switch (status) {
    case "draft":
      return "Draft";
    case "running":
      return "Running";
    case "done":
      return "Done";
  }
}

export function filterAndSortProjects(
  projects: Project[],
  filters: ProjectFilters,
): Project[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const filtered = projects.filter((project) => {
    if (filters.category !== "all" && project.category !== filters.category) {
      return false;
    }
    if (
      filters.difficulty !== "all" &&
      project.difficulty !== filters.difficulty
    ) {
      return false;
    }
    if (filters.status !== "all" && project.status !== filters.status) {
      return false;
    }
    if (
      filters.lifecycleStatus &&
      filters.lifecycleStatus !== "all" &&
      (project.lifecycleStatus ?? "running") !== filters.lifecycleStatus
    ) {
      return false;
    }
    if (
      filters.technology !== "all" &&
      !project.techStack.includes(filters.technology)
    ) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const searchable = [
      project.name,
      project.tagline,
      project.description,
      project.category,
      project.difficulty,
      project.owner.name,
      project.owner.handle,
      ...project.skills,
      ...project.techStack,
    ]
      .join(" ")
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "popular":
        if (b.popularityScore !== a.popularityScore) {
          return b.popularityScore - a.popularityScore;
        }
        return a.name.localeCompare(b.name);
      case "name":
        return a.name.localeCompare(b.name);
      case "open_seats": {
        const openA = Math.max(0, a.seatsTotal - a.seatsFilled);
        const openB = Math.max(0, b.seatsTotal - b.seatsFilled);
        if (openB !== openA) return openB - openA;
        return a.name.localeCompare(b.name);
      }
      case "difficulty": {
        const diff = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
        if (diff !== 0) return diff;
        return a.name.localeCompare(b.name);
      }
      case "updated":
      default:
        return b.updatedAt.localeCompare(a.updatedAt);
    }
  });
}

export function getProjectBySlug(
  projects: Project[],
  slug: string,
): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getOpenSeats(project: Project): number {
  return Math.max(0, project.seatsTotal - project.seatsFilled);
}

export function formatDifficultyLabel(difficulty: ProjectDifficulty): string {
  switch (difficulty) {
    case "beginner":
      return "Beginner";
    case "intermediate":
      return "Intermediate";
    case "advanced":
      return "Advanced";
  }
}

export function formatStatusLabel(status: ProjectStatus): string {
  switch (status) {
    case "recruiting":
      return "Open";
    case "limited":
      return "Limited";
    case "full":
      return "Full";
  }
}

export function describeRepoConnectionState(state: RepoConnectionState): {
  label: string;
  detail: string;
} {
  switch (state) {
    case "link_only_demo":
      return {
        label: "Demo link only",
        detail:
          "External repository reference from local fixtures. No GitHub App is installed and no live sync is active.",
      };
    case "app_not_installed":
      return {
        label: "GitHub App not installed",
        detail:
          "Repository owners must explicitly authorize the GitHub App before issues, PRs, or webhooks can sync.",
      };
    case "not_linked":
      return {
        label: "Repository not linked",
        detail:
          "No repository connection is configured yet. Enrollment and repository permissions remain separate.",
      };
  }
}

export function formatIsoDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function countActiveFilters(filters: ProjectFilters): number {
  let count = 0;
  if (filters.query.trim()) count += 1;
  if (filters.category !== "all") count += 1;
  if (filters.difficulty !== "all") count += 1;
  if (filters.status !== "all") count += 1;
  if (filters.lifecycleStatus && filters.lifecycleStatus !== "all") count += 1;
  if (filters.technology !== "all") count += 1;
  return count;
}
