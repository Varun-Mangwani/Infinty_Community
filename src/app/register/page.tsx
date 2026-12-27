"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PublicHeader } from "@/components/public-header";
import { InfinityBackground } from "@/components/infinity-background";
import { ArrowRight } from "lucide-react";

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
    <div className="flex min-h-screen flex-col bg-transparent text-white">
      <PublicHeader />
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-16">
        <InfinityBackground variant="subtle" />

        <div className="glass-panel animate-rise-in relative z-10 mx-auto w-full max-w-md rounded-xl p-7 sm:p-10">
          <div className="space-y-2 border-b border-white/[0.08] pb-6">
            <span className="font-mono text-[10px] tracking-[0.22em] text-[#666666] uppercase">
              Create account
            </span>
            <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white">
              Join Infinity
            </h1>
            <p className="text-[13px] leading-relaxed text-[#A1A1AA]">
              Publish projects, join teams, and collaborate across open-source developer communities.
            </p>
          </div>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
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
                htmlFor="reg-name"
                className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#A1A1AA] uppercase"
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
                className="h-11 w-full rounded-md border border-white/12 bg-[#050505]/80 px-3.5 text-sm text-white placeholder-[#666666] transition-colors focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-username"
                className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#A1A1AA] uppercase"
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
                className="h-11 w-full rounded-md border border-white/12 bg-[#050505]/80 px-3.5 font-mono text-sm text-white placeholder-[#666666] transition-colors focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#A1A1AA] uppercase"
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
                className="h-11 w-full rounded-md border border-white/12 bg-[#050505]/80 px-3.5 text-sm text-white placeholder-[#666666] transition-colors focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#A1A1AA] uppercase"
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
                className="h-11 w-full rounded-md border border-white/12 bg-[#050505]/80 px-3.5 text-sm text-white placeholder-[#666666] transition-colors focus:border-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white bg-white px-5 text-[13px] font-medium text-black transition-all duration-200 hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create account"}
              {!loading && (
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              )}
            </button>
          </form>

          <p className="mt-7 text-center text-[13px] text-[#A1A1AA]">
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
