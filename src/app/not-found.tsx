import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#050505] text-white">
      <PublicHeader />
      <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <span aria-hidden="true" className="text-3xl font-light text-[#71717A]">
          ∞
        </span>
        <h1 className="mt-4 text-xl font-semibold tracking-tight text-white">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          The requested route or fixture project does not exist in this slice.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/projects"
            className="inline-flex h-9 items-center rounded-md bg-white px-4 text-xs font-medium text-black hover:bg-zinc-200"
          >
            Explore projects
          </Link>
          <Link
            href="/"
            className="inline-flex h-9 items-center rounded-md border border-[#27272A] bg-[#0B0B0B] px-4 text-xs text-[#A1A1AA] hover:border-[#3F3F46] hover:text-white"
          >
            Return home
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
