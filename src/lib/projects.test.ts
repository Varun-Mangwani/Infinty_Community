import { describe, expect, it } from "vitest";
import { DEMO_PROJECTS } from "@/data/projects";
import {
  countActiveFilters,
  DEFAULT_FILTERS,
  describeRepoConnectionState,
  filterAndSortProjects,
  formatIsoDate,
  getAllCategories,
  getAllTechnologies,
  getOpenSeats,
  getProjectBySlug,
} from "@/lib/projects";

describe("projects domain helpers", () => {
  it("returns all fixture projects with default filters sorted by updatedAt desc", () => {
    const result = filterAndSortProjects(DEMO_PROJECTS, DEFAULT_FILTERS);
    expect(result).toHaveLength(DEMO_PROJECTS.length);
    for (let i = 1; i < result.length; i += 1) {
      expect(result[i - 1].updatedAt >= result[i].updatedAt).toBe(true);
    }
  });

  it("filters by search query across name, skills, techStack, and owner", () => {
    const byName = filterAndSortProjects(DEMO_PROJECTS, {
      ...DEFAULT_FILTERS,
      query: "tracegrid",
    });
    expect(byName.map((p) => p.slug)).toEqual(["tracegrid-cli"]);

    const bySkill = filterAndSortProjects(DEMO_PROJECTS, {
      ...DEFAULT_FILTERS,
      query: "GTFS",
    });
    expect(bySkill.map((p) => p.slug)).toEqual(["civic-bus-index"]);

    const byOwner = filterAndSortProjects(DEMO_PROJECTS, {
      ...DEFAULT_FILTERS,
      query: "@ohaddad",
    });
    expect(byOwner.map((p) => p.slug)).toEqual(["env-guard-scanner"]);
  });

  it("filters by technology, category, difficulty, and status", () => {
    const byTech = filterAndSortProjects(DEMO_PROJECTS, {
      ...DEFAULT_FILTERS,
      technology: "PostgreSQL",
    });
    expect(byTech.length).toBeGreaterThanOrEqual(2);
    expect(byTech.every((p) => p.techStack.includes("PostgreSQL"))).toBe(true);

    const combined = filterAndSortProjects(DEMO_PROJECTS, {
      ...DEFAULT_FILTERS,
      category: "Developer Tools",
      difficulty: "beginner",
      status: "full",
    });
    expect(combined.map((p) => p.slug)).toEqual(["docs-lint-kit"]);
  });

  it("sorts by popular, name, open seats, and difficulty", () => {
    const byPopular = filterAndSortProjects(DEMO_PROJECTS, {
      ...DEFAULT_FILTERS,
      sort: "popular",
    });
    expect(byPopular[0].popularityScore).toBeGreaterThanOrEqual(
      byPopular[byPopular.length - 1].popularityScore,
    );

    const byName = filterAndSortProjects(DEMO_PROJECTS, {
      ...DEFAULT_FILTERS,
      sort: "name",
    });
    expect(byName[0].name).toBe("A11y Contrast Lab");

    const byOpenSeats = filterAndSortProjects(DEMO_PROJECTS, {
      ...DEFAULT_FILTERS,
      sort: "open_seats",
    });
    expect(getOpenSeats(byOpenSeats[0])).toBeGreaterThanOrEqual(
      getOpenSeats(byOpenSeats[byOpenSeats.length - 1]),
    );

    const byDifficulty = filterAndSortProjects(DEMO_PROJECTS, {
      ...DEFAULT_FILTERS,
      sort: "difficulty",
    });
    expect(byDifficulty[0].difficulty).toBe("beginner");
    expect(byDifficulty[byDifficulty.length - 1].difficulty).toBe("advanced");
  });

  it("looks up projects by slug and handles missing slug", () => {
    expect(getProjectBySlug(DEMO_PROJECTS, "tracegrid-cli")?.name).toBe(
      "TraceGrid CLI",
    );
    expect(getProjectBySlug(DEMO_PROJECTS, "does-not-exist")).toBeUndefined();
  });

  it("returns sorted unique categories and technologies and counts active filters", () => {
    const cats = getAllCategories(DEMO_PROJECTS);
    expect(cats.length).toBeGreaterThan(3);
    expect([...cats].sort((a, b) => a.localeCompare(b))).toEqual(cats);

    const techs = getAllTechnologies(DEMO_PROJECTS);
    expect(techs).toContain("TypeScript");
    expect([...techs].sort((a, b) => a.localeCompare(b))).toEqual(techs);

    expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0);
    expect(
      countActiveFilters({
        ...DEFAULT_FILTERS,
        query: "cli",
        difficulty: "beginner",
        technology: "TypeScript",
      }),
    ).toBe(3);
  });

  it("gives every project a unique local cover image", () => {
    const covers = DEMO_PROJECTS.map((p) => p.coverImage);
    expect(new Set(covers).size).toBe(DEMO_PROJECTS.length);
  });

  it("never reports negative open seats and formats dates consistently", () => {
    const fullProject = DEMO_PROJECTS.find((p) => p.status === "full")!;
    expect(getOpenSeats(fullProject)).toBe(0);
    expect(formatIsoDate("2026-12-22")).toBe("Dec 22, 2026");
  });

  it("describes repository connection states honestly without claiming live sync", () => {
    expect(describeRepoConnectionState("link_only_demo").label).toContain("Demo");
    expect(describeRepoConnectionState("app_not_installed").label).toContain(
      "not installed",
    );
    expect(describeRepoConnectionState("not_linked").label).toContain(
      "not linked",
    );
  });
});
