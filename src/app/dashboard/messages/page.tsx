import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/require-page-user";
import {
  MessagesWorkspace,
  type ConversationSummary,
} from "@/components/messages-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardMessagesPage() {
  const user = await requirePageUser("/dashboard/messages");

  const rows = await db.conversation.findMany({
    where: {
      type: { in: ["direct", "project"] },
      OR: [
        { members: { some: { userId: user.id } } },
        { project: { ownerId: user.id } },
        { project: { members: { some: { userId: user.id } } } },
      ],
    },
    include: {
      project: { select: { name: true } },
      members: {
        include: { user: { select: { id: true, name: true, username: true } } },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const conversations: ConversationSummary[] = rows.map((row) => {
    if (row.type === "project") {
      return {
        id: row.id,
        type: "project",
        label: row.project ? `${row.project.name} Room` : row.title || "Project room",
        subtitle: "Project room",
      };
    }
    const other = row.members.find((m) => m.user.id !== user.id)?.user;
    return {
      id: row.id,
      type: "direct",
      label: other ? `${other.name} (@${other.username})` : row.title || "Direct message",
      subtitle: "Direct message",
    };
  });

  const canModerate =
    user.role === "MODERATOR" || user.role === "SUPER_ADMIN";

  return (
    <div className="space-y-6">
      <div className="border-b border-[#27272A] pb-5">
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Messages
        </h1>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Direct messages and private project rooms for approved members.
        </p>
      </div>

      <MessagesWorkspace
        initialConversations={conversations}
        currentUserId={user.id}
        canModerate={canModerate}
      />
    </div>
  );
}
