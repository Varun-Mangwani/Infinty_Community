import { db } from "@/lib/db";
import { extractMentions } from "@/lib/validators";

export interface NotificationPayload {
  userId: string;
  type:
    | "enrollment_request"
    | "enrollment_decision"
    | "mention"
    | "direct_message"
    | "task_assigned"
    | "task_status"
    | "announcement"
    | "project_chat";
  title: string;
  body: string;
  link?: string;
}

export async function createNotification(
  payload: NotificationPayload,
): Promise<void> {
  await db.notification.create({
    data: {
      userId: payload.userId,
      type: payload.type,
      title: payload.title,
      body: payload.body.slice(0, 240),
      link: payload.link ?? "/dashboard/notifications",
    },
  });
}

export async function notifyMentions(options: {
  text: string;
  actorId: string;
  actorName: string;
  contextTitle: string;
  link: string;
}): Promise<void> {
  const usernames = extractMentions(options.text);
  if (usernames.length === 0) return;

  const mentionedUsers = await db.user.findMany({
    where: {
      username: { in: usernames },
      id: { not: options.actorId },
    },
    select: { id: true },
  });

  if (mentionedUsers.length === 0) return;

  await db.notification.createMany({
    data: mentionedUsers.map((u) => ({
      userId: u.id,
      type: "mention",
      title: `${options.actorName} mentioned you`,
      body: options.contextTitle.slice(0, 220),
      link: options.link,
    })),
  });
}

export async function logActivity(options: {
  projectId?: string | null;
  actorId?: string | null;
  type: string;
  summary: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  await db.activityEvent.create({
    data: {
      projectId: options.projectId ?? null,
      actorId: options.actorId ?? null,
      type: options.type,
      summary: options.summary,
      metadata: JSON.stringify(options.metadata ?? {}),
    },
  });
}
