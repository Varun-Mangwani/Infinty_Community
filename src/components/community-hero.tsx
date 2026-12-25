import { InfinityBackground } from "@/components/infinity-background";

interface CommunityHeroProps {
  totalMembers: number;
  onlineMembers: number;
  activeProjects: number;
  totalDiscussions: number;
  activeChannelName: string;
}

export function CommunityHero({
  totalMembers,
  onlineMembers,
  activeProjects,
  totalDiscussions,
  activeChannelName,
}: CommunityHeroProps) {
  return (
    <section
      aria-label="Community banner"
      className="relative overflow-hidden border-b border-[#27272A] bg-[#050505]"
    >
      {/* Subtle panoramic background artwork */}
      <InfinityBackground variant="hero" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/45 to-[#050505]/70"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm border border-[#3F3F46] bg-[#0A0A0A] text-sm leading-none text-white">
                ∞
              </span>
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#A1A1AA] uppercase">
                Infinity Network · #{activeChannelName}
              </span>
            </div>
            <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Community
            </h1>
            <p className="max-w-xl text-sm text-[#A1A1AA] sm:text-base">
              Connect. Share. Build together.
            </p>
          </div>

          {/* Live DB statistics */}
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-[#27272A] bg-[#27272A] sm:grid-cols-4 lg:w-[500px]">
            <div className="bg-[#0A0A0A]/95 px-4 py-3">
              <dt className="font-mono text-[10px] tracking-[0.12em] text-[#71717A] uppercase">
                Members
              </dt>
              <dd className="mt-1 text-xl font-semibold text-white tabular-nums">
                {totalMembers}
              </dd>
            </div>
            <div className="bg-[#0A0A0A]/95 px-4 py-3">
              <dt className="font-mono text-[10px] tracking-[0.12em] text-[#71717A] uppercase">
                Online
              </dt>
              <dd className="mt-1 text-xl font-semibold text-white tabular-nums">
                {onlineMembers}
              </dd>
            </div>
            <div className="bg-[#0A0A0A]/95 px-4 py-3">
              <dt className="font-mono text-[10px] tracking-[0.12em] text-[#71717A] uppercase">
                Projects
              </dt>
              <dd className="mt-1 text-xl font-semibold text-white tabular-nums">
                {activeProjects}
              </dd>
            </div>
            <div className="bg-[#0A0A0A]/95 px-4 py-3">
              <dt className="font-mono text-[10px] tracking-[0.12em] text-[#71717A] uppercase">
                Discussions
              </dt>
              <dd className="mt-1 text-xl font-semibold text-white tabular-nums">
                {totalDiscussions}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
