import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/require-page-user";
import { NotificationsList } from "@/components/notifications-list";

export const dynamic = "force-dynamic";

export default async function DashboardNotificationsPage() {
  const user = await requirePageUser("/dashboard/notifications");

  const notifications = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 80,
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[#27272A] pb-5">
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Notifications
        </h1>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Persistent updates for enrollments, mentions, messages, tasks, and announcements.
        </p>
      </div>

      <NotificationsList
        initialItems={notifications.map((n) => ({
          ...n,
          readAt: n.readAt ? n.readAt.toISOString() : null,
          createdAt: n.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
