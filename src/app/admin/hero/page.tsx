import Link from "next/link";
import { requirePageUser } from "@/lib/require-page-user";
import { canEditHeroSettings } from "@/lib/heroAdmin";
import { readSettings } from "@/lib/heroSettings";
import { PublicHeader } from "@/components/public-header";
import { HeroAdminClient } from "./HeroAdminClient";

export const dynamic = "force-dynamic";

export default async function HeroAdminPage() {
  const user = await requirePageUser("/admin/hero");
  const isAdmin = canEditHeroSettings(user);

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col bg-[#050505] text-white">
        <PublicHeader />
        <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#A1A1AA] uppercase">
            403 · Restricted
          </span>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
            Admin access required
          </h1>
          <p className="mt-2 max-w-sm text-sm text-[#A1A1AA]">
            Hero sculpture controls are restricted to Veer and Varun (or site administrators).
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex h-10 items-center rounded-full border border-white bg-white px-5 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white"
          >
            Return home
          </Link>
        </main>
      </div>
    );
  }

  const initial = await readSettings();
  return (
    <div className="min-h-screen bg-[#050505]">
      <PublicHeader />
      <HeroAdminClient initial={initial} />
    </div>
  );
}
