"use client";

import Link from "next/link";
import { useState } from "react";

export interface EnrollmentItem {
  id: string;
  status: string;
  message: string;
  reviewNote: string;
  createdAt: string;
  project: { id: string; slug: string; name: string };
  user: { id: string; name: string; username: string };
}

export function EnrollmentManager({
  myRequests: initialMy,
  incomingRequests: initialIncoming,
}: {
  myRequests: EnrollmentItem[];
  incomingRequests: EnrollmentItem[];
}) {
  const [myRequests, setMyRequests] = useState(initialMy);
  const [incoming, setIncoming] = useState(initialIncoming);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function act(id: string, action: "approve" | "reject" | "withdraw") {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/enrollments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update enrollment.");
        return;
      }
      if (action === "withdraw") {
        setMyRequests((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: "withdrawn" } : r)),
        );
      } else {
        setIncoming((prev) =>
          prev.map((r) =>
            r.id === id
              ? { ...r, status: action === "approve" ? "approved" : "rejected" }
              : r,
          ),
        );
      }
    } catch {
      setError("Network error.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      {error && (
        <div
          role="alert"
          className="rounded-sm border border-[#52525B] bg-[#111111] px-4 py-2.5 text-xs text-white"
        >
          {error}
        </div>
      )}

      {/* Owner review queue */}
      <section className="space-y-3">
        <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
          Incoming requests for my projects ({incoming.length})
        </h2>
        <div className="overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]">
          {incoming.length === 0 ? (
            <p className="p-6 text-xs text-[#71717A]">
              No incoming enrollment requests right now.
            </p>
          ) : (
            <div className="divide-y divide-[#27272A]">
              {incoming.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Link
                        href={`/profile/${req.user.username}`}
                        className="font-medium text-white hover:underline"
                      >
                        {req.user.name} (@{req.user.username})
                      </Link>
                      <span className="text-[#71717A]">→</span>
                      <Link
                        href={`/projects/${req.project.slug}`}
                        className="text-[#D4D4D8] hover:underline"
                      >
                        {req.project.name}
                      </Link>
                      <span className="rounded-sm border border-[#27272A] bg-[#050505] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA] uppercase">
                        {req.status}
                      </span>
                    </div>
                    {req.message && (
                      <p className="text-xs text-[#A1A1AA]">{req.message}</p>
                    )}
                  </div>

                  {req.status === "pending" && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === req.id}
                        onClick={() => void act(req.id, "approve")}
                        className="h-8 rounded-sm border border-white bg-white px-3 text-xs font-medium text-black hover:bg-transparent hover:text-white disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === req.id}
                        onClick={() => void act(req.id, "reject")}
                        className="h-8 rounded-sm border border-[#3F3F46] px-3 text-xs text-[#D4D4D8] hover:border-white hover:text-white disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* My submitted requests */}
      <section className="space-y-3">
        <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
          My enrollment requests ({myRequests.length})
        </h2>
        <div className="overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]">
          {myRequests.length === 0 ? (
            <p className="p-6 text-xs text-[#71717A]">
              You have not requested to join any projects yet.
            </p>
          ) : (
            <div className="divide-y divide-[#27272A]">
              {myRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Link
                        href={`/projects/${req.project.slug}`}
                        className="font-medium text-white hover:underline"
                      >
                        {req.project.name}
                      </Link>
                      <span className="rounded-sm border border-[#27272A] bg-[#050505] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA] uppercase">
                        {req.status}
                      </span>
                      <span className="font-mono text-[10px] text-[#71717A]">
                        GitHub: Fork + PR (no auto write access)
                      </span>
                    </div>
                    {req.reviewNote && (
                      <p className="text-[11px] text-[#71717A]">{req.reviewNote}</p>
                    )}
                  </div>

                  {req.status === "pending" && (
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() => void act(req.id, "withdraw")}
                      className="h-8 rounded-sm border border-[#3F3F46] px-3 text-xs text-[#A1A1AA] hover:border-white hover:text-white disabled:opacity-50"
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
