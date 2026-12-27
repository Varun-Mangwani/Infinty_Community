import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { parseJsonArray } from "@/lib/validators";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { UserAvatar } from "@/components/user-avatar";
import { formatBinaryCoderId } from "@/lib/coder-id";

export const dynamic = "force-dynamic";

export default async function CommunityMembersPage() {
  const members = await db.user.findMany({
    orderBy: [{ createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      username: true,
      bio: true,
      role: true,
      location: true,
      avatarUrl: true,
      skillsJson: true,
      _count: { select: { ownedProjects: true, projectMemberships: true } },
    },
  });

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-white">
      <PublicHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-2 border-b border-[#27272A] pb-5">
          <Link
            href="/community/general"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to community
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Community members ({members.length})
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Developers, maintainers, and students building inside Infinity Community.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m, idx) => {
            const skills = parseJsonArray<string>(m.skillsJson).slice(0, 3);
            const coderId = formatBinaryCoderId(idx + 1);
            return (
              <Link
                key={m.id}
                href={`/profile/${m.username}`}
                className="flex flex-col justify-between rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4 transition-colors hover:border-[#52525B]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar name={m.name} avatarUrl={m.avatarUrl} size="md" />
                      <div>
                        <p className="text-sm font-medium text-white">{m.name}</p>
                        <p className="font-mono text-[11px] text-[#71717A]">
                          @{m.username} ·{" "}
                          <span className="text-[#A1A1AA]">{coderId}</span>
                        </p>
                      </div>
                    </div>
                    <span className="rounded-sm border border-[#27272A] bg-[#050505] px-1.5 py-0.5 font-mono text-[9px] text-[#A1A1AA] uppercase">
                      {m.role.replace("_", " ")}
                    </span>
                  </div>
                  {m.bio && (
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                      {m.bio}
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-2.5 border-t border-[#27272A] pt-3">
                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {skills.map((s) => (
                        <span
                          key={s}
                          className="rounded-sm border border-[#27272A] bg-[#050505] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="font-mono text-[10px] text-[#71717A] tabular-nums">
                    {m._count.ownedProjects} owned · {m._count.projectMemberships} joined
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
