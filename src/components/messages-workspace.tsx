"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ChatRoom } from "@/components/chat-room";

export interface ConversationSummary {
  id: string;
  type: string;
  label: string;
  subtitle: string;
}

export function MessagesWorkspace({
  initialConversations,
  currentUserId,
  canModerate,
}: {
  initialConversations: ConversationSummary[];
  currentUserId: string;
  canModerate: boolean;
}) {
  const [conversations, setConversations] = useState(initialConversations);
  const [activeId, setActiveId] = useState<string | null>(
    initialConversations[0]?.id ?? null,
  );
  const [newRecipient, setNewRecipient] = useState("");
  const [error, setError] = useState<string | null>(null);

  const active = conversations.find((c) => c.id === activeId) ?? null;

  async function startDirectMessage(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const username = newRecipient.trim().replace(/^@/, "");
    if (!username) return;
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientUsername: username }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to start conversation.");
      return;
    }

    const exists = conversations.find((c) => c.id === data.conversation.id);
    if (!exists) {
      setConversations((prev) => [
        {
          id: data.conversation.id,
          type: "direct",
          label: `@${username}`,
          subtitle: "Direct message",
        },
        ...prev,
      ]);
    }
    setActiveId(data.conversation.id);
    setNewRecipient("");
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <aside className="space-y-4 lg:col-span-4">
        <form
          onSubmit={startDirectMessage}
          className="space-y-2 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-3"
        >
          <p className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
            Start direct message
          </p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newRecipient}
              onChange={(e) => setNewRecipient(e.target.value)}
              placeholder="@username (e.g. ananyaverma)"
              className="h-8 flex-1 rounded-sm border border-[#27272A] bg-[#050505] px-2.5 text-xs text-white placeholder-[#71717A] focus:border-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Start conversation"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white bg-white text-black"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          {error && <p className="text-[11px] text-white">{error}</p>}
        </form>

        <div className="divide-y divide-[#27272A] overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]">
          {conversations.length === 0 ? (
            <p className="p-4 text-xs text-[#71717A]">
              No conversations yet. Start a direct message above.
            </p>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => setActiveId(conv.id)}
                className={`flex w-full flex-col items-start gap-0.5 px-3.5 py-3 text-left transition-colors ${
                  activeId === conv.id
                    ? "bg-[#111111] text-white shadow-[inset_2px_0_0_0_#ffffff]"
                    : "text-[#A1A1AA] hover:bg-[#111111] hover:text-white"
                }`}
              >
                <span className="truncate text-xs font-medium text-white">
                  {conv.label}
                </span>
                <span className="truncate font-mono text-[10px] text-[#71717A] uppercase">
                  {conv.subtitle}
                </span>
              </button>
            ))
          )}
        </div>
      </aside>

      <div className="lg:col-span-8">
        {active ? (
          <ChatRoom
            conversationId={active.id}
            title={active.label}
            subtitle={active.subtitle}
            currentUserId={currentUserId}
            canModerate={canModerate}
          />
        ) : (
          <div className="flex h-[460px] items-center justify-center rounded-sm border border-dashed border-[#3F3F46] bg-[#0A0A0A] text-xs text-[#71717A]">
            Select or start a conversation to view message history.
          </div>
        )}
      </div>
    </div>
  );
}
