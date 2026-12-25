"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { PublicHeader } from "@/components/public-header";
import { InfinityBackground } from "@/components/infinity-background";
import { isSafeRedirectPath } from "@/lib/http";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to sign in.");
        return;
      }
      router.push(isSafeRedirectPath(nextPath, "/dashboard"));
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative z-10 mx-auto w-full max-w-md rounded-sm border border-[#27272A] bg-[#0A0A0A]/95 p-6 sm:p-8">
      <div className="space-y-1.5 border-b border-[#27272A] pb-5">
        <span className="font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
          Member access
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Sign in
        </h1>
        <p className="text-xs text-[#A1A1AA]">
          Access your projects, community discussions, chats, and tasks.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-sm border border-[#52525B] bg-[#111111] px-3 py-2 text-xs text-white"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="login-identifier"
            className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase"
          >
            Email or username
          </label>
          <input
            id="login-identifier"
            type="text"
            required
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="you@example.com or handle"
            className="h-10 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 text-sm text-white placeholder-[#71717A] focus:border-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="h-10 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 text-sm text-white placeholder-[#71717A] focus:border-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 w-full items-center justify-center rounded-sm border border-white bg-white px-4 text-xs font-medium tracking-wide text-black transition-colors hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[#A1A1AA]">
        New to Infinity?{" "}
        <Link href="/register" className="font-medium text-white underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#050505] text-white">
      <PublicHeader />
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-16">
        <InfinityBackground variant="subtle" />
        <Suspense fallback={<div className="text-xs text-[#71717A]">Loading...</div>}>
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
