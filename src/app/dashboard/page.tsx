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
    <div className="space-y-8">
      <div className="flex flex-col gap-3 border-b border-[#27272A] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <span className="font-mono text-[10px] tracking-[0.16em] text-[#71717A] uppercase">
            Signed in as @{user.username}
          </span>
          <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            Track your projects, active tasks, enrollments, and recent community activity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/projects/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-white bg-white px-4 text-xs font-medium text-black hover:bg-transparent hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            New project
          </Link>
          <Link
            href="/dashboard/explore"
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[#27272A] bg-[#0A0A0A] px-4 text-xs text-white hover:border-[#52525B]"
          >
            Explore
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Compact live DB metrics */}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-[#27272A] bg-[#27272A] lg:grid-cols-4">
        <div className="bg-[#0A0A0A] p-4">
          <dt className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
            My projects
          </dt>
          <dd className="mt-1 text-2xl font-semibold text-white tabular-nums">
            {myProjects.length}
          </dd>
          <p className="mt-1 text-[11px] text-[#71717A]">Owned &amp; joined</p>
        </div>
        <div className="bg-[#0A0A0A] p-4">
          <dt className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
            Active tasks
          </dt>
          <dd className="mt-1 text-2xl font-semibold text-white tabular-nums">
            {assignedTasks}
          </dd>
          <p className="mt-1 text-[11px] text-[#71717A]">Assigned to you</p>
        </div>
        <div className="bg-[#0A0A0A] p-4">
          <dt className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
            Unread alerts
          </dt>
          <dd className="mt-1 text-2xl font-semibold text-white tabular-nums">
            {unreadNotifications}
          </dd>
          <p className="mt-1 text-[11px] text-[#71717A]">Notifications</p>
        </div>
        <div className="bg-[#0A0A0A] p-4">
          <dt className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
            Open directory
          </dt>
          <dd className="mt-1 text-2xl font-semibold text-white tabular-nums">
            {publicProjects.length}
          </dd>
          <p className="mt-1 text-[11px] text-[#71717A]">Public projects</p>
        </div>
      </dl>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                My projects
              </h2>
              <Link
                href="/dashboard/projects"
                className="text-xs text-[#A1A1AA] hover:text-white"
              >
                Manage all →
              </Link>
            </div>
            {myProjects.length === 0 ? (
              <div className="rounded-sm border border-dashed border-[#3F3F46] bg-[#0A0A0A] p-6 text-center text-xs text-[#A1A1AA]">
                You have not joined or created any projects yet.
              </div>
            ) : (
              <div className="overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]">
                <table className="w-full border-collapse text-left text-xs">
                  <tbody className="divide-y divide-[#27272A]">
                    {myProjects.slice(0, 4).map((p) => (
                      <tr key={p.slug} className="hover:bg-[#111111]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Link
                              href={`/projects/${p.slug}`}
                              className="h-9 w-14 shrink-0 overflow-hidden rounded-sm border border-[#27272A]"
                            >
                              <ProjectCover
                                src={p.coverImage}
                                alt={p.coverAlt}
                                monogram={p.monogram}
                                aspectClass="h-full w-full"
                              />
                            </Link>
                            <div>
                              <Link
                                href={`/projects/${p.slug}`}
                                className="font-medium text-white hover:underline"
                              >
                                {p.name}
                              </Link>
                              <p className="text-[11px] text-[#71717A]">
                                {p.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="hidden px-4 py-3 sm:table-cell">
                          <DifficultyBadge difficulty={p.difficulty} />
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/projects/${p.slug}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#27272A] text-[#A1A1AA] hover:border-white hover:text-white"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
              Recommended projects
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {recommended.map((p) => (
                <Link
                  key={p.slug}
                  href={`/projects/${p.slug}`}
                  className="group overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A] transition-colors hover:border-[#52525B]"
                >
                  <ProjectCover
                    src={p.coverImage}
                    alt={p.coverAlt}
                    monogram={p.monogram}
                    aspectClass="aspect-[16/9]"
                    imageClassName="group-hover:scale-[1.03]"
                  />
                  <div className="p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-white">
                        {p.name}
                      </p>
                      <StatusBadge status={p.status} />
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-[#71717A]">
                      {p.tagline}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-3 lg:col-span-4">
          <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
            Recent activity
          </h2>
          <div className="divide-y divide-[#27272A] rounded-sm border border-[#27272A] bg-[#0A0A0A]">
            {recentActivity.length === 0 ? (
              <p className="p-4 text-xs text-[#71717A]">No activity recorded yet.</p>
            ) : (
              recentActivity.map((ev) => (
                <div key={ev.id} className="space-y-1 p-3.5">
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
                    <span className="font-mono text-[#71717A] tabular-nums">
                      {ev.createdAt.toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-[#A1A1AA]">{ev.summary}</p>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
