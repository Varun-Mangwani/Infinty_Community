"use client";

import { useEffect, useRef, useState } from "react";
import { Pencil, Send, Trash2, X } from "lucide-react";

export interface ChatMessage {
  id: string;
  body: string;
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    username: string;
    role: string;
  };
}

interface ChatRoomProps {
  conversationId: string;
  title: string;
  subtitle?: string;
  currentUserId: string | null;
  canModerate?: boolean;
  compact?: boolean;
}

const FALLING_TOKENS = [
  { text: "{ }", left: "6%", dur: "14s", delay: "0s" },
  { text: "01", left: "18%", dur: "18s", delay: "3s" },
  { text: "</>", left: "31%", dur: "16s", delay: "1.5s" },
  { text: "=>", left: "44%", dur: "20s", delay: "5s" },
  { text: "∞", left: "56%", dur: "15s", delay: "2s" },
  { text: "&&", left: "68%", dur: "19s", delay: "4s" },
  { text: "0x1", left: "80%", dur: "17s", delay: "0.8s" },
  { text: "[ ]", left: "91%", dur: "21s", delay: "6s" },
];

export function ChatRoom({
  conversationId,
  title,
  subtitle,
  currentUserId,
  canModerate = false,
  compact = false,
}: ChatRoomProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    async function fetchHistory() {
      try {
        const res = await fetch(`/api/conversations/${conversationId}/messages`, {
          cache: "no-store",
        });
        if (!active) return;
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error || "Unable to load messages.");
          setLoading(false);
          return;
        }
        const data = await res.json();
        setMessages(data.messages ?? []);
        setError(null);
      } catch {
        if (active) setError("Network error while loading messages.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchHistory();
    const timer = setInterval(() => {
      void fetchHistory();
    }, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [conversationId]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body || !currentUserId) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
        return;
      }
      setDraft("");
      setMessages((prev) => [...prev, data.message]);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSending(false);
    }
  }

  async function handleSaveEdit(messageId: string) {
    const body = editingText.trim();
    if (!body) return;
    const res = await fetch(`/api/messages/${messageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, body, isEdited: true } : m)),
      );
      setEditingId(null);
      setEditingText("");
    }
  }

  async function handleDelete(messageId: string) {
    const res = await fetch(`/api/messages/${messageId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, body: "[Message deleted]", isDeleted: true }
            : m,
        ),
      );
    }
  }

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A] ${
        compact ? "h-[460px]" : "h-[540px]"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#27272A] bg-[#080808] px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">{title}</p>
          {subtitle && (
            <p className="truncate text-[11px] text-[#71717A]">{subtitle}</p>
          )}
        </div>
        <span className="shrink-0 rounded-sm border border-[#27272A] bg-[#050505] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA] uppercase">
          Polling · 5s
        </span>
      </div>

      {/* Messages with subtle falling coding symbol blocks behind content */}
      <div className="relative flex-1 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
          {FALLING_TOKENS.map((tok) => (
            <span
              key={tok.text}
              className="animate-code-fall absolute top-0 rounded-sm border border-white/[0.08] bg-white/[0.02] px-1.5 py-0.5 font-mono text-[10px] text-white/[0.12]"
              style={{
                left: tok.left,
                animationDuration: tok.dur,
                animationDelay: tok.delay,
              }}
            >
              {tok.text}
            </span>
          ))}
        </div>

        <div className="relative z-10 h-full space-y-3 overflow-y-auto p-4">
        {loading ? (
          <p className="text-xs text-[#71717A]">Loading message history...</p>
        ) : error ? (
          <div
            role="alert"
            className="rounded-sm border border-[#52525B] bg-[#111111] p-3 text-xs text-white"
          >
            {error}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-xs font-medium text-white">No messages yet</p>
            <p className="mt-1 text-[11px] text-[#71717A]">
              Start the conversation below. Messages are saved to your workspace.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const canModify =
              !msg.isDeleted &&
              (msg.sender.id === currentUserId || canModerate);
            return (
              <div
                key={msg.id}
                className="group rounded-sm border border-transparent px-2 py-1.5 transition-colors hover:border-[#27272A] hover:bg-[#111111]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-medium text-white">
                      {msg.sender.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#71717A]">
                      @{msg.sender.username}
                    </span>
                    <span className="font-mono text-[10px] text-[#52525B] tabular-nums">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {msg.isEdited && !msg.isDeleted && (
                      <span className="font-mono text-[10px] text-[#71717A]">
                        (edited)
                      </span>
                    )}
                  </div>

                  {canModify && editingId !== msg.id && (
                    <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                      <button
                        type="button"
                        aria-label="Edit message"
                        onClick={() => {
                          setEditingId(msg.id);
                          setEditingText(msg.body);
                        }}
                        className="rounded-sm p-1 text-[#71717A] hover:bg-[#27272A] hover:text-white"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete message"
                        onClick={() => void handleDelete(msg.id)}
                        className="rounded-sm p-1 text-[#71717A] hover:bg-[#27272A] hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>

                {editingId === msg.id ? (
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="h-8 flex-1 rounded-sm border border-[#3F3F46] bg-[#050505] px-2.5 text-xs text-white focus:border-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSaveEdit(msg.id)}
                      className="h-8 rounded-sm bg-white px-3 text-xs font-medium text-black"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      aria-label="Cancel edit"
                      onClick={() => setEditingId(null)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#27272A] text-[#A1A1AA] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <p
                    className={`mt-1 whitespace-pre-wrap text-xs leading-relaxed ${
                      msg.isDeleted ? "italic text-[#52525B]" : "text-[#E4E4E7]"
                    }`}
                  >
                    {msg.body}
                  </p>
                )}
              </div>
            );
          })
        )}
        <div ref={endRef} />
        </div>
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 border-t border-[#27272A] bg-[#080808] p-3"
      >
        <input
          type="text"
          disabled={!currentUserId || sending}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            currentUserId
              ? "Write a message (use @username to mention)..."
              : "Sign in to send messages..."
          }
          className="h-9 flex-1 rounded-sm border border-[#27272A] bg-[#050505] px-3 text-xs text-white placeholder-[#71717A] focus:border-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!currentUserId || sending || !draft.trim()}
          className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-white bg-white px-3.5 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send className="h-3.5 w-3.5" />
          Send
        </button>
      </form>
    </div>
  );
}
