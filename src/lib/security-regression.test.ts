import { describe, expect, it } from "vitest";
import {
  canClaimTask,
  canContributeContent,
  canCreateProjectTask,
  canManageProject,
  canReviewCode,
  COMMUNITY_ROLE_DEFINITIONS,
} from "@/lib/permissions";
import { isSafeRedirectPath } from "@/lib/http";

describe("community roles & least-privilege security", () => {
  it("documents all required power, admin, specialist, developer, onboarding, and reader roles", () => {
    const keys = COMMUNITY_ROLE_DEFINITIONS.map((r) => r.key);
    expect(keys).toEqual(
      expect.arrayContaining([
        "SUPER_ADMIN",
        "MODERATOR",
        "OWNER",
        "CO_ADMIN",
        "MAINTAINER",
        "DEVELOPER_MEMBER",
        "SYNTAXER",
        "BUG_HUNTER",
        "DEVELOPING_MEMBER",
        "READER",
      ]),
    );
  });

  it("enforces READER as strictly read-only", () => {
    expect(canContributeContent("READER")).toBe(false);
    expect(canClaimTask("READER", false, "todo", "low")).toBe(false);
    expect(canCreateProjectTask("MEMBER", "o1", "u1", "READER")).toBe(false);
    expect(canReviewCode("READER")).toBe(false);
  });

  it("restricts DEVELOPING_MEMBER to starter onboarding tasks", () => {
    expect(canContributeContent("DEVELOPING_MEMBER")).toBe(true);
    expect(canClaimTask("DEVELOPING_MEMBER", false, "todo", "low")).toBe(true);
    expect(canClaimTask("DEVELOPING_MEMBER", false, "backlog", "medium")).toBe(true);
    expect(canClaimTask("DEVELOPING_MEMBER", false, "todo", "urgent")).toBe(false);
    expect(canClaimTask("DEVELOPING_MEMBER", false, "in_review", "low")).toBe(false);
    expect(canManageProject("MEMBER", "o1", "u1", "DEVELOPING_MEMBER")).toBe(false);
  });

  it("grants BUG_HUNTER task triage creation and SYNTAXER code review without admin rights", () => {
    expect(canCreateProjectTask("MEMBER", "o1", "u1", "BUG_HUNTER")).toBe(true);
    expect(canManageProject("MEMBER", "o1", "u1", "BUG_HUNTER")).toBe(false);

    expect(canReviewCode("SYNTAXER")).toBe(true);
    expect(canManageProject("MEMBER", "o1", "u1", "SYNTAXER")).toBe(false);
  });

  it("allows DEVELOPER_MEMBER full builder participation without project admin rights", () => {
    expect(canContributeContent("DEVELOPER_MEMBER")).toBe(true);
    expect(canReviewCode("DEVELOPER_MEMBER")).toBe(true);
    expect(canClaimTask("DEVELOPER_MEMBER", false, "in_progress", "high")).toBe(true);
    expect(canManageProject("MEMBER", "o1", "u1", "DEVELOPER_MEMBER")).toBe(false);
  });
});

describe("open redirect defense", () => {
  it("allows only safe relative same-origin paths", () => {
    expect(isSafeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(isSafeRedirectPath("/projects/tracegrid-cli")).toBe(
      "/projects/tracegrid-cli",
    );
    expect(isSafeRedirectPath("//evil.example/phish")).toBe("/dashboard");
    expect(isSafeRedirectPath("https://evil.example")).toBe("/dashboard");
    expect(isSafeRedirectPath("javascript:alert(1)")).toBe("/dashboard");
    expect(isSafeRedirectPath("/foo\\bar")).toBe("/dashboard");
  });
});
