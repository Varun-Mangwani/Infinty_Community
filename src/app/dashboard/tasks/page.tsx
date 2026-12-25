import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/require-page-user";
import { TasksManager } from "@/components/tasks-manager";

export const dynamic = "force-dynamic";

export default async function DashboardTasksPage() {
  const user = await requirePageUser("/dashboard/tasks");

  const tasks = await db.projectTask.findMany({
    where: {
      OR: [
        { assigneeId: user.id },
        { project: { ownerId: user.id } },
        { project: { members: { some: { userId: user.id } } } },
      ],
    },
    include: {
      assignee: { select: { id: true, name: true, username: true } },
      project: { select: { id: true, slug: true, name: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[#27272A] pb-5">
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          My Tasks
        </h1>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          View, claim, and progress tasks across every project you belong to.
        </p>
      </div>

      <TasksManager initialTasks={tasks} currentUserId={user.id} />
    </div>
  );
}
