"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { InfinityMark } from "@/components/infinity-mark";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const NAV_LINKS = [
  { href: "/projects", label: "Explore Projects" },
  { href: "/community", label: "Community" },
  { href: "/dashboard", label: "Dashboard" },
];

interface NavUser {
  name: string;
  username: string;
}

export function PublicHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<NavUser | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (active && data?.user) {
          setUser({ name: data.user.name, username: data.user.username });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="glass-nav sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        {/* Left: Brand mark */}
        <div className="flex items-center">
          <InfinityMark href="/" compact uppercase />
        </div>

        {/* Center: Primary navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`group relative py-1 text-[13px] font-medium tracking-[-0.01em] transition-colors duration-200 ${
                  active ? "text-white" : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[21px] h-px bg-white transition-all duration-300 ease-out ${
                    active
                      ? "scale-x-100 opacity-100"
                      : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-40"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right: Identity / CTA */}
        <div className="hidden items-center gap-4 md:flex">
          {user ? (
            <>
              <Link
                href={`/profile/${user.username}`}
                className="font-mono text-[11px] tracking-wide text-[#A1A1AA] transition-colors hover:text-white"
              >
                @{user.username}
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-8 items-center rounded-full border border-white bg-white px-4 text-xs font-medium text-black transition-all duration-200 hover:bg-transparent hover:text-white"
              >
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-[13px] font-medium text-[#A1A1AA] transition-colors hover:text-white"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-8 items-center rounded-full border border-white bg-white px-4 text-xs font-medium text-black transition-all duration-200 hover:bg-transparent hover:text-white"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2.5 md:hidden">
          {user ? (
            <Link
              href="/dashboard"
              className="inline-flex h-8 items-center rounded-full border border-white bg-white px-3 text-[11px] font-medium whitespace-nowrap text-black"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-8 items-center rounded-full border border-white/15 bg-white/[0.04] px-3 text-[11px] font-medium whitespace-nowrap text-white transition-colors hover:border-white/40"
            >
              Sign in
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-white transition-colors hover:border-white/30"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div
          id="public-mobile-menu"
          className="glass-overlay border-t border-white/10 px-5 py-5 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-md px-3 py-2.5 text-sm transition-colors ${
                    active
                      ? "bg-white/[0.08] font-medium text-white"
                      : "text-[#A1A1AA] hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-4 flex items-center gap-2.5 border-t border-white/10 pt-4">
              {user ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-10 flex-1 items-center justify-center rounded-full border border-white bg-white text-xs font-medium text-black"
                >
                  Dashboard (@{user.username})
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-10 flex-1 items-center justify-center rounded-full border border-white/15 text-xs text-white"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-10 flex-1 items-center justify-center rounded-full border border-white bg-white text-xs font-medium text-black"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
