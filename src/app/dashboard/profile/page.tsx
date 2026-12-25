import Link from "next/link";
import { requirePageUser } from "@/lib/require-page-user";
import { parseJsonArray } from "@/lib/validators";
import { ProfileEditor } from "@/components/profile-editor";

export const dynamic = "force-dynamic";

export default async function DashboardProfilePage() {
  const user = await requirePageUser("/dashboard/profile");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#27272A] pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Profile
          </h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Manage your public developer identity shown across projects and community threads.
          </p>
        </div>
        <Link
          href={`/profile/${user.username}`}
          className="text-xs text-[#A1A1AA] hover:text-white"
        >
          View public profile →
        </Link>
      </div>

      <ProfileEditor
        initial={{
          name: user.name,
          bio: user.bio,
          location: user.location,
          githubHandle: user.githubHandle,
          websiteUrl: user.websiteUrl,
          avatarUrl: user.avatarUrl,
          skills: parseJsonArray<string>(user.skillsJson),
        }}
      />
    </div>
  );
}
