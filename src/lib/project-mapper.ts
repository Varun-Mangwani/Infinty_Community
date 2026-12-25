import type {
  ContributionPath,
  Project,
  ProjectCategory,
  ProjectDifficulty,
  ProjectLifecycleStatus,
  ProjectMilestone,
  ProjectStatus,
  RepoConnectionState,
  TeamMember,
} from "@/types/project";
import { parseJsonArray } from "@/lib/validators";

export interface PrismaProjectWithRelations {
  id: string;
  slug: string;
  name: string;
  monogram: string;
  tagline: string;
  description: string;
  coverImage: string;
  bannerImage: string;
  coverAlt: string;
  category: string;
  difficulty: string;
  status: string;
  lifecycleStatus: string;
  visibility: string;
  skillsJson: string;
  techStackJson: string;
  goalsJson: string;
  setupStepsJson: string;
  contributionGuidanceJson: string;
  milestonesJson: string;
  documentation: string;
  maxContributors: number;
  popularityScore: number;
  license: string;
  contributionPath: string;
  repoUrl: string | null;
  repoDisplay: string | null;
  repoConnectionState: string;
  isSeeded: boolean;
  featured: boolean;
  heroPrimary: boolean;
  ownerId: string;
  updatedAt: Date;
  owner: {
    id: string;
    name: string;
    username: string;
  };
  members: Array<{
    role: string;
    focus: string;
    user: {
      id: string;
      name: string;
      username: string;
    };
  }>;
  _count?: {
    tasks?: number;
  };
}

function mapRoleLabel(role: string): TeamMember["role"] {
  if (role === "OWNER" || role === "CO_ADMIN") return "Owner";
  if (role === "MAINTAINER") return "Maintainer";
  return "Contributor";
}

export function mapPrismaProjectToUI(row: PrismaProjectWithRelations): Project {
  const ownerMember: TeamMember = {
    name: row.owner.name,
    handle: `@${row.owner.username}`,
    role: "Owner",
    focus: "Project lead & reviews",
  };

  const team: TeamMember[] = row.members.map((m) => ({
    name: m.user.name,
    handle: `@${m.user.username}`,
    role: mapRoleLabel(m.role),
    focus: m.focus || "Contributor",
  }));

  if (team.length === 0) {
    team.push(ownerMember);
  }

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    monogram: row.monogram,
    tagline: row.tagline,
    description: row.description,
    coverImage: row.coverImage || "",
    bannerImage: row.bannerImage || row.coverImage || "",
    coverAlt: row.coverAlt || `${row.name} monochrome cover artwork`,
    category: row.category as ProjectCategory,
    difficulty: row.difficulty as ProjectDifficulty,
    status: row.status as ProjectStatus,
    lifecycleStatus: (row.lifecycleStatus || "running") as ProjectLifecycleStatus,
    visibility: row.visibility as "public" | "private" | "archived",
    skills: parseJsonArray<string>(row.skillsJson),
    techStack: parseJsonArray<string>(row.techStackJson),
    goals: parseJsonArray<string>(row.goalsJson),
    milestones: parseJsonArray<ProjectMilestone>(row.milestonesJson),
    owner: ownerMember,
    ownerId: row.ownerId,
    team,
    seatsFilled: team.length,
    seatsTotal: row.maxContributors,
    openTasksCount: row._count?.tasks ?? 0,
    popularityScore: row.popularityScore,
    updatedAt: row.updatedAt.toISOString().slice(0, 10),
    license: row.license,
    contributionPath: row.contributionPath as ContributionPath,
    setupSteps: parseJsonArray<string>(row.setupStepsJson),
    contributionGuidance: parseJsonArray<string>(row.contributionGuidanceJson),
    documentation: row.documentation,
    repoUrl: row.repoUrl,
    repoDisplay: row.repoDisplay,
    repoConnectionState: row.repoConnectionState as RepoConnectionState,
    isDemo: row.isSeeded,
    featured: row.featured,
    heroPrimary: row.heroPrimary,
  };
}
