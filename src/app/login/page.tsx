"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { PublicHeader } from "@/components/public-header";
import { InfinityBackground } from "@/components/infinity-background";
import { isSafeRedirectPath } from "@/lib/http";
import { ArrowRight } from "lucide-react";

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
    <div className="glass-panel animate-rise-in relative z-10 mx-auto w-full max-w-md rounded-xl p-7 sm:p-10">
      <div className="space-y-2 border-b border-white/[0.08] pb-6">
        <span className="font-mono text-[10px] tracking-[0.22em] text-[#666666] uppercase">
          Member access
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white">
          Sign in
        </h1>
        <p className="text-[13px] leading-relaxed text-[#A1A1AA]">
          Access your projects, community discussions, chats, and tasks.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-7 space-y-5">
        {error && (
          <div
            role="alert"
            className="rounded-md border border-white/25 bg-white/[0.06] px-3.5 py-2.5 text-xs text-white"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="login-identifier"
            className="mb-2 block font-mono text-[10px] tracking-[0.16em] text-[#A1A1AA] uppercase"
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
            className="h-11 w-full rounded-md border border-white/12 bg-[#050505]/80 px-3.5 text-sm text-white placeholder-[#666666] transition-colors focus:border-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-2 block font-mono text-[10px] tracking-[0.16em] text-[#A1A1AA] uppercase"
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
            className="h-11 w-full rounded-md border border-white/12 bg-[#050505]/80 px-3.5 text-sm text-white placeholder-[#666666] transition-colors focus:border-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white bg-white px-5 text-[13px] font-medium text-black transition-all duration-200 hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
          {!loading && (
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          )}
        </button>
      </form>

      <p className="mt-7 text-center text-[13px] text-[#A1A1AA]">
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
    <div className="flex min-h-screen flex-col bg-transparent text-white">
      <PublicHeader />
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-20">
        <InfinityBackground variant="subtle" />
        <Suspense fallback={<div className="text-xs text-[#666666]">Loading...</div>}>
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
