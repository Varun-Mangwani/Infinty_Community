"use client";

import Link from "next/link";
import { useState } from "react";

export interface TaskRow {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  githubIssueUrl: string | null;
  assignee: { id: string; name: string; username: string } | null;
  project: { id: string; slug: string; name: string };
}

const STATUSES = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "in_progress", label: "In Progress" },
  { value: "in_review", label: "In Review" },
  { value: "completed", label: "Completed" },
];

export function TasksManager({
  initialTasks,
  currentUserId,
}: {
  initialTasks: TaskRow[];
  currentUserId: string;
}) {
  const [tasks, setTasks] = useState(initialTasks);
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);

  const visible =
    statusFilter === "all"
      ? tasks
      : tasks.filter((t) => t.status === statusFilter);

  async function updateStatus(taskId: string, status: string) {
    setError(null);
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Unable to update task.");
      return;
    }
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status } : t)),
    );
  }

  async function claimTask(taskId: string) {
    setError(null);
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "claim" }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Unable to claim task.");
      return;
    }
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              assignee: { id: currentUserId, name: "You", username: "me" },
              status: t.status === "backlog" ? "todo" : t.status,
            }
          : t,
      ),
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {[{ value: "all", label: "All" }, ...STATUSES].map((s) => (
          <button
            key={s.value}
            type="button"
            onClick={() => setStatusFilter(s.value)}
            className={`h-8 rounded-sm border px-3 text-xs transition-colors ${
              statusFilter === s.value
                ? "border-white bg-white font-medium text-black"
                : "border-[#27272A] bg-[#0A0A0A] text-[#A1A1AA] hover:text-white"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-sm border border-[#52525B] bg-[#111111] px-4 py-2 text-xs text-white">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]">
        {visible.length === 0 ? (
          <p className="p-8 text-center text-xs text-[#71717A]">
            No tasks match this filter across your projects.
          </p>
        ) : (
          <div className="divide-y divide-[#27272A]">
            {visible.map((task) => (
              <div
                key={task.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-white">
                      {task.title}
                    </span>
                    <span className="rounded-sm border border-[#27272A] bg-[#050505] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA] uppercase">
                      {task.priority}
                    </span>
                  </div>
                  <p className="text-xs text-[#A1A1AA]">{task.description}</p>
                  <p className="font-mono text-[11px] text-[#71717A]">
                    <Link
                      href={`/projects/${task.project.slug}`}
                      className="text-[#D4D4D8] hover:underline"
                    >
                      {task.project.name}
                    </Link>{" "}
                    · {task.assignee ? `Assigned: ${task.assignee.name}` : "Unassigned"}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!task.assignee && (
                    <button
                      type="button"
                      onClick={() => void claimTask(task.id)}
                      className="h-8 rounded-sm border border-white bg-white px-3 text-xs font-medium text-black"
                    >
                      Claim
                    </button>
                  )}
                  <select
                    aria-label={`Status for ${task.title}`}
                    value={task.status}
                    onChange={(e) => void updateStatus(task.id, e.target.value)}
                    className="h-8 rounded-sm border border-[#27272A] bg-[#050505] px-2 text-xs text-white focus:border-white focus:outline-none"
                  >
                    {STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
