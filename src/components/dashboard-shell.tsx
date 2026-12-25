"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  CheckSquare,
  Compass,
  FolderGit2,
  GitPullRequest,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  User,
  X,
} from "lucide-react";
import { InfinityMark } from "@/components/infinity-mark";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WORKSPACE_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Explore", href: "/dashboard/explore", icon: Compass },
  { label: "My Projects", href: "/dashboard/projects", icon: FolderGit2 },
  { label: "Enrollments", href: "/dashboard/enrollments", icon: GitPullRequest },
  { label: "My Tasks", href: "/dashboard/tasks", icon: CheckSquare },
];

const SOCIAL_NAV: NavItem[] = [
  { label: "Community", href: "/dashboard/community", icon: MessageSquare },
  { label: "Messages", href: "/dashboard/messages", icon: Mail },
  { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
];

const ACCOUNT_NAV: NavItem[] = [
  { label: "Profile", href: "/dashboard/profile", icon: User },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getSectionLabel(pathname: string): string {
  const all = [...WORKSPACE_NAV, ...SOCIAL_NAV, ...ACCOUNT_NAV];
  const found = all.find((item) => isRouteActive(pathname, item.href));
  return found?.label ?? "Overview";
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    let active = true;
    fetch("/api/notifications", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && typeof data?.unreadCount === "number") {
          setUnreadCount(data.unreadCount);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const sectionLabel = getSectionLabel(pathname);

  const renderGroup = (
    title: string,
    items: NavItem[],
    mobile = false,
  ) => (
    <div className="space-y-0.5">
      {(!collapsed || mobile) && (
        <p className="px-2.5 pb-1.5 font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
          {title}
        </p>
      )}
      {items.map((item) => {
        const Icon = item.icon;
        const active = isRouteActive(pathname, item.href);
        const showBadge = item.href === "/dashboard/notifications" && unreadCount > 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            title={collapsed && !mobile ? item.label : undefined}
            onClick={() => mobile && setDrawerOpen(false)}
            className={`flex items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-xs font-medium transition-colors ${
              collapsed && !mobile ? "justify-center" : ""
            } ${
              active
                ? "bg-[#111111] text-white shadow-[inset_2px_0_0_0_#ffffff]"
                : "text-[#A1A1AA] hover:bg-[#0F0F0F] hover:text-white"
            }`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" />
              {(!collapsed || mobile) && (
                <span className="truncate">{item.label}</span>
              )}
            </span>
            {showBadge && (!collapsed || mobile) && (
              <span className="rounded-sm bg-white px-1.5 py-px font-mono text-[10px] font-semibold text-black tabular-nums">
                {unreadCount}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#050505] text-white">
      {/* Desktop persistent left sidebar */}
      <aside
        aria-label="Dashboard sidebar"
        className={`hidden shrink-0 flex-col border-r border-[#27272A] bg-[#080808] transition-[width] duration-150 lg:flex ${
          collapsed ? "w-16" : "w-60"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-[#27272A] px-3.5">
          <InfinityMark
            href="/dashboard"
            showWordmark={!collapsed}
            subtitle="Console"
            compact={collapsed}
            uppercase
          />
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#71717A] transition-colors hover:bg-[#111111] hover:text-white"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center border-b border-[#27272A] py-2">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#71717A] transition-colors hover:bg-[#111111] hover:text-white"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav
          aria-label="Dashboard navigation"
          className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4"
        >
          {renderGroup("Workspace", WORKSPACE_NAV)}
          <div className="border-t border-[#27272A] pt-4">
            {renderGroup("Collaborate", SOCIAL_NAV)}
          </div>
          <div className="border-t border-[#27272A] pt-4">
            {renderGroup("Account", ACCOUNT_NAV)}
          </div>
        </nav>

        <div className="space-y-2 border-t border-[#27272A] p-3">
          {!collapsed && (
            <Link
              href="/"
              className="flex h-8 items-center justify-center rounded-sm border border-[#27272A] bg-[#0A0A0A] text-xs text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-white"
            >
              Public site
            </Link>
          )}
          <button
            type="button"
            onClick={() => void handleLogout()}
            title="Sign out"
            className="flex h-8 w-full items-center justify-center gap-2 rounded-sm border border-[#27272A] bg-[#050505] text-xs text-[#A1A1AA] transition-colors hover:border-white hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile slide-over navigation drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile dashboard navigation"
        >
          <div
            className="fixed inset-0 bg-black/80"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-[#27272A] bg-[#080808]">
            <div className="flex h-14 items-center justify-between border-b border-[#27272A] px-4">
              <InfinityMark
                href="/dashboard"
                subtitle="Console"
                uppercase
                onClick={() => setDrawerOpen(false)}
              />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#27272A] text-white hover:border-[#52525B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav
              aria-label="Mobile dashboard links"
              className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
            >
              {renderGroup("Workspace", WORKSPACE_NAV, true)}
              <div className="border-t border-[#27272A] pt-4">
                {renderGroup("Collaborate", SOCIAL_NAV, true)}
              </div>
              <div className="border-t border-[#27272A] pt-4">
                {renderGroup("Account", ACCOUNT_NAV, true)}
              </div>
            </nav>

            <div className="space-y-2 border-t border-[#27272A] p-4">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 items-center justify-center rounded-sm border border-[#27272A] bg-[#0A0A0A] text-xs text-[#A1A1AA]"
              >
                Public site
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-sm border border-[#3F3F46] text-xs text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#27272A] bg-[#050505]/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[#27272A] bg-[#0A0A0A] text-white hover:border-[#52525B] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="lg:hidden">
              <InfinityMark href="/dashboard" showWordmark={false} compact />
            </div>
            <div className="flex min-w-0 items-center gap-2 text-xs">
              <span className="hidden font-mono text-[#71717A] uppercase sm:inline">
                Dashboard
              </span>
              <span className="hidden text-[#3F3F46] sm:inline">/</span>
              <span className="truncate font-medium text-white">
                {sectionLabel}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              href="/dashboard/projects/new"
              className="hidden h-8 items-center rounded-sm border border-white bg-white px-3 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white sm:inline-flex"
            >
              New project
            </Link>
            <Link
              href="/community"
              className="inline-flex h-8 items-center rounded-sm border border-[#27272A] bg-[#0A0A0A] px-3 text-xs text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-white"
            >
              Community
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
