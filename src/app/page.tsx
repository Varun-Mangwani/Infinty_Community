import Link from "next/link";
import { ArrowRight, ArrowUpRight, GitBranch, Plus, Star, Users } from "lucide-react";
import { listPublicProjects } from "@/lib/repositories/projects";
import { formatIsoDate, getOpenSeats } from "@/lib/projects";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { InfinityBackground } from "@/components/infinity-background";
import { ProjectCover } from "@/components/project-cover";
import { DemoBadge } from "@/components/demo-badge";
import { DifficultyBadge, StatusBadge } from "@/components/status-badge";
import { ProjectExplorer } from "@/components/project-explorer";
import { SITE_DESCRIPTION, SITE_FAQS, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const projects = await listPublicProjects();

  const activeProjects = projects.filter((p) => p.lifecycleStatus !== "done");
  const closedProjects = projects.filter((p) => p.lifecycleStatus === "done");

  // 1. Featured Projects: ranked by highest stars / popularity score (active only)
  const byPopularity = [...activeProjects].sort(
    (a, b) => b.popularityScore - a.popularityScore,
  );
  const primaryProject = byPopularity[0];
  const secondaryFeatured = byPopularity.slice(1, 5);

  // 2. Highest Enrollments: ranked by most enrolled members (active only)
  const highestEnrollments = [...activeProjects]
    .sort((a, b) => {
      if (b.seatsFilled !== a.seatsFilled) return b.seatsFilled - a.seatsFilled;
      return b.popularityScore - a.popularityScore;
    })
    .slice(0, 4);

  // 3. Latest Projects: ranked by most recently updated (active only)
  const latestProjects = [...activeProjects]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4);

  const recruitingCount = activeProjects.filter(
    (p) => p.status === "recruiting",
  ).length;
  const totalOpenSeats = activeProjects.reduce(
    (sum, p) => sum + getOpenSeats(p),
    0,
  );
  const categoriesCount = new Set(activeProjects.map((p) => p.category)).size;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        alternateName: ["Infinity", "Varun Mangwani project", "Veer project", "Aryan College project"],
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/projects?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        founder: {
          "@type": "Person",
          name: "Varun Mangwani",
          alternateName: "Veer",
          affiliation: {
            "@type": "CollegeOrUniversity",
            name: "Aryan College",
          },
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: SITE_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#050505] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicHeader />

      <main className="flex-1">
        {/* Preserved Editorial Monochrome Hero with animated Infinity (∞) + ASCII canvas */}
        <section className="relative overflow-hidden border-b border-[#27272A] bg-[#050505]">
          <div
            aria-hidden="true"
            className="animate-scanline-glide pointer-events-none absolute top-0 left-0 h-px w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent"
          />
          <InfinityBackground variant="hero" />

          <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
              <div className="animate-rise-in space-y-6 lg:col-span-8">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-[11px] tracking-[0.14em] text-[#71717A] uppercase">
                    Open-source intelligence console
                  </span>
                </div>

                <h1 className="text-4xl font-semibold tracking-[-0.03em] text-white sm:text-6xl sm:leading-[1.04]">
                  Find your next.
                  <br />
                  <span className="text-[#A1A1AA]">
                    Build something infinite.
                  </span>
                </h1>

                <p className="max-w-xl text-sm leading-7 text-[#A1A1AA] sm:text-base">
                  Discover open-source projects, connect with developers, and turn ideas into real contributions through transparent workflows and real Git.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#explore"
                    className="inline-flex h-10 items-center gap-2 rounded-sm border border-white bg-white px-5 text-xs font-medium tracking-wide text-black transition-colors hover:bg-transparent hover:text-white"
                  >
                    Explore Projects
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href="/dashboard/projects/new"
                    className="inline-flex h-10 items-center gap-2 rounded-sm border border-[#3F3F46] bg-[#0A0A0A]/90 px-5 text-xs font-medium tracking-wide text-white transition-colors hover:border-white hover:bg-[#111111]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Create a Project
                  </Link>
                </div>
              </div>

              <div className="animate-rise-in lg:col-span-4">
                <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-white/10 bg-white/10 backdrop-blur-md">
                  <div className="bg-[#0A0A0A]/80 p-4">
                    <dt className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                      Projects
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold text-white tabular-nums">
                      {projects.length}
                    </dd>
                  </div>
                  <div className="bg-[#0A0A0A]/80 p-4">
                    <dt className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                      Open status
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold text-white tabular-nums">
                      {recruitingCount}
                    </dd>
                  </div>
                  <div className="bg-[#0A0A0A]/80 p-4">
                    <dt className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                      Open seats
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold text-white tabular-nums">
                      {totalOpenSeats}
                    </dd>
                  </div>
                  <div className="bg-[#0A0A0A]/80 p-4">
                    <dt className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                      Domains
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold text-white tabular-nums">
                      {categoriesCount}
                    </dd>
                  </div>
                </dl>
                <p className="mt-2.5 font-mono text-[10px] tracking-[0.08em] text-[#71717A] uppercase">
                  Ranked by stars, enrollments &amp; recency
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 01 / Featured Projects — High Starred / Popularity */}
        {primaryProject && (
          <section
            aria-labelledby="featured-heading"
            className="border-b border-[#27272A] bg-[#050505]"
          >
            <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
              <div className="flex flex-col gap-3 pb-8 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1.5">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
                    01 / Top starred
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2
                      id="featured-heading"
                      className="text-2xl font-semibold tracking-tight text-white sm:text-3xl"
                    >
                      Featured projects
                    </h2>
                    {primaryProject.isDemo && <DemoBadge label="Seeded" />}
                  </div>
                </div>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-white"
                >
                  Open full directory
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
                <article className={`group flex flex-col overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A] transition-colors hover:border-[#52525B] ${secondaryFeatured.length > 0 ? "lg:col-span-6" : "lg:col-span-12"}`}>
                  <Link
                    href={`/projects/${primaryProject.slug}`}
                    className="block border-b border-[#27272A]"
                  >
                    <ProjectCover
                      src={primaryProject.coverImage}
                      alt={primaryProject.coverAlt}
                      monogram={primaryProject.monogram}
                      title={primaryProject.name}
                      seed={primaryProject.slug}
                      aspectClass={secondaryFeatured.length > 0 ? "aspect-[16/9]" : "aspect-[21/7]"}
                      imageClassName="group-hover:scale-[1.03]"
                      priority
                      showLabel={primaryProject.isDemo}
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[10px] tracking-[0.16em] text-[#71717A] uppercase">
                          Featured · {primaryProject.category}
                        </span>
                        <StatusBadge status={primaryProject.status} />
                      </div>

                      <h3 className="text-2xl font-semibold tracking-tight text-white">
                        <Link
                          href={`/projects/${primaryProject.slug}`}
                          className="underline-offset-4 group-hover:underline"
                        >
                          {primaryProject.name}
                        </Link>
                      </h3>

                      <p className="line-clamp-3 max-w-2xl text-sm leading-relaxed text-[#A1A1AA]">
                        {primaryProject.tagline || primaryProject.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <DifficultyBadge difficulty={primaryProject.difficulty} />
                        {primaryProject.techStack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-sm border border-[#27272A] bg-[#050505] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A] pt-4 text-xs">
                      <div className="flex items-center gap-4 text-[#71717A] tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Star aria-hidden="true" className="h-3.5 w-3.5 text-white" />
                          {primaryProject.popularityScore}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users aria-hidden="true" className="h-3.5 w-3.5" />
                          {primaryProject.seatsFilled}/{primaryProject.seatsTotal}
                        </span>
                        {primaryProject.repoDisplay && (
                          <span className="hidden items-center gap-1.5 sm:inline-flex">
                            <GitBranch aria-hidden="true" className="h-3.5 w-3.5" />
                            {primaryProject.repoDisplay}
                          </span>
                        )}
                      </div>
                      <Link
                        href={`/projects/${primaryProject.slug}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-white bg-white px-3.5 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white"
                      >
                        View Project
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>

                {secondaryFeatured.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6 lg:grid-rows-2">
                    {secondaryFeatured.map((project) => (
                      <article
                        key={project.slug}
                        className="group flex h-full flex-col overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A] transition-colors hover:border-[#52525B]"
                      >
                        <Link
                          href={`/projects/${project.slug}`}
                          className="block shrink-0 border-b border-[#27272A]"
                        >
                          <ProjectCover
                            src={project.coverImage}
                            alt={project.coverAlt}
                            monogram={project.monogram}
                            title={project.name}
                            seed={project.slug}
                            aspectClass="aspect-[16/8]"
                            imageClassName="group-hover:scale-[1.04]"
                          />
                        </Link>

                        <div className="flex flex-1 flex-col justify-between p-3.5">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#A1A1AA] tabular-nums">
                                <Star className="h-3 w-3" />
                                {project.popularityScore}
                              </span>
                              <StatusBadge status={project.status} />
                            </div>
                            <h3 className="line-clamp-1 text-sm font-semibold text-white">
                              <Link
                                href={`/projects/${project.slug}`}
                                className="underline-offset-4 group-hover:underline"
                              >
                                {project.name}
                              </Link>
                            </h3>
                            <p className="line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                              {project.tagline || project.description}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-[#27272A] pt-2 text-[11px] text-[#71717A] tabular-nums">
                            <DifficultyBadge difficulty={project.difficulty} />
                            <Link
                              href={`/projects/${project.slug}`}
                              className="inline-flex items-center gap-1 font-medium text-white hover:text-[#D4D4D8]"
                            >
                              View
                              <ArrowUpRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 02 / Highest Enrollments */}
        {highestEnrollments.length > 0 && (
          <section
            aria-labelledby="enrollments-heading"
            className="border-b border-[#27272A] bg-[#080808]"
          >
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
              <div className="flex flex-col gap-2 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
                    02 / Most joined
                  </span>
                  <h2
                    id="enrollments-heading"
                    className="text-xl font-semibold tracking-tight text-white sm:text-2xl"
                  >
                    Highest enrollments
                  </h2>
                </div>
                <p className="font-mono text-[10px] tracking-wider text-[#71717A] uppercase">
                  Sorted by enrolled members
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {highestEnrollments.map((project) => (
                  <article
                    key={project.slug}
                    className="group flex flex-col overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A] transition-colors hover:border-[#52525B]"
                  >
                    <Link href={`/projects/${project.slug}`} className="border-b border-[#27272A]">
                      <ProjectCover
                        src={project.coverImage}
                        alt={project.coverAlt}
                        monogram={project.monogram}
                        aspectClass="aspect-[16/9]"
                        imageClassName="group-hover:scale-[1.04]"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1 font-mono text-white tabular-nums">
                            <Users className="h-3 w-3" />
                            {project.seatsFilled}/{project.seatsTotal}
                          </span>
                          <StatusBadge status={project.status} />
                        </div>
                        <h3 className="mt-2 text-sm font-semibold text-white">
                          <Link href={`/projects/${project.slug}`} className="hover:underline">
                            {project.name}
                          </Link>
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[11px] text-[#A1A1AA]">
                          {project.tagline}
                        </p>
                      </div>
                      <Link
                        href={`/projects/${project.slug}`}
                        className="mt-3 inline-flex items-center gap-1 border-t border-[#27272A] pt-2.5 text-[11px] font-medium text-white hover:text-[#D4D4D8]"
                      >
                        Inspect roster
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 03 / Latest Projects */}
        {latestProjects.length > 0 && (
          <section
            aria-labelledby="latest-heading"
            className="border-b border-[#27272A] bg-[#050505]"
          >
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
              <div className="flex flex-col gap-2 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
                    03 / Recently published
                  </span>
                  <h2
                    id="latest-heading"
                    className="text-xl font-semibold tracking-tight text-white sm:text-2xl"
                  >
                    Latest projects
                  </h2>
                </div>
                <p className="font-mono text-[10px] tracking-wider text-[#71717A] uppercase">
                  Sorted by most recent activity
                </p>
              </div>

              <div className="divide-y divide-[#27272A] overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]">
                {latestProjects.map((project) => (
                  <Link
                    key={project.slug}
                    href={`/projects/${project.slug}`}
                    className="group flex flex-col gap-3 p-4 transition-colors hover:bg-[#111111] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="h-11 w-18 shrink-0 overflow-hidden rounded-sm border border-[#27272A]">
                        <ProjectCover
                          src={project.coverImage}
                          alt={project.coverAlt}
                          monogram={project.monogram}
                          aspectClass="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white group-hover:underline">
                          {project.name}
                        </p>
                        <p className="line-clamp-1 text-xs text-[#A1A1AA]">
                          {project.tagline}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                      <DifficultyBadge difficulty={project.difficulty} />
                      <StatusBadge status={project.status} />
                      <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                        {formatIsoDate(project.updatedAt)}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[#71717A] group-hover:text-white" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 04 / Explore All Projects (searchable including closed) */}
        <div
          id="explore"
          className="mx-auto max-w-7xl scroll-mt-16 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
        >
          <span className="mb-2 block font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
            04 / Discovery
          </span>
          <ProjectExplorer
            projects={projects}
            title="Explore all projects"
            description="Search by keyword (including closed projects), filter by running-project language, category, difficulty, or stage."
            defaultView="grid"
          />
        </div>

        {/* 05 / Closed & Ended Projects (non-clickable archive) */}
        {closedProjects.length > 0 && (
          <section
            aria-labelledby="closed-heading"
            className="border-t border-[#27272A] bg-[#080808]"
          >
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-1 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
                    05 / Archive
                  </span>
                  <h2
                    id="closed-heading"
                    className="mt-1 text-xl font-semibold tracking-tight text-white sm:text-2xl"
                  >
                    Closed &amp; ended projects
                  </h2>
                </div>
                <p className="font-mono text-[10px] tracking-wider text-[#71717A] uppercase">
                  Searchable · Non-clickable · Owners can reopen in Dashboard
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {closedProjects.map((project) => (
                  <div
                    key={project.slug}
                    aria-disabled="true"
                    className="cursor-not-allowed overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A] opacity-70"
                  >
                    <div className="border-b border-[#27272A]">
                      <ProjectCover
                        src={project.coverImage}
                        alt={project.coverAlt}
                        monogram={project.monogram}
                        title={project.name}
                        seed={project.slug}
                        aspectClass="aspect-[16/8]"
                      />
                    </div>
                    <div className="space-y-1.5 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-[#71717A] uppercase">
                          {project.category}
                        </span>
                        <span className="rounded-sm border border-[#3F3F46] bg-[#111111] px-1.5 py-0.5 font-mono text-[9px] text-[#A1A1AA] uppercase">
                          Closed
                        </span>
                      </div>
                      <h3 className="truncate text-sm font-medium text-[#D4D4D8]">
                        {project.name}
                      </h3>
                      <p className="line-clamp-2 text-[11px] text-[#71717A]">
                        {project.tagline}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
        {/* Clean editorial FAQ section (visible parity with FAQPage JSON-LD for AEO & GEO) */}
        <section
          aria-labelledby="faq-heading"
          className="border-t border-[#27272A] bg-[#050505]"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="mb-6 space-y-1">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
                About &amp; FAQ
              </span>
              <h2
                id="faq-heading"
                className="text-xl font-semibold tracking-tight text-white sm:text-2xl"
              >
                About Infinity Community
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {SITE_FAQS.map((faq) => (
                <article
                  key={faq.question}
                  className="rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4"
                >
                  <h3 className="text-sm font-medium text-white">
                    {faq.question}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                    {faq.answer}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
