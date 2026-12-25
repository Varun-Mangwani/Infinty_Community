"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  GitBranch,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import type {
  Project,
  ProjectCategory,
  ProjectDifficulty,
  ProjectFilters,
  ProjectLifecycleStatus,
  SortOption,
} from "@/types/project";
import {
  countActiveFilters,
  DEFAULT_FILTERS,
  filterAndSortProjects,
  formatDifficultyLabel,
  formatIsoDate,
  formatLifecycleLabel,
  formatStatusLabel,
  getAllCategories,
  getOpenSeats,
  getRunningLanguages,
} from "@/lib/projects";
import { DifficultyBadge, StatusBadge } from "@/components/status-badge";
import { ProjectCover } from "@/components/project-cover";

interface ProjectExplorerProps {
  projects: Project[];
  title?: string;
  description?: string;
  compactHeader?: boolean;
  defaultView?: "grid" | "table";
}

export function ProjectExplorer({
  projects,
  title = "Explore projects",
  description = "Discover open-source projects, filter by stack or level, and inspect setup guidance before connecting GitHub.",
  compactHeader = false,
  defaultView = "grid",
}: ProjectExplorerProps) {
  const [filters, setFilters] = useState<ProjectFilters>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<"grid" | "table">(defaultView);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const categories = useMemo(() => getAllCategories(projects), [projects]);
  const runningLanguages = useMemo(
    () => getRunningLanguages(projects),
    [projects],
  );

  const filtered = useMemo(
    () => filterAndSortProjects(projects, filters),
    [projects, filters],
  );

  const activeCount = countActiveFilters(filters);
  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <section aria-label="Project explorer" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[#27272A] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              className={
                compactHeader
                  ? "text-xl font-semibold tracking-tight text-white"
                  : "text-2xl font-semibold tracking-tight text-white sm:text-3xl"
              }
            >
              {title}
            </h2>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-[#A1A1AA]">
            {description}
          </p>
        </div>
        <div className="font-mono text-[11px] tracking-wider text-[#71717A] uppercase tabular-nums">
          Public discovery · No GitHub auth required
        </div>
      </div>

      {/* Filter bar */}
      <div className="rounded-sm border border-[#27272A] bg-[#0A0A0A] p-3.5 sm:p-4">
        {/* Search row + mobile Filters toggle */}
        <div className="flex items-end gap-2 sm:hidden">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="explorer-search-mobile"
              className="mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase"
            >
              Search
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]"
              />
              <input
                id="explorer-search-mobile"
                type="search"
                value={filters.query}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, query: e.target.value }))
                }
                placeholder="Name, skill, owner..."
                className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] pr-8 pl-8 text-xs text-white placeholder-[#71717A] focus:border-white focus:outline-none"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, query: "" }))}
                  aria-label="Clear search query"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-0.5 text-[#71717A] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            aria-controls="explorer-filter-grid"
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium transition-colors ${
              mobileFiltersOpen || activeCount > 0
                ? "border-white bg-[#111111] text-white"
                : "border-[#27272A] bg-[#050505] text-[#A1A1AA]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
            {activeCount > 0 && (
              <span className="rounded-sm bg-white px-1 py-px font-mono text-[10px] font-semibold text-black tabular-nums">
                {activeCount}
              </span>
            )}
          </button>
        </div>

        <div
          id="explorer-filter-grid"
          className={`${
            mobileFiltersOpen ? "mt-3 grid" : "hidden"
          } grid-cols-2 gap-2.5 sm:grid sm:grid-cols-2 sm:gap-3 lg:grid-cols-12`}
        >
          {/* Desktop Search */}
          <div className="hidden sm:col-span-2 sm:block lg:col-span-3">
            <label
              htmlFor="explorer-search"
              className="mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase"
            >
              Search
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]"
              />
              <input
                id="explorer-search"
                type="search"
                value={filters.query}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, query: e.target.value }))
                }
                placeholder="Name, skill, owner..."
                className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] pr-8 pl-8 text-xs text-white placeholder-[#71717A] transition-colors hover:border-[#3F3F46] focus:border-white focus:outline-none"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, query: "" }))}
                  aria-label="Clear search query"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-0.5 text-[#71717A] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Language (only from currently running projects) */}
          <div className="lg:col-span-2">
            <label
              htmlFor="explorer-technology"
              className="mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase"
            >
              Language (running)
            </label>
            <select
              id="explorer-technology"
              value={filters.technology}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  technology: e.target.value,
                }))
              }
              className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-2.5 text-xs text-white transition-colors hover:border-[#3F3F46] focus:border-white focus:outline-none"
            >
              <option value="all">All running stack</option>
              {runningLanguages.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div className="lg:col-span-2">
            <label
              htmlFor="explorer-category"
              className="mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase"
            >
              Category
            </label>
            <select
              id="explorer-category"
              value={filters.category}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  category: e.target.value as ProjectCategory | "all",
                }))
              }
              className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-2.5 text-xs text-white transition-colors hover:border-[#3F3F46] focus:border-white focus:outline-none"
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty */}
          <div className="lg:col-span-2">
            <label
              htmlFor="explorer-difficulty"
              className="mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase"
            >
              Difficulty
            </label>
            <select
              id="explorer-difficulty"
              value={filters.difficulty}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  difficulty: e.target.value as ProjectDifficulty | "all",
                }))
              }
              className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-2.5 text-xs text-white transition-colors hover:border-[#3F3F46] focus:border-white focus:outline-none"
            >
              <option value="all">All levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          {/* Project Stage */}
          <div className="lg:col-span-1">
            <label
              htmlFor="explorer-stage"
              className="mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase"
            >
              Stage
            </label>
            <select
              id="explorer-stage"
              value={filters.lifecycleStatus ?? "all"}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  lifecycleStatus: e.target.value as ProjectLifecycleStatus | "all",
                }))
              }
              className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-2 text-xs text-white transition-colors hover:border-[#3F3F46] focus:border-white focus:outline-none"
            >
              <option value="all">All</option>
              <option value="running">Running</option>
              <option value="draft">Draft</option>
              <option value="done">Done</option>
            </select>
          </div>

          {/* Sort */}
          <div className="lg:col-span-2">
            <label
              htmlFor="explorer-sort"
              className="mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase"
            >
              Sort by
            </label>
            <select
              id="explorer-sort"
              value={filters.sort}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  sort: e.target.value as SortOption,
                }))
              }
              className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-2.5 text-xs text-white transition-colors hover:border-[#3F3F46] focus:border-white focus:outline-none"
            >
              <option value="updated">Recently updated</option>
              <option value="popular">Popular (demo)</option>
              <option value="open_seats">Most open seats</option>
              <option value="difficulty">Difficulty (low–high)</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Summary row + active filter chips + view toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A] pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA]">
            <span className="tabular-nums" aria-live="polite">
              Showing{" "}
              <strong className="font-medium text-white">{filtered.length}</strong>{" "}
              of{" "}
              <strong className="font-medium text-white">{projects.length}</strong>{" "}
              projects
            </span>

            {filters.technology !== "all" && (
              <FilterChip
                label={`Stack: ${filters.technology}`}
                onRemove={() =>
                  setFilters((prev) => ({ ...prev, technology: "all" }))
                }
              />
            )}
            {filters.category !== "all" && (
              <FilterChip
                label={`Category: ${filters.category}`}
                onRemove={() =>
                  setFilters((prev) => ({ ...prev, category: "all" }))
                }
              />
            )}
            {filters.difficulty !== "all" && (
              <FilterChip
                label={`Level: ${formatDifficultyLabel(filters.difficulty)}`}
                onRemove={() =>
                  setFilters((prev) => ({ ...prev, difficulty: "all" }))
                }
              />
            )}
            {filters.status !== "all" && (
              <FilterChip
                label={`Status: ${formatStatusLabel(filters.status)}`}
                onRemove={() =>
                  setFilters((prev) => ({ ...prev, status: "all" }))
                }
              />
            )}

            {activeCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs text-[#A1A1AA] transition-colors hover:bg-[#111111] hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Reset filters
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Project list layout"
            className="hidden items-center rounded-sm border border-[#27272A] bg-[#050505] p-0.5 sm:inline-flex"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              aria-label="Grid view"
              className={`inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-xs transition-colors ${
                viewMode === "grid"
                  ? "bg-[#1A1A1A] font-medium text-white"
                  : "text-[#71717A] hover:text-white"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Gallery
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-pressed={viewMode === "table"}
              aria-label="Table view"
              className={`inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-xs transition-colors ${
                viewMode === "table"
                  ? "bg-[#1A1A1A] font-medium text-white"
                  : "text-[#71717A] hover:text-white"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Index
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-[#3F3F46] bg-[#0A0A0A] px-6 py-16 text-center">
          <span aria-hidden="true" className="text-2xl font-light text-[#52525B]">
            ∞
          </span>
          <p className="mt-3 text-sm font-medium text-white">
            No projects match these filters
          </p>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
            Try broadening your search terms, selecting another stack or difficulty level, or resetting all active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex h-9 items-center gap-2 rounded-sm border border-white bg-white px-4 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Image-led gallery grid (default) */}
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
                : "grid grid-cols-1 gap-4 md:hidden"
            }
          >
            {filtered.map((project) => {
              const openSeats = getOpenSeats(project);
              const isClosed = project.lifecycleStatus === "done";
              return (
                <article
                  key={project.slug}
                  className={`group flex flex-col overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A] transition-colors ${
                    isClosed
                      ? "cursor-not-allowed opacity-70"
                      : "hover:border-[#52525B]"
                  }`}
                >
                  {isClosed ? (
                    <div className="block border-b border-[#27272A]">
                      <ProjectCover
                        src={project.coverImage}
                        alt={project.coverAlt}
                        monogram={project.monogram}
                        title={project.name}
                        seed={project.slug}
                        aspectClass="aspect-[16/10]"
                      />
                    </div>
                  ) : (
                    <Link
                      href={`/projects/${project.slug}`}
                      className="block border-b border-[#27272A]"
                    >
                      <ProjectCover
                        src={project.coverImage}
                        alt={project.coverAlt}
                        monogram={project.monogram}
                        title={project.name}
                        seed={project.slug}
                        aspectClass="aspect-[16/10]"
                        imageClassName="group-hover:scale-[1.04]"
                        showLabel
                      />
                    </Link>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                          {project.category}
                        </span>
                        <StatusBadge status={project.status} />
                      </div>

                      <h3 className="mt-2 text-base font-semibold tracking-tight text-white">
                        {isClosed ? (
                          <span className="text-[#A1A1AA]">{project.name}</span>
                        ) : (
                          <Link
                            href={`/projects/${project.slug}`}
                            className="underline-offset-4 group-hover:underline"
                          >
                            {project.name}
                          </Link>
                        )}
                      </h3>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                        {project.tagline}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="rounded-sm border border-[#3F3F46] bg-[#111111] px-1.5 py-0.5 font-mono text-[10px] text-white uppercase">
                          {formatLifecycleLabel(project.lifecycleStatus ?? "running")}
                        </span>
                        <DifficultyBadge difficulty={project.difficulty} />
                        {project.techStack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-sm border border-[#27272A] bg-[#050505] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#27272A] pt-3 text-[11px] text-[#71717A]">
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Users aria-hidden="true" className="h-3 w-3" />
                          {project.seatsFilled}/{project.seatsTotal}
                          <span className="sr-only">seats ({openSeats} open)</span>
                        </span>
                        <span
                          className="inline-flex items-center gap-1"
                          title="GitHub demo reference only — not connected"
                        >
                          <GitBranch aria-hidden="true" className="h-3 w-3" />
                          {project.repoConnectionState === "not_linked"
                            ? "Unlinked"
                            : "Demo"}
                        </span>
                      </div>
                      {isClosed ? (
                        <span className="font-mono text-[10px] text-[#71717A] uppercase">
                          Closed
                        </span>
                      ) : (
                        <Link
                          href={`/projects/${project.slug}`}
                          className="inline-flex items-center gap-1 font-medium text-white transition-colors hover:text-[#D4D4D8]"
                        >
                          View
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Dense index table view */}
          <div
            className={
              viewMode === "table"
                ? "hidden overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A] md:block"
                : "hidden"
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#27272A] bg-[#111111] font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                    <th className="px-4 py-3">Project</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Level</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Seats</th>
                    <th className="px-4 py-3 text-right">Updated</th>
                    <th className="px-4 py-3 text-right">
                      <span className="sr-only">Open</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#27272A]">
                  {filtered.map((project) => {
                    const openSeats = getOpenSeats(project);
                    return (
                      <tr
                        key={project.slug}
                        className="group transition-colors hover:bg-[#111111]"
                      >
                        <td className="px-4 py-3 align-middle">
                          <div className="flex items-center gap-3">
                            <Link
                              href={`/projects/${project.slug}`}
                              className="h-10 w-16 shrink-0 overflow-hidden rounded-sm border border-[#27272A]"
                            >
                              <ProjectCover
                                src={project.coverImage}
                                alt={project.coverAlt}
                                monogram={project.monogram}
                                title={project.name}
                                seed={project.slug}
                                aspectClass="h-full w-full"
                              />
                            </Link>
                            <div className="min-w-0">
                              <Link
                                href={`/projects/${project.slug}`}
                                className="font-medium text-white underline-offset-4 group-hover:underline"
                              >
                                {project.name}
                              </Link>
                              <p className="mt-0.5 line-clamp-1 max-w-sm text-xs text-[#71717A]">
                                {project.tagline}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 align-middle text-xs text-[#A1A1AA] whitespace-nowrap">
                          {project.category}
                        </td>
                        <td className="px-4 py-3 align-middle whitespace-nowrap">
                          <DifficultyBadge difficulty={project.difficulty} />
                        </td>
                        <td className="px-4 py-3 align-middle whitespace-nowrap">
                          <StatusBadge status={project.status} />
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono text-xs tabular-nums">
                          <span className="text-white">
                            {project.seatsFilled}/{project.seatsTotal}
                          </span>
                          <span className="ml-1.5 text-[#71717A]">
                            ({openSeats} open)
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right align-middle font-mono text-[11px] text-[#71717A] whitespace-nowrap tabular-nums">
                          {formatIsoDate(project.updatedAt)}
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap">
                          <Link
                            href={`/projects/${project.slug}`}
                            aria-label={`View ${project.name} details`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#27272A] text-[#A1A1AA] transition-colors hover:border-white hover:text-white"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-[#3F3F46] bg-[#111111] px-2 py-0.5 text-[11px] text-white">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove filter ${label}`}
        className="rounded-sm text-[#A1A1AA] hover:text-white"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
