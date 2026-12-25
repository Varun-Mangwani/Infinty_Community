/**
 * Infinity Community — Complete Server-Side Role & Permission Rules
 *
 * Global roles:
 *   - Power role:  SUPER_ADMIN
 *   - Admin role:  MODERATOR
 *   - Member role: MEMBER
 *   - Public:      GUEST
 *
 * Project / Community member roles:
 *   - Power (project):   OWNER
 *   - Admin (project):   CO_ADMIN, MAINTAINER
 *   - Active builder:    DEVELOPER_MEMBER (alias: CONTRIBUTOR)
 *   - Code quality:      SYNTAXER
 *   - QA / security:     BUG_HUNTER
 *   - Onboarding learner: DEVELOPING_MEMBER
 *   - Observer only:     READER
 *
 * Enrollment state and GitHub repository write permissions are ALWAYS separate.
 */

export type GlobalRole = "GUEST" | "MEMBER" | "MODERATOR" | "SUPER_ADMIN";

export type ProjectRole =
  | "OWNER"
  | "CO_ADMIN"
  | "MAINTAINER"
  | "DEVELOPER_MEMBER"
  | "CONTRIBUTOR"
  | "SYNTAXER"
  | "BUG_HUNTER"
  | "DEVELOPING_MEMBER"
  | "READER";

export interface RoleDefinition {
  key: ProjectRole | GlobalRole;
  tier: "Power" | "Admin" | "Specialist" | "Developer" | "Onboarding" | "Observer";
  label: string;
  summary: string;
}

export const COMMUNITY_ROLE_DEFINITIONS: RoleDefinition[] = [
  {
    key: "SUPER_ADMIN",
    tier: "Power",
    label: "Super Admin",
    summary: "Platform steward with full governance, moderation, and security override authority.",
  },
  {
    key: "MODERATOR",
    tier: "Admin",
    label: "Moderator",
    summary: "Community admin who reviews reports, moderates public content, and enforces rules.",
  },
  {
    key: "OWNER",
    tier: "Power",
    label: "Project Owner",
    summary: "Controls project lifecycle, enrollment approvals, roles, settings, and deletion.",
  },
  {
    key: "CO_ADMIN",
    tier: "Admin",
    label: "Co-Admin",
    summary: "Assists owner with enrollments, tasks, announcements, and project moderation.",
  },
  {
    key: "MAINTAINER",
    tier: "Admin",
    label: "Maintainer",
    summary: "Manages tasks, reviews contributions, and moderates project discussions.",
  },
  {
    key: "DEVELOPER_MEMBER",
    tier: "Developer",
    label: "Developer Member",
    summary: "Active contributor who builds features, discusses architecture, and updates assigned tasks.",
  },
  {
    key: "SYNTAXER",
    tier: "Specialist",
    label: "Syntaxer",
    summary: "Code quality, lint, formatting, and pull-request review specialist.",
  },
  {
    key: "BUG_HUNTER",
    tier: "Specialist",
    label: "Bug Hunter",
    summary: "QA and security triage specialist who files bug tasks and reproduces issues.",
  },
  {
    key: "DEVELOPING_MEMBER",
    tier: "Onboarding",
    label: "Developing Member",
    summary: "Newly joined member learning the codebase; can discuss, ask questions, and claim beginner tasks.",
  },
  {
    key: "READER",
    tier: "Observer",
    label: "Reader",
    summary: "Read-only observer with view access to permitted docs and discussions; cannot post or edit.",
  },
];

const PLATFORM_ADMIN_ROLES: GlobalRole[] = ["MODERATOR", "SUPER_ADMIN"];
const PROJECT_MANAGER_ROLES: ProjectRole[] = ["OWNER", "CO_ADMIN"];
const PROJECT_STAFF_ROLES: ProjectRole[] = ["OWNER", "CO_ADMIN", "MAINTAINER"];
const PROJECT_TASK_CREATOR_ROLES: ProjectRole[] = [
  "OWNER",
  "CO_ADMIN",
  "MAINTAINER",
  "BUG_HUNTER",
];
const PROJECT_READ_ONLY_ROLES: ProjectRole[] = ["READER"];

export function isPlatformAdmin(role?: string | null): boolean {
  return !!role && PLATFORM_ADMIN_ROLES.includes(role as GlobalRole);
}

export function isSuperAdmin(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canModerateCommunity(role?: string | null): boolean {
  return isPlatformAdmin(role);
}

export function canManageProject(
  globalRole: string | null | undefined,
  projectOwnerId: string,
  userId: string | null | undefined,
  memberRole?: string | null,
): boolean {
  if (!userId) return false;
  if (isSuperAdmin(globalRole)) return true;
  if (projectOwnerId === userId) return true;
  return !!memberRole && PROJECT_MANAGER_ROLES.includes(memberRole as ProjectRole);
}

export function canManageProjectTasks(
  globalRole: string | null | undefined,
  projectOwnerId: string,
  userId: string | null | undefined,
  memberRole?: string | null,
): boolean {
  if (!userId) return false;
  if (canManageProject(globalRole, projectOwnerId, userId, memberRole)) return true;
  return !!memberRole && PROJECT_STAFF_ROLES.includes(memberRole as ProjectRole);
}

export function canCreateProjectTask(
  globalRole: string | null | undefined,
  projectOwnerId: string,
  userId: string | null | undefined,
  memberRole?: string | null,
): boolean {
  if (!userId) return false;
  if (canManageProjectTasks(globalRole, projectOwnerId, userId, memberRole)) {
    return true;
  }
  return (
    !!memberRole &&
    PROJECT_TASK_CREATOR_ROLES.includes(memberRole as ProjectRole)
  );
}

export function canContributeContent(memberRole?: string | null): boolean {
  if (!memberRole) return true;
  return !PROJECT_READ_ONLY_ROLES.includes(memberRole as ProjectRole);
}

export function canClaimTask(
  memberRole: string | null | undefined,
  isStaff: boolean,
  taskStatus: string,
  taskPriority: string,
): boolean {
  if (isStaff) return true;
  if (!memberRole) return false;
  if (PROJECT_READ_ONLY_ROLES.includes(memberRole as ProjectRole)) return false;
  // Developing members can claim backlog/todo starter tasks safely
  if (memberRole === "DEVELOPING_MEMBER") {
    return (
      (taskStatus === "backlog" || taskStatus === "todo") &&
      taskPriority !== "urgent"
    );
  }
  return true;
}

export function canReviewCode(memberRole?: string | null): boolean {
  if (!memberRole) return false;
  return (
    PROJECT_STAFF_ROLES.includes(memberRole as ProjectRole) ||
    memberRole === "SYNTAXER" ||
    memberRole === "DEVELOPER_MEMBER" ||
    memberRole === "CONTRIBUTOR"
  );
}

export function canAccessProjectWorkspace(
  visibility: string,
  globalRole: string | null | undefined,
  projectOwnerId: string,
  userId: string | null | undefined,
  isMember: boolean,
): boolean {
  if (visibility === "public") return true;
  if (!userId) return false;
  if (isSuperAdmin(globalRole)) return true;
  if (projectOwnerId === userId) return true;
  return isMember;
}

export function canAccessProjectChat(
  globalRole: string | null | undefined,
  projectOwnerId: string,
  userId: string | null | undefined,
  isMember: boolean,
): boolean {
  if (!userId) return false;
  if (isPlatformAdmin(globalRole)) return true;
  if (projectOwnerId === userId) return true;
  return isMember;
}

export function canModifyOwnedContent(
  globalRole: string | null | undefined,
  authorId: string,
  userId: string | null | undefined,
): boolean {
  if (!userId) return false;
  if (authorId === userId) return true;
  return canModerateCommunity(globalRole);
}
