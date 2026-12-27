import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Globe, MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { parseJsonArray } from "@/lib/validators";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { StatusBadge } from "@/components/status-badge";
import { UserAvatar } from "@/components/user-avatar";
import { formatBinaryCoderId } from "@/lib/coder-id";
import type { ProjectStatus } from "@/types/project";

export const dynamic = "force-dynamic";

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const user = await db.user.findUnique({
    where: { username: username.toLowerCase() },
    include: {
      ownedProjects: {
        where: { visibility: "public" },
        orderBy: { updatedAt: "desc" },
      },
      projectMemberships: {
        include: {
          project: { select: { slug: true, name: true, category: true, visibility: true } },
        },
      },
      posts: {
        where: { channelId: { not: null } },
        include: { channel: { select: { slug: true, name: true } } },
        orderBy: { createdAt: "desc" },
        take: 6,
      },
    },
  });

  if (!user) notFound();

  const earlierCount = await db.user.count({
    where: { createdAt: { lt: user.createdAt } },
  });
  const coderId = formatBinaryCoderId(earlierCount + 1);

  const skills = parseJsonArray<string>(user.skillsJson);
  const publicMemberships = user.projectMemberships.filter(
    (m) => m.project.visibility === "public",
  );

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-white">
      <PublicHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <header className="rounded-sm border border-[#27272A] bg-[#0A0A0A] p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <UserAvatar name={user.name} avatarUrl={user.avatarUrl} size="lg" />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight text-white">
                    {user.name}
                  </h1>
                  <span className="rounded-sm border border-[#27272A] bg-[#050505] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA] uppercase">
                    {user.role.replace("_", " ")}
                  </span>
                </div>
                <p className="font-mono text-xs text-[#71717A]">
                  @{user.username} ·{" "}
                  <span className="text-[#D4D4D8]">{coderId}</span>
                </p>
                {user.bio && (
                  <p className="max-w-xl pt-1 text-sm leading-relaxed text-[#A1A1AA]">
                    {user.bio}
                  </p>
                )}
              </div>
            </div>

            <Link
              href="/dashboard/messages"
              className="inline-flex h-8 shrink-0 items-center rounded-sm border border-[#3F3F46] bg-[#050505] px-3 text-xs font-medium text-white hover:border-white"
            >
              Send message
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#27272A] pt-4 text-xs text-[#71717A]">
            {user.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {user.location}
              </span>
            )}
            {user.githubHandle && (
              <span className="font-mono">github.com/{user.githubHandle}</span>
            )}
            {user.websiteUrl && (
              <a
                href={user.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#A1A1AA] hover:text-white"
              >
                <Globe className="h-3.5 w-3.5" />
                Website
              </a>
            )}
          </div>

          {skills.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-sm border border-[#27272A] bg-[#050505] px-2 py-0.5 font-mono text-[11px] text-[#A1A1AA]"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="space-y-3">
            <h2 className="font-mono text-[11px] tracking-[0.14em] text-[#71717A] uppercase">
              Published projects ({user.ownedProjects.length})
            </h2>
            <div className="divide-y divide-[#27272A] rounded-sm border border-[#27272A] bg-[#0A0A0A]">
              {user.ownedProjects.length === 0 ? (
                <p className="p-4 text-xs text-[#71717A]">No published projects yet.</p>
              ) : (
                user.ownedProjects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.slug}`}
                    className="flex items-center justify-between gap-3 p-4 hover:bg-[#111111]"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{project.name}</p>
                      <p className="mt-0.5 text-xs text-[#71717A]">{project.category}</p>
                    </div>
                    <StatusBadge status={project.status as ProjectStatus} />
                  </Link>
                ))
              )}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-mono text-[11px] tracking-[0.14em] text-[#71717A] uppercase">
              Memberships ({publicMemberships.length})
            </h2>
            <div className="divide-y divide-[#27272A] rounded-sm border border-[#27272A] bg-[#0A0A0A]">
              {publicMemberships.length === 0 ? (
                <p className="p-4 text-xs text-[#71717A]">No project memberships yet.</p>
              ) : (
                publicMemberships.map((m) => (
                  <Link
                    key={m.id}
                    href={`/projects/${m.project.slug}`}
                    className="flex items-center justify-between gap-3 p-4 hover:bg-[#111111]"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{m.project.name}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#71717A]">
                        {m.role} · {m.focus}
                      </p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#71717A]" />
                  </Link>
                ))
              )}
            </div>
          </section>
        </div>

        <section className="space-y-3">
          <h2 className="font-mono text-[11px] tracking-[0.14em] text-[#71717A] uppercase">
            Recent community discussions
          </h2>
          <div className="divide-y divide-[#27272A] rounded-sm border border-[#27272A] bg-[#0A0A0A]">
            {user.posts.length === 0 ? (
              <p className="p-4 text-xs text-[#71717A]">No public posts yet.</p>
            ) : (
              user.posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/community/${post.channel?.slug ?? "general"}`}
                  className="block p-4 hover:bg-[#111111]"
                >
                  <p className="text-sm font-medium text-white">{post.title}</p>
                  <p className="mt-1 line-clamp-1 text-xs text-[#71717A]">
                    #{post.channel?.slug} · {post.body}
                  </p>
                </Link>
              ))
            )}
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
