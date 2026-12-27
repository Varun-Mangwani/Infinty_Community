import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#050505]">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-base leading-none text-white"
              >
                ∞
              </span>
              <span className="font-mono text-xs font-medium tracking-[0.26em] text-white uppercase">
                Infinity
              </span>
            </div>
            <p className="max-w-sm text-[13px] leading-relaxed text-[#666666]">
              Open-source developer ecosystem for discovering real software, collaborating with teams, and shipping transparent contributions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[13px]">
            <Link
              href="/projects"
              className="text-[#A1A1AA] transition-colors hover:text-white"
            >
              Explore Projects
            </Link>
            <Link
              href="/community"
              className="text-[#A1A1AA] transition-colors hover:text-white"
            >
              Community
            </Link>
            <Link
              href="/dashboard"
              className="text-[#A1A1AA] transition-colors hover:text-white"
            >
              Dashboard
            </Link>
            <Link
              href="/register"
              className="text-[#A1A1AA] transition-colors hover:text-white"
            >
              Create account
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.07] pt-6 text-[11px] text-[#666666] sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono tracking-[0.12em] uppercase">
            Build beyond limits · Open-source engineering
          </p>
          <p className="font-mono tracking-[0.12em] uppercase">
            0x00 · ∞ · {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}
