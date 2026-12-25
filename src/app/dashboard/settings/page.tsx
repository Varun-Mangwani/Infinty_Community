import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/require-page-user";
import { canModerateCommunity } from "@/lib/permissions";
import { getGitHubIntegrationBoundaryStatus } from "@/lib/github";
import { getGeminiModelName, isGeminiConfigured } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export default async function DashboardSettingsPage() {
  const user = await requirePageUser("/dashboard/settings");
  const isMod = canModerateCommunity(user.role);
  const gh = getGitHubIntegrationBoundaryStatus();
  const geminiReady = isGeminiConfigured();
  const geminiModel = getGeminiModelName();

  const reports = isMod
    ? await db.report.findMany({
        include: {
          reporter: { select: { name: true, username: true } },
          post: { select: { title: true } },
          message: { select: { body: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 25,
      })
    : [];

  return (
    <div className="space-y-8">
      <div className="border-b border-[#27272A] pb-5">
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Settings
        </h1>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Account overview, platform status, and integration boundaries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="space-y-3 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-5">
          <h2 className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
            Account details
          </h2>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-[#27272A] pb-2">
              <dt className="text-[#71717A]">Username</dt>
              <dd className="font-mono text-white">@{user.username}</dd>
            </div>
            <div className="flex justify-between border-b border-[#27272A] pb-2">
              <dt className="text-[#71717A]">Email</dt>
              <dd className="text-white">{user.email}</dd>
            </div>
            <div className="flex justify-between border-b border-[#27272A] pb-2">
              <dt className="text-[#71717A]">Global role</dt>
              <dd className="font-mono text-white">{user.role}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#71717A]">Account status</dt>
              <dd className="text-[#A1A1AA]">Verified member</dd>
            </div>
          </dl>
        </section>

        <section className="space-y-3 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-5">
          <h2 className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
            System &amp; GitHub boundaries
          </h2>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-[#27272A] pb-2">
              <dt className="text-[#71717A]">Database</dt>
              <dd className="font-mono text-white">PostgreSQL (Supabase)</dd>
            </div>
            <div className="flex justify-between border-b border-[#27272A] pb-2">
              <dt className="text-[#71717A]">GitHub App</dt>
              <dd className="font-mono text-[#A1A1AA]">
                {gh.appInstalled ? "Installed" : "Not installed"}
              </dd>
            </div>
            <div className="flex justify-between border-b border-[#27272A] pb-2">
              <dt className="text-[#71717A]">GitHub OAuth</dt>
              <dd className="font-mono text-[#A1A1AA]">
                {gh.oauthConfigured ? "Configured" : "Not configured"}
              </dd>
            </div>
            <div className="flex justify-between border-b border-[#27272A] pb-2">
              <dt className="text-[#71717A]">Gemini AI drafting</dt>
              <dd className="font-mono text-[#A1A1AA]">
                {geminiReady ? `Ready (${geminiModel})` : "GEMINI_API_KEY not set"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#71717A]">Supabase</dt>
              <dd className="font-mono text-white">Connected</dd>
            </div>
          </dl>
        </section>
      </div>

      {isMod && (
        <section className="space-y-3">
          <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
            Moderation queue ({reports.length} reports)
          </h2>
          <div className="divide-y divide-[#27272A] overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]">
            {reports.length === 0 ? (
              <p className="p-6 text-xs text-[#71717A]">No community reports filed.</p>
            ) : (
              reports.map((r) => (
                <div key={r.id} className="space-y-1 p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-white">
                      {r.post?.title ?? r.message?.body?.slice(0, 60) ?? "Reported item"}
                    </span>
                    <span className="rounded-sm border border-[#27272A] bg-[#050505] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA] uppercase">
                      {r.status}
                    </span>
                  </div>
                  <p className="text-[#A1A1AA]">{r.reason}</p>
                  <p className="font-mono text-[10px] text-[#71717A]">
                    Reported by @{r.reporter.username} · {r.createdAt.toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}
