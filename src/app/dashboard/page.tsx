import Link from "next/link";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/require-page-user";
import { listPublicProjects, listUserProjects } from "@/lib/repositories/projects";
import { DifficultyBadge, StatusBadge } from "@/components/status-badge";
import { ProjectCover } from "@/components/project-cover";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const user = await requirePageUser("/dashboard");

  const [myProjects, publicProjects, assignedTasks, unreadNotifications, recentActivity] =
    await Promise.all([
      listUserProjects(user.id),
      listPublicProjects(),
      db.projectTask.count({
        where: { assigneeId: user.id, status: { not: "completed" } },
      }),
      db.notification.count({ where: { userId: user.id, readAt: null } }),
      db.activityEvent.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { project: { select: { name: true, slug: true } } },
      }),
    ]);

  const recommended = publicProjects
    .filter((p) => !myProjects.some((mp) => mp.id === p.id))
    .slice(0, 4);

  return (
    <div className="animate-rise-in space-y-12">
      <div className="flex flex-col gap-5 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#666666] uppercase">
            Signed in as @{user.username}
          </span>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="text-[14px] text-[#A1A1AA]">
            Track your projects, active tasks, enrollments, and recent community activity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard/projects/new"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white bg-white px-5 text-xs font-medium text-black transition-all duration-200 hover:bg-transparent hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            New project
          </Link>
          <Link
            href="/dashboard/explore"
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-5 text-xs text-white transition-colors hover:border-white/40"
          >
            Explore
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      {/* Open hairline live DB metrics */}
      <dl className="grid grid-cols-2 gap-x-8 gap-y-8 border-b border-white/[0.08] pb-10 lg:grid-cols-4">
        <div className="space-y-1">
          <dt className="font-mono text-[10px] tracking-[0.18em] text-[#666666] uppercase">
            My projects
          </dt>
          <dd className="text-3xl font-medium text-white tabular-nums sm:text-4xl">
            {myProjects.length}
          </dd>
          <p className="text-[12px] text-[#666666]">Owned &amp; joined</p>
        </div>
        <div className="space-y-1">
          <dt className="font-mono text-[10px] tracking-[0.18em] text-[#666666] uppercase">
            Active tasks
          </dt>
          <dd className="text-3xl font-medium text-white tabular-nums sm:text-4xl">
            {assignedTasks}
          </dd>
          <p className="text-[12px] text-[#666666]">Assigned to you</p>
        </div>
        <div className="space-y-1">
          <dt className="font-mono text-[10px] tracking-[0.18em] text-[#666666] uppercase">
            Unread alerts
          </dt>
          <dd className="text-3xl font-medium text-white tabular-nums sm:text-4xl">
            {unreadNotifications}
          </dd>
          <p className="text-[12px] text-[#666666]">Notifications</p>
        </div>
        <div className="space-y-1">
          <dt className="font-mono text-[10px] tracking-[0.18em] text-[#666666] uppercase">
            Open directory
          </dt>
          <dd className="text-3xl font-medium text-white tabular-nums sm:text-4xl">
            {publicProjects.length}
          </dd>
          <p className="text-[12px] text-[#666666]">Public projects</p>
        </div>
      </dl>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-8">
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#666666] uppercase">
                My projects
              </h2>
              <Link
                href="/dashboard/projects"
                className="text-xs text-[#A1A1AA] transition-colors hover:text-white"
              >
                Manage all →
              </Link>
            </div>
            {myProjects.length === 0 ? (
              <div className="rounded-lg border border-dashed border-white/15 bg-white/[0.02] p-10 text-center text-[13px] text-[#A1A1AA]">
                You have not joined or created any projects yet.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {myProjects.slice(0, 4).map((p) => (
                  <div
                    key={p.slug}
                    className="group flex items-center justify-between gap-4 py-4 transition-colors hover:bg-white/[0.02] sm:px-2"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <Link
                        href={`/projects/${p.slug}`}
                        className="h-10 w-16 shrink-0 overflow-hidden rounded-md border border-white/[0.10]"
                      >
                        <ProjectCover
                          src={p.coverImage}
                          alt={p.coverAlt}
                          monogram={p.monogram}
                          aspectClass="h-full w-full"
                        />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          href={`/projects/${p.slug}`}
                          className="block truncate text-[14px] font-medium text-white hover:underline"
                        >
                          {p.name}
                        </Link>
                        <p className="font-mono text-[10px] tracking-wide text-[#666666] uppercase">
                          {p.category}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden sm:inline-flex">
                        <DifficultyBadge difficulty={p.difficulty} />
                      </span>
                      <StatusBadge status={p.status} />
                      <Link
                        href={`/projects/${p.slug}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-[#A1A1AA] transition-colors hover:border-white/40 hover:text-white"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#666666] uppercase">
              Recommended projects
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {recommended.map((p) => (
                <Link
                  key={p.slug}
                  href={`/projects/${p.slug}`}
                  className="group flex flex-col gap-3"
                >
                  <div className="overflow-hidden rounded-lg border border-white/[0.10] bg-[#0A0A0A] transition-colors duration-300 group-hover:border-white/25">
                    <ProjectCover
                      src={p.coverImage}
                      alt={p.coverAlt}
                      monogram={p.monogram}
                      aspectClass="aspect-[16/9]"
                      imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[14px] font-medium text-white group-hover:underline">
                        {p.name}
                      </p>
                      <StatusBadge status={p.status} />
                    </div>
                    <p className="line-clamp-1 text-[12px] text-[#666666]">
                      {p.tagline}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <h2 className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#666666] uppercase">
            Recent activity
          </h2>
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {recentActivity.length === 0 ? (
              <p className="py-6 text-[13px] text-[#666666]">No activity recorded yet.</p>
            ) : (
              recentActivity.map((ev) => (
                <div key={ev.id} className="space-y-1.5 py-4">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    {ev.project ? (
                      <Link
                        href={`/projects/${ev.project.slug}`}
                        className="font-medium text-white hover:underline"
                      >
                        {ev.project.name}
                      </Link>
                    ) : (
                      <span className="font-medium text-white">Platform</span>
                    )}
                    <span className="font-mono text-[10px] text-[#666666] tabular-nums">
                      {ev.createdAt.toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[12px] leading-relaxed text-[#A1A1AA]">
                    {ev.summary}
                  </p>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
