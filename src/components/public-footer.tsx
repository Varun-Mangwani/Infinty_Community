import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-[#27272A] bg-[#050505]">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-10 text-xs text-[#71717A] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 items-center justify-center rounded-sm border border-[#27272A] bg-[#0A0A0A] text-sm leading-none text-white"
          >
            ∞
          </span>
          <div className="space-y-0.5">
            <p className="font-mono text-[11px] tracking-[0.16em] text-white uppercase">
              Infinity Community
            </p>
            <p className="text-[11px] text-[#71717A]">
              Build beyond limits · Open-source collaboration platform
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link
            href="/projects"
            className="text-[#A1A1AA] transition-colors hover:text-white"
          >
            Explore Projects
          </Link>
          <Link
            href="/dashboard"
            className="text-[#A1A1AA] transition-colors hover:text-white"
          >
            Dashboard
          </Link>
          <span className="font-mono text-[10px] tracking-wider text-[#52525B] uppercase">
            GitHub App: Not connected
          </span>
        </div>
      </div>
    </footer>
  );
}
