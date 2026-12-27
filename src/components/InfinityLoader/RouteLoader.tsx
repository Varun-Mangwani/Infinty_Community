"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import InfinityLoader from "./InfinityLoader";

const MIN_MS = 500; // long enough to be seen, short enough not to annoy

// Shows the loader between pages when a visitor clicks an internal link
export default function RouteLoader() {
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  const startedAt = useRef(0);

  const start = () => {
    startedAt.current = Date.now();
    setBusy(true);
  };

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const a = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) {
        return;
      }
      start();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", start);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", start);
    };
  }, []);

  useEffect(() => {
    const t = window.setTimeout(
      () => setBusy(false),
      Math.max(0, MIN_MS - (Date.now() - startedAt.current)),
    );
    return () => window.clearTimeout(t);
  }, [pathname]);

  // Never leave the visitor stuck if a navigation is cancelled
  useEffect(() => {
    if (!busy) return;
    const t = window.setTimeout(() => setBusy(false), 8000);
    return () => window.clearTimeout(t);
  }, [busy]);

  return busy ? <InfinityLoader /> : null;
}
