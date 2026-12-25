"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";

export function ReopenProjectButton({
  projectId,
  className = "",
}: {
  projectId: string;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleReopen() {
    setBusy(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lifecycleStatus: "running", status: "recruiting" }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void handleReopen()}
      className={`inline-flex h-8 items-center gap-1.5 rounded-sm border border-white bg-white px-3 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white disabled:opacity-50 ${className}`}
    >
      <RotateCcw className="h-3.5 w-3.5" />
      {busy ? "Reopening..." : "Reopen project"}
    </button>
  );
}
