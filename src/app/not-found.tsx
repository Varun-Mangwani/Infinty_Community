import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { InfinityBackground } from "@/components/infinity-background";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-white">
      <PublicHeader />
      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-5 py-28 text-center">
        <InfinityBackground variant="subtle" />
        <div className="relative z-10 flex max-w-md flex-col items-center">
          <span
            aria-hidden="true"
            className="font-mono text-xs tracking-[0.26em] text-[#666666] uppercase"
          >
            404 · Not found
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
            Page not found
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-[#A1A1AA]">
            The requested route or project doesn&apos;t exist or may have been moved.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/projects"
              className="inline-flex h-10 items-center rounded-full border border-white bg-white px-5 text-xs font-medium text-black transition-all duration-200 hover:bg-transparent hover:text-white"
            >
              Explore projects
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-full border border-white/15 bg-white/[0.03] px-5 text-xs text-white transition-colors hover:border-white/40"
            >
              Return home
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
