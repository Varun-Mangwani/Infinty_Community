"use client";

import { useState } from "react";
import { Sparkles, X } from "lucide-react";

export type AiMode = "project" | "post" | "task" | "profile";

interface AiAssistPanelProps<T> {
  mode: AiMode;
  context?: string;
  label?: string;
  placeholder: string;
  onApply: (data: T) => void;
  defaultOpen?: boolean;
}

/**
 * Restrained monochrome AI prompt drawer that calls /api/ai/generate (server-side Gemini).
 * Reviewable before saving: fills form fields directly so the user stays in control.
 * Intentionally NOT used in chat rooms or team/member sections.
 */
export function AiAssistPanel<T>({
  mode,
  context,
  label = "Draft with AI",
  placeholder,
  onApply,
  defaultOpen = false,
}: AiAssistPanelProps<T>) {
  const [open, setOpen] = useState(defaultOpen);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function handleGenerate() {
    setError(null);
    setStatus(null);

    if (prompt.trim().length < 10) {
      setError("Describe your idea in at least 10 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          prompt: prompt.trim(),
          context,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to generate draft.");
        return;
      }

      onApply(json.data as T);
      const remaining =
        typeof json.remainingThisMinute === "number"
          ? ` (${json.remainingThisMinute} left this min)`
          : "";
      setStatus(`Fields auto-filled from AI draft — review before saving.${remaining}`);
    } catch {
      setError("Network error while contacting AI service.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-[#3F3F46] bg-[#0A0A0A] px-3 text-xs font-medium text-white transition-colors hover:border-white hover:bg-[#111111]"
      >
        <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
        {label}
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-sm border border-[#3F3F46] bg-[#0A0A0A] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-white" />
          <span className="font-mono text-[10px] font-medium tracking-[0.14em] text-white uppercase">
            {label} · Gemini (server-side)
          </span>
        </div>
        <button
          type="button"
          aria-label="Close AI assistant"
          onClick={() => setOpen(false)}
          className="rounded-sm p-1 text-[#71717A] hover:bg-[#111111] hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <textarea
        rows={3}
        maxLength={2000}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder={placeholder}
        aria-label="AI prompt"
        className="w-full rounded-sm border border-[#27272A] bg-[#050505] p-3 text-xs leading-relaxed text-white placeholder-[#71717A] focus:border-white focus:outline-none"
      />

      {error && (
        <div
          role="alert"
          className="rounded-sm border border-[#52525B] bg-[#111111] px-3 py-2 text-xs text-white"
        >
          {error}
        </div>
      )}

      {status && (
        <p className="text-[11px] text-[#A1A1AA]">{status}</p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] text-[#71717A]">
          Rate limited · 10/min · {prompt.length}/2000 chars
        </span>
        <button
          type="button"
          disabled={loading}
          onClick={() => void handleGenerate()}
          className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-white bg-white px-3.5 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sparkles aria-hidden="true" className="h-3 w-3" />
          {loading ? "Generating..." : "Auto-fill fields"}
        </button>
      </div>
    </div>
  );
}
