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
    <header className="sticky top-0 z-40 border-b border-[#27272A] bg-[#050505]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <InfinityMark href="/" compact uppercase />
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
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
                  className={`relative rounded-sm px-3 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                    active ? "text-white" : "text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 -bottom-[15px] h-px bg-white"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <Link
                href={`/profile/${user.username}`}
                className="font-mono text-xs text-[#A1A1AA] transition-colors hover:text-white"
              >
                @{user.username}
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-8 items-center rounded-sm border border-white bg-white px-3.5 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white"
              >
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-8 items-center rounded-sm border border-[#27272A] bg-[#0A0A0A] px-3 text-xs text-[#D4D4D8] transition-colors hover:border-[#52525B] hover:text-white"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-8 items-center rounded-sm border border-white bg-white px-3.5 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {user ? (
            <Link
              href="/dashboard"
              className="inline-flex h-8 items-center rounded-sm border border-white bg-white px-2.5 text-[11px] font-medium text-black whitespace-nowrap"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-8 items-center rounded-sm border border-[#3F3F46] bg-[#0A0A0A] px-2.5 text-[11px] font-medium text-white whitespace-nowrap hover:border-white"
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
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#27272A] bg-[#0A0A0A] text-white transition-colors hover:border-[#52525B]"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="public-mobile-menu"
          className="border-t border-[#27272A] bg-[#050505] px-4 py-3 md:hidden"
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
                  className={`rounded-sm px-3 py-2 text-sm ${
                    active
                      ? "bg-[#111111] font-medium text-white"
                      : "text-[#A1A1AA] hover:bg-[#0A0A0A] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-2 flex items-center gap-2 border-t border-[#27272A] pt-3">
              {user ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-9 flex-1 items-center justify-center rounded-sm border border-white bg-white text-xs font-medium text-black"
                >
                  Dashboard (@{user.username})
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-9 flex-1 items-center justify-center rounded-sm border border-[#27272A] text-xs text-white"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-9 flex-1 items-center justify-center rounded-sm border border-white bg-white text-xs font-medium text-black"
                  >
                    Register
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
