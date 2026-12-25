"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PublicHeader } from "@/components/public-header";
import { InfinityBackground } from "@/components/infinity-background";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstDetail = data.details
          ? Object.values(data.details).flat()[0]
          : null;
        setError(String(firstDetail || data.error || "Unable to register."));
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#050505] text-white">
      <PublicHeader />
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-14">
        <InfinityBackground variant="subtle" />

        <div className="relative z-10 mx-auto w-full max-w-md rounded-sm border border-[#27272A] bg-[#0A0A0A]/95 p-6 sm:p-8">
          <div className="space-y-1.5 border-b border-[#27272A] pb-5">
            <span className="font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
              Create account
            </span>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Join Infinity
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Create your developer account to publish projects, join teams, and collaborate across communities.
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
                htmlFor="reg-name"
                className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase"
              >
                Full name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Patel"
                className="h-10 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 text-sm text-white placeholder-[#71717A] focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-username"
                className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase"
              >
                Username
              </label>
              <input
                id="reg-username"
                type="text"
                required
                minLength={3}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="jordan_dev"
                className="h-10 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 font-mono text-sm text-white placeholder-[#71717A] focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase"
              >
                Email address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-10 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 text-sm text-white placeholder-[#71717A] focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase"
              >
                Password (min 8 chars)
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="h-10 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 text-sm text-white placeholder-[#71717A] focus:border-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-10 w-full items-center justify-center rounded-sm border border-white bg-white px-4 text-xs font-medium tracking-wide text-black transition-colors hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#A1A1AA]">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-white underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
