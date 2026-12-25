import { z } from "zod";
import { parseGitHubRepoUrl } from "@/lib/github";

export const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must be 30 characters or fewer")
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    "Username may only contain letters, numbers, hyphens, and underscores",
  )
  .transform((v) => v.toLowerCase());

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  username: usernameSchema,
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Enter your email or username")
    .transform((v) => v.toLowerCase()),
  password: z.string().min(1, "Enter your password"),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  bio: z.string().trim().max(400).default(""),
  location: z.string().trim().max(80).default(""),
  githubHandle: z.string().trim().max(60).default(""),
  avatarUrl: z.string().trim().max(300).optional().default(""),
  websiteUrl: z
    .string()
    .trim()
    .max(200)
    .default("")
    .refine(
      (val) => !val || val.startsWith("https://") || val.startsWith("http://"),
      "Website URL must start with https:// or http://",
    ),
  skills: z.array(z.string().trim().min(1).max(40)).max(16).default([]),
});

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const projectInputSchema = z.object({
  name: z.string().trim().min(2, "Project name is required").max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug is required")
    .max(80)
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens"),
  tagline: z.string().trim().min(8, "Short description is required").max(180),
  description: z.string().trim().min(20, "Full overview must be at least 20 characters").max(4000),
  category: z.enum([
    "Developer Tools",
    "Civic Data",
    "Education",
    "Accessibility",
    "Climate",
    "Infrastructure",
    "Security",
  ]),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  status: z.enum(["recruiting", "limited", "full"]).default("recruiting"),
  lifecycleStatus: z.enum(["draft", "running", "done"]).default("running"),
  visibility: z.enum(["public", "private", "archived"]).default("public"),
  maxContributors: z.coerce.number().int().min(1).max(200).default(6),
  license: z.string().trim().min(1).max(40).default("MIT"),
  contributionPath: z.enum(["fork-and-pr", "issue-assignment"]).default("fork-and-pr"),
  repoUrl: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (v) => !v || parseGitHubRepoUrl(v) !== null,
      "Must be a valid https://github.com/<owner>/<repo> URL",
    ),
  coverImage: z.string().trim().optional().default(""),
  bannerImage: z.string().trim().optional().default(""),
  techStack: z.array(z.string().trim().min(1).max(40)).max(16).default([]),
  skills: z.array(z.string().trim().min(1).max(40)).max(16).default([]),
  goals: z.array(z.string().trim().min(1).max(240)).max(12).default([]),
  setupSteps: z.array(z.string().trim().min(1).max(300)).max(12).default([]),
  contributionGuidance: z.array(z.string().trim().min(1).max(300)).max(12).default([]),
  documentation: z.string().trim().max(12000).default(""),
});

export const enrollmentCreateSchema = z.object({
  message: z.string().trim().max(500).default(""),
});

export const enrollmentDecisionSchema = z.object({
  action: z.enum(["approve", "reject", "withdraw"]),
  reviewNote: z.string().trim().max(300).default(""),
});

export const postCreateSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(160),
  body: z.string().trim().min(5, "Message must be at least 5 characters").max(5000),
  posterImage: z.string().trim().max(300).optional().default(""),
  channelSlug: z.string().trim().optional(),
  projectId: z.string().trim().optional(),
});

export const channelCreateSchema = z.object({
  name: z.string().trim().min(2, "Channel name is required").max(40),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(40)
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens"),
  description: z.string().trim().max(200).default(""),
  categorySlug: z.string().trim().default("core"),
});

export const replyCreateSchema = z.object({
  body: z.string().trim().min(1, "Reply cannot be empty").max(3000),
  parentId: z.string().trim().optional(),
});

export const messageCreateSchema = z.object({
  body: z.string().trim().min(1, "Message cannot be empty").max(3000),
});

export const directConversationSchema = z.object({
  recipientUsername: usernameSchema,
});

export const taskCreateSchema = z.object({
  title: z.string().trim().min(3, "Task title is required").max(140),
  description: z.string().trim().max(2000).default(""),
  status: z
    .enum(["backlog", "todo", "in_progress", "in_review", "completed"])
    .default("todo"),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  assigneeId: z.string().trim().nullable().optional(),
  dueDate: z.string().trim().nullable().optional(),
  githubIssueUrl: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (v) => !v || v.startsWith("https://github.com/"),
      "GitHub issue URL must start with https://github.com/",
    ),
});

export const taskUpdateSchema = taskCreateSchema.partial();

export const announcementCreateSchema = z.object({
  title: z.string().trim().min(3).max(140),
  body: z.string().trim().min(5).max(3000),
});

export const reportCreateSchema = z.object({
  postId: z.string().trim().optional(),
  messageId: z.string().trim().optional(),
  reason: z.string().trim().min(5, "Please explain the issue").max(500),
});

export const reportUpdateSchema = z.object({
  status: z.enum(["reviewed", "resolved", "dismissed"]),
  resolution: z.string().trim().max(400).default(""),
});

export function parseJsonArray<T = string>(raw: string | null | undefined): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function extractMentions(text: string): string[] {
  const matches = text.matchAll(/@([a-zA-Z0-9_-]{3,30})/g);
  return Array.from(new Set(Array.from(matches, (m) => m[1].toLowerCase())));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}
