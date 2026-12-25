export type ProjectDifficulty = "beginner" | "intermediate" | "advanced";

export type ProjectStatus = "recruiting" | "limited" | "full";

export type ProjectLifecycleStatus = "draft" | "running" | "done";

export type ProjectVisibility = "public" | "private" | "archived";

export type ProjectCategory =
  | "Developer Tools"
  | "Civic Data"
  | "Education"
  | "Accessibility"
  | "Climate"
  | "Infrastructure"
  | "Security";

export type ContributionPath = "fork-and-pr" | "issue-assignment";

export type RepoConnectionState =
  | "link_only_demo"
  | "app_not_installed"
  | "not_linked";

export interface TeamMember {
  name: string;
  handle: string;
  role: "Owner" | "Maintainer" | "Contributor";
  focus: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
  status: "planned" | "in_progress" | "completed";
}

export interface Project {
  id?: string;
  ownerId?: string;
  slug: string;
  name: string;
  monogram: string;
  tagline: string;
  description: string;
  coverImage: string;
  bannerImage: string;
  coverAlt: string;
  category: ProjectCategory;
  difficulty: ProjectDifficulty;
  status: ProjectStatus;
  lifecycleStatus?: ProjectLifecycleStatus;
  visibility?: ProjectVisibility;
  skills: string[];
  techStack: string[];
  goals: string[];
  milestones: ProjectMilestone[];
  owner: TeamMember;
  team: TeamMember[];
  seatsFilled: number;
  seatsTotal: number;
  openTasksCount: number;
  popularityScore: number;
  updatedAt: string; // ISO date string
  license: string;
  contributionPath: ContributionPath;
  setupSteps: string[];
  contributionGuidance: string[];
  documentation?: string;
  repoUrl: string | null;
  repoDisplay: string | null;
  repoConnectionState: RepoConnectionState;
  isDemo: boolean;
  featured?: boolean;
  heroPrimary?: boolean;
}

export type SortOption =
  | "updated"
  | "popular"
  | "name"
  | "open_seats"
  | "difficulty";

export interface ProjectFilters {
  query: string;
  category: ProjectCategory | "all";
  difficulty: ProjectDifficulty | "all";
  status: ProjectStatus | "all";
  lifecycleStatus?: ProjectLifecycleStatus | "all";
  technology: string;
  sort: SortOption;
}

export interface EnrollmentDemoRecord {
  id: string;
  projectSlug: string;
  projectName: string;
  enrollmentState: "approved_demo" | "pending_demo" | "invited_demo";
  githubPermissionState: "fork_and_pr_only" | "not_connected";
  role: "Contributor" | "Observer";
  updatedAt: string;
  note: string;
}
