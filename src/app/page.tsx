import Link from "next/link";
import { ArrowRight, ArrowUpRight, GitBranch, Star, Users } from "lucide-react";
import { listPublicProjects } from "@/lib/repositories/projects";
import { readSettings } from "@/lib/heroSettings";
import { formatIsoDate, getOpenSeats } from "@/lib/projects";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import InfinityHero from "@/components/InfinityHero/InfinityHero";
import { ProjectCover } from "@/components/project-cover";
import { DemoBadge } from "@/components/demo-badge";
import { DifficultyBadge, StatusBadge } from "@/components/status-badge";
import { ProjectExplorer } from "@/components/project-explorer";
import { Reveal } from "@/components/reveal";
import { SITE_DESCRIPTION, SITE_FAQS, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    index: "01",
    title: "Real Git. Real Impact.",
    body: "Ship code through authentic repositories, pull requests, and issue assignments that build a verifiable engineering history.",
    icon: (
      <svg viewBox="0 0 36 36" fill="none" className="h-8 w-8 text-white/75">
        <circle cx="9" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="9" cy="26" r="2.5" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="27" cy="18" r="2.5" stroke="currentColor" strokeWidth="1.2" />
        <path
          d="M9 12.5V23.5M11.5 10C19 10 21 18 24.5 18M11.5 26C19 26 21 18 24.5 18"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    index: "02",
    title: "Connect & Collaborate.",
    body: "Join project channels, threaded discussions, and direct team rooms engineered for focused open-source builders.",
    icon: (
      <svg viewBox="0 0 36 36" fill="none" className="h-8 w-8 text-white/75">
        <circle cx="14" cy="18" r="8" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="22" cy="18" r="8" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.65" />
        <circle cx="18" cy="18" r="1.4" fill="currentColor" />
      </svg>
    ),
  },
  {
    index: "03",
    title: "Transparent by Design.",
    body: "Open enrollment queues, clear role hierarchies, and visible task ownership across every active project lifecycle.",
    icon: (
      <svg viewBox="0 0 36 36" fill="none" className="h-8 w-8 text-white/75">
        <polygon points="18,6 30,13 30,23 18,30 6,23 6,13" stroke="currentColor" strokeWidth="1.1" />
        <polyline points="6,13 18,20 30,13" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.6" />
        <line x1="18" y1="20" x2="18" y2="30" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.6" />
      </svg>
    ),
  },
  {
    index: "04",
    title: "Learn. Contribute. Grow.",
    body: "Move from first issue to maintainer with structured onboarding, peer reviews, and real-world software workflows.",
    icon: (
      <svg viewBox="0 0 36 36" fill="none" className="h-8 w-8 text-white/75">
        <path
          d="M18,18 C21,12 29,12 29,18 C29,24 21,24 18,18 C15,12 7,12 7,18 C7,24 15,24 18,18 Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export default async function HomePage() {
  const [projects, heroSettings] = await Promise.all([
    listPublicProjects(),
    readSettings(),
  ]);

  const activeProjects = projects.filter((p) => p.lifecycleStatus !== "done");
  const closedProjects = projects.filter((p) => p.lifecycleStatus === "done");

  const byPopularity = [...activeProjects].sort(
    (a, b) => b.popularityScore - a.popularityScore,
  );
  const primaryProject = byPopularity[0];
  const secondaryFeatured = byPopularity.slice(1, 5);

  const highestEnrollments = [...activeProjects]
    .sort((a, b) => {
      if (b.seatsFilled !== a.seatsFilled) return b.seatsFilled - a.seatsFilled;
      return b.popularityScore - a.popularityScore;
    })
    .slice(0, 4);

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
        {/* 3D INFINITY HERO SECTION */}
        <InfinityHero
          tilt={heroSettings.tilt}
          speed={heroSettings.speed}
          eyebrow="Open-source intelligence console"
          headlinePrimary="Find your next."
          headlineSecondary="Build something infinite."
          description="Discover open-source projects, connect with developers, and turn ideas into real contributions through transparent workflows and real Git."
          primaryCta={{ label: "Explore Projects", href: "#explore" }}
          secondaryCta={{ label: "Create a Project", href: "/dashboard/projects/new" }}
          bottomSlot={
            <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-5 border-t border-white/15 pt-5 sm:grid-cols-4">
              <div className="space-y-0.5">
                <dt className="font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
                  Total projects
                </dt>
                <dd className="text-2xl font-medium tracking-tight text-white tabular-nums sm:text-3xl">
                  {projects.length}
                </dd>
              </div>
              <div className="space-y-0.5">
                <dt className="font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
                  Open projects
                </dt>
                <dd className="text-2xl font-medium tracking-tight text-white tabular-nums sm:text-3xl">
                  {recruitingCount}
                </dd>
              </div>
              <div className="space-y-0.5">
                <dt className="font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
                  Available seats
                </dt>
                <dd className="text-2xl font-medium tracking-tight text-white tabular-nums sm:text-3xl">
                  {totalOpenSeats}
                </dd>
              </div>
              <div className="space-y-0.5">
                <dt className="font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
                  Tech domains
                </dt>
                <dd className="text-2xl font-medium tracking-tight text-white tabular-nums sm:text-3xl">
                  {categoriesCount}
                </dd>
              </div>
            </dl>
          }
        />

        {/* HORIZONTAL FEATURE SECTION */}
        <section
          aria-labelledby="principles-heading"
          className="border-b border-white/[0.08] bg-[#050505]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
            <Reveal>
              <div className="mb-14 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-2">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-[#666666] uppercase">
                    Architecture
                  </span>
                  <h2
                    id="principles-heading"
                    className="text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl"
                  >
                    Built for serious open-source work.
                  </h2>
                </div>
                <p className="max-w-sm text-[13px] leading-relaxed text-[#666666]">
                  Minimal friction. Real repositories, clear ownership, and calm collaborative spaces.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature, idx) => (
                <Reveal key={feature.index} delayMs={idx * 70}>
                  <div className="group flex h-full flex-col border-t border-white/[0.10] pt-7 transition-colors duration-300 hover:border-white/35">
                    <div className="flex items-center justify-between">
                      <div className="transition-transform duration-300 group-hover:-translate-y-0.5">
                        {feature.icon}
                      </div>
                      <span className="font-mono text-[10px] tracking-[0.18em] text-[#666666]">
                        {feature.index}
                      </span>
                    </div>
                    <h3 className="mt-7 text-[15px] font-medium tracking-[-0.01em] text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-2.5 text-[13px] leading-6 text-[#A1A1AA]">
                      {feature.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 01 / TRENDING & FEATURED PROJECTS */}
        {primaryProject && (
          <section
            aria-labelledby="featured-heading"
            className="border-b border-white/[0.08] bg-[#080808]"
          >
            <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
              <Reveal>
                <div className="flex flex-col gap-4 pb-12 sm:flex-row sm:items-end sm:justify-between">
                  <div className="space-y-2">
                    <span className="font-mono text-[10px] tracking-[0.22em] text-[#666666] uppercase">
                      01 / Trending
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2
                        id="featured-heading"
                        className="text-2xl font-semibold tracking-[-0.025em] text-white sm:text-4xl"
                      >
                        Featured projects
                      </h2>
                      {primaryProject.isDemo && <DemoBadge label="Seeded" />}
                    </div>
                  </div>
                  <Link
                    href="/projects"
                    className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-[#A1A1AA] transition-colors hover:text-white"
                  >
                    View all projects
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </Reveal>

              <Reveal delayMs={80}>
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
                  <article
                    className={`group flex flex-col overflow-hidden rounded-lg border border-white/[0.10] bg-[#0A0A0A] transition-all duration-300 hover:border-white/25 ${
                      secondaryFeatured.length > 0 ? "lg:col-span-6" : "lg:col-span-12"
                    }`}
                  >
                    <Link
                      href={`/projects/${primaryProject.slug}`}
                      className="block overflow-hidden border-b border-white/[0.08]"
                    >
                      <ProjectCover
                        src={primaryProject.coverImage}
                        alt={primaryProject.coverAlt}
                        monogram={primaryProject.monogram}
                        title={primaryProject.name}
                        seed={primaryProject.slug}
                        aspectClass={secondaryFeatured.length > 0 ? "aspect-[16/9]" : "aspect-[21/7]"}
                        imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        priority
                        showLabel={primaryProject.isDemo}
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[10px] tracking-[0.18em] text-[#666666] uppercase">
                            Featured · {primaryProject.category}
                          </span>
                          <StatusBadge status={primaryProject.status} />
                        </div>

                        <h3 className="text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                          <Link
                            href={`/projects/${primaryProject.slug}`}
                            className="underline-offset-4 group-hover:underline"
                          >
                            {primaryProject.name}
                          </Link>
                        </h3>

                        <p className="line-clamp-3 max-w-2xl text-[14px] leading-relaxed text-[#A1A1AA]">
                          {primaryProject.tagline || primaryProject.description}
                        </p>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <DifficultyBadge difficulty={primaryProject.difficulty} />
                          {primaryProject.techStack.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-white/[0.10] bg-white/[0.02] px-2.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5 text-xs">
                        <div className="flex items-center gap-5 text-[#A1A1AA] tabular-nums">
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
                          className="group/btn inline-flex h-9 items-center gap-1.5 rounded-full border border-white bg-white px-4 text-xs font-medium text-black transition-all duration-200 hover:bg-transparent hover:text-white"
                        >
                          View Project
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                        </Link>
                      </div>
                    </div>
                  </article>

                  {secondaryFeatured.length > 0 && (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6 lg:grid-rows-2">
                      {secondaryFeatured.map((project) => (
                        <article
                          key={project.slug}
                          className="group flex h-full flex-col overflow-hidden rounded-lg border border-white/[0.10] bg-[#0A0A0A] transition-all duration-300 hover:border-white/25"
                        >
                          <Link
                            href={`/projects/${project.slug}`}
                            className="block shrink-0 overflow-hidden border-b border-white/[0.08]"
                          >
                            <ProjectCover
                              src={project.coverImage}
                              alt={project.coverAlt}
                              monogram={project.monogram}
                              title={project.name}
                              seed={project.slug}
                              aspectClass="aspect-[16/9]"
                              imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                            />
                          </Link>

                          <div className="flex flex-1 flex-col justify-between p-4">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#A1A1AA] tabular-nums">
                                  <Star className="h-3 w-3 text-white/75" />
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
                              <p className="line-clamp-2 text-[12px] leading-relaxed text-[#A1A1AA]">
                                {project.tagline || project.description}
                              </p>
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-2.5 text-[11px] text-[#71717A] tabular-nums">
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
              </Reveal>
            </div>
          </section>
        )}

        {/* 02 / HIGHEST ENROLLMENTS */}
        {highestEnrollments.length > 0 && (
          <section
            aria-labelledby="enrollments-heading"
            className="border-b border-white/[0.08] bg-[#050505]"
          >
            <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
              <Reveal>
                <div className="flex flex-col gap-2 pb-10 sm:flex-row sm:items-end sm:justify-between">
                  <div className="space-y-2">
                    <span className="font-mono text-[10px] tracking-[0.22em] text-[#666666] uppercase">
                      02 / Most joined
                    </span>
                    <h2
                      id="enrollments-heading"
                      className="text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl"
                    >
                      Highest enrollments
                    </h2>
                  </div>
                  <p className="font-mono text-[10px] tracking-[0.16em] text-[#666666] uppercase">
                    Active contributor rosters
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                  {highestEnrollments.map((project) => (
                    <Link
                      key={project.slug}
                      href={`/projects/${project.slug}`}
                      className="group flex flex-col gap-4"
                    >
                      <div className="overflow-hidden rounded-md border border-white/[0.10] bg-[#0A0A0A] transition-colors duration-300 group-hover:border-white/25">
                        <ProjectCover
                          src={project.coverImage}
                          alt={project.coverAlt}
                          monogram={project.monogram}
                          title={project.name}
                          seed={project.slug}
                          aspectClass="aspect-[16/10]"
                          imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[#A1A1AA] tabular-nums">
                            <Users className="h-3 w-3" />
                            {project.seatsFilled}/{project.seatsTotal}
                          </span>
                          <StatusBadge status={project.status} />
                        </div>
                        <h3 className="text-[15px] font-medium text-white group-hover:underline">
                          {project.name}
                        </h3>
                        <p className="line-clamp-2 text-[12px] leading-relaxed text-[#666666]">
                          {project.tagline}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </Reveal>
            </div>
          </section>
        )}

        {/* 03 / LATEST PROJECTS */}
        {latestProjects.length > 0 && (
          <section
            aria-labelledby="latest-heading"
            className="border-b border-white/[0.08] bg-[#080808]"
          >
            <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
              <Reveal>
                <div className="flex flex-col gap-2 pb-10 sm:flex-row sm:items-end sm:justify-between">
                  <div className="space-y-2">
                    <span className="font-mono text-[10px] tracking-[0.22em] text-[#666666] uppercase">
                      03 / Recently active
                    </span>
                    <h2
                      id="latest-heading"
                      className="text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl"
                    >
                      Latest projects
                    </h2>
                  </div>
                  <p className="font-mono text-[10px] tracking-[0.16em] text-[#666666] uppercase">
                    Ordered by latest commit &amp; update
                  </p>
                </div>

                <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                  {latestProjects.map((project) => (
                    <Link
                      key={project.slug}
                      href={`/projects/${project.slug}`}
                      className="group flex flex-col gap-4 py-5 transition-colors duration-200 hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between sm:px-3"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-20 shrink-0 overflow-hidden rounded-md border border-white/[0.10]">
                          <ProjectCover
                            src={project.coverImage}
                            alt={project.coverAlt}
                            monogram={project.monogram}
                            title={project.name}
                            seed={project.slug}
                            aspectClass="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[15px] font-medium text-white group-hover:underline">
                            {project.name}
                          </p>
                          <p className="line-clamp-1 text-[13px] text-[#A1A1AA]">
                            {project.tagline}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 sm:shrink-0">
                        <DifficultyBadge difficulty={project.difficulty} />
                        <StatusBadge status={project.status} />
                        <span className="font-mono text-[11px] text-[#666666] tabular-nums">
                          {formatIsoDate(project.updatedAt)}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[#666666] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </div>
                    </Link>
                  ))}
                </div>
              </Reveal>
            </div>
          </section>
        )}

        {/* 04 / EXPLORE ALL PROJECTS */}
        <div
          id="explore"
          className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 lg:px-10 lg:py-28"
        >
          <Reveal>
            <span className="mb-3 block font-mono text-[10px] tracking-[0.22em] text-[#666666] uppercase">
              04 / Directory
            </span>
            <ProjectExplorer
              projects={projects}
              title="Explore all projects"
              description="Search by keyword (including closed projects), filter by running-project language, category, difficulty, or stage."
              defaultView="grid"
            />
          </Reveal>
        </div>

        {/* 05 / CLOSED & ENDED PROJECTS */}
        {closedProjects.length > 0 && (
          <section
            aria-labelledby="closed-heading"
            className="border-t border-white/[0.08] bg-[#080808]"
          >
            <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
              <Reveal>
                <div className="flex flex-col gap-2 pb-10 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.22em] text-[#666666] uppercase">
                      05 / Archive
                    </span>
                    <h2
                      id="closed-heading"
                      className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl"
                    >
                      Closed &amp; ended projects
                    </h2>
                  </div>
                  <p className="font-mono text-[10px] tracking-[0.14em] text-[#666666] uppercase">
                    Owners can reopen inside Dashboard
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {closedProjects.map((project) => (
                    <div
                      key={project.slug}
                      aria-disabled="true"
                      className="cursor-not-allowed overflow-hidden rounded-md border border-white/[0.08] bg-[#0A0A0A] opacity-60"
                    >
                      <div className="border-b border-white/[0.06]">
                        <ProjectCover
                          src={project.coverImage}
                          alt={project.coverAlt}
                          monogram={project.monogram}
                          title={project.name}
                          seed={project.slug}
                          aspectClass="aspect-[16/9]"
                        />
                      </div>
                      <div className="space-y-1.5 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] text-[#666666] uppercase">
                            {project.category}
                          </span>
                          <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] text-[#A1A1AA] uppercase">
                            Closed
                          </span>
                        </div>
                        <h3 className="truncate text-sm font-medium text-[#D4D4D8]">
                          {project.name}
                        </h3>
                        <p className="line-clamp-2 text-[12px] text-[#666666]">
                          {project.tagline}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </section>
        )}

        {/* ABOUT & FAQ */}
        <section
          aria-labelledby="faq-heading"
          className="border-t border-white/[0.08] bg-[#050505]"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
            <Reveal>
              <div className="mb-12 space-y-2">
                <span className="font-mono text-[10px] tracking-[0.22em] text-[#666666] uppercase">
                  About &amp; FAQ
                </span>
                <h2
                  id="faq-heading"
                  className="text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl"
                >
                  About Infinity Community
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
                {SITE_FAQS.map((faq) => (
                  <article
                    key={faq.question}
                    className="border-t border-white/[0.08] pt-6"
                  >
                    <h3 className="text-[15px] font-medium text-white">
                      {faq.question}
                    </h3>
                    <p className="mt-2.5 text-[13px] leading-6 text-[#A1A1AA]">
                      {faq.answer}
                    </p>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
