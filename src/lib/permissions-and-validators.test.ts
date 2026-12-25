import { describe, expect, it } from "vitest";
import {
  canAccessProjectChat,
  canAccessProjectWorkspace,
  canManageProject,
  canManageProjectTasks,
  canModerateCommunity,
  canModifyOwnedContent,
} from "@/lib/permissions";
import { parseGitHubRepoUrl } from "@/lib/github";
import { sanitizeImageReference } from "@/lib/storage";
import {
  extractMentions,
  loginSchema,
  projectInputSchema,
  registerSchema,
  slugify,
} from "@/lib/validators";

describe("role-based authorization rules", () => {
  it("restricts project management to owner, co-admin, or super admin", () => {
    expect(canManageProject("MEMBER", "owner1", "owner1")).toBe(true);
    expect(canManageProject("MEMBER", "owner1", "u2", "CO_ADMIN")).toBe(true);
    expect(canManageProject("SUPER_ADMIN", "owner1", "admin1")).toBe(true);
    expect(canManageProject("MEMBER", "owner1", "u2", "CONTRIBUTOR")).toBe(false);
    expect(canManageProject("MEMBER", "owner1", null)).toBe(false);
  });

  it("allows maintainers to manage project tasks but not project deletion", () => {
    expect(canManageProjectTasks("MEMBER", "owner1", "m1", "MAINTAINER")).toBe(true);
    expect(canManageProject("MEMBER", "owner1", "m1", "MAINTAINER")).toBe(false);
  });

  it("blocks private project workspace and project chat for unauthorized users", () => {
    expect(canAccessProjectWorkspace("public", null, "o1", null, false)).toBe(true);
    expect(canAccessProjectWorkspace("private", null, "o1", null, false)).toBe(false);
    expect(canAccessProjectWorkspace("private", "MEMBER", "o1", "u2", false)).toBe(false);
    expect(canAccessProjectWorkspace("private", "MEMBER", "o1", "u2", true)).toBe(true);

    expect(canAccessProjectChat("MEMBER", "o1", "u2", false)).toBe(false);
    expect(canAccessProjectChat("MEMBER", "o1", "u2", true)).toBe(true);
    expect(canAccessProjectChat("MODERATOR", "o1", "mod1", false)).toBe(true);
  });

  it("allows content edits by author or moderators only", () => {
    expect(canModifyOwnedContent("MEMBER", "a1", "a1")).toBe(true);
    expect(canModifyOwnedContent("MEMBER", "a1", "u2")).toBe(false);
    expect(canModifyOwnedContent("MODERATOR", "a1", "mod1")).toBe(true);
    expect(canModerateCommunity("MEMBER")).toBe(false);
    expect(canModerateCommunity("MODERATOR")).toBe(true);
  });
});

describe("validators and integration boundaries", () => {
  it("validates registration and login payloads", () => {
    expect(
      registerSchema.safeParse({
        name: "Alex Dev",
        username: "Alex_Dev",
        email: "ALEX@EXAMPLE.COM",
        password: "strongpassword123",
      }).success,
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        name: "A",
        username: "bad name!",
        email: "not-an-email",
        password: "short",
      }).success,
    ).toBe(false);

    expect(
      loginSchema.safeParse({ identifier: "user@example.com", password: "pw" })
        .success,
    ).toBe(true);
  });

  it("validates GitHub URLs safely without fabricating API access", () => {
    const parsed = parseGitHubRepoUrl("https://github.com/owner/repo.git");
    expect(parsed?.display).toBe("owner/repo");
    expect(parsed?.normalizedUrl).toBe("https://github.com/owner/repo");

    expect(parseGitHubRepoUrl("http://github.com/owner/repo")).toBeNull();
    expect(parseGitHubRepoUrl("https://evil.com/owner/repo")).toBeNull();
  });

  it("validates project input, mentions, slugify, and safe image refs", () => {
    expect(
      projectInputSchema.safeParse({
        name: "Test Tool",
        slug: "test-tool",
        tagline: "Short useful description",
        description: "A detailed project overview with sufficient length.",
        category: "Developer Tools",
        difficulty: "beginner",
      }).success,
    ).toBe(true);

    expect(extractMentions("Ping @ananyaverma and @dokafor!")).toEqual([
      "ananyaverma",
      "dokafor",
    ]);
    expect(slugify("My Cool Project!!")).toBe("my-cool-project");
    expect(sanitizeImageReference("javascript:alert(1)")).toBe("");
    expect(sanitizeImageReference("/images/projects/a.jpg")).toBe(
      "/images/projects/a.jpg",
    );
  });
});
