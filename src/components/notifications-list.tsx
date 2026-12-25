"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCheck } from "lucide-react";

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string;
  readAt: string | null;
  createdAt: string;
}

export function NotificationsList({
  initialItems,
}: {
  initialItems: NotificationItem[];
}) {
  const [items, setItems] = useState(initialItems);
  const unreadCount = items.filter((i) => !i.readAt).length;

  async function markAllRead() {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    if (res.ok) {
      const now = new Date().toISOString();
      setItems((prev) => prev.map((i) => ({ ...i, readAt: i.readAt ?? now })));
    }
  }

  async function markOneRead(id: string) {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      const now = new Date().toISOString();
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, readAt: now } : i)),
      );
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-[#A1A1AA] tabular-nums">
          {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
        </p>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => void markAllRead()}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-[#3F3F46] bg-[#0A0A0A] px-3 text-xs text-white hover:border-white"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all as read
          </button>
        )}
      </div>

      <div className="divide-y divide-[#27272A] overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]">
        {items.length === 0 ? (
          <p className="p-8 text-center text-xs text-[#71717A]">
            No notifications yet.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between ${
                item.readAt ? "opacity-70" : "bg-[#0F0F10]"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!item.readAt && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-white"
                    />
                  )}
                  <Link
                    href={item.link}
                    className="text-sm font-medium text-white hover:underline"
                  >
                    {item.title}
                  </Link>
                </div>
                <p className="text-xs text-[#A1A1AA]">{item.body}</p>
                <p className="font-mono text-[10px] text-[#71717A]">
                  {item.type.replace("_", " ")} ·{" "}
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
              {!item.readAt && (
                <button
                  type="button"
                  onClick={() => void markOneRead(item.id)}
                  className="h-7 shrink-0 rounded-sm border border-[#27272A] px-2.5 text-[11px] text-[#A1A1AA] hover:border-white hover:text-white"
                >
                  Mark read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
