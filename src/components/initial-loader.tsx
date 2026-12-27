/*
From Uiverse.io by anand_4957 - https://uiverse.io/anand_4957/spotty-newt-52
MIT License, Copyright (c) anand_4957 (Anand Kotadiya), anand_4957 (Anand Kotadiya)
*/

"use client";

import { useEffect, useState } from "react";
import { SpottySpeederLoader } from "@/components/spotty-speeder-loader";

const STORAGE_KEY = "infinity_intro_seen_v3";

/**
 * Full-screen initial website loader using the shared SpottySpeederLoader.
 * Runs at most once per browser session, exits smoothly, and respects
 * prefers-reduced-motion.
 */
export function InitialLoader() {
  const [phase, setPhase] = useState<"hidden" | "visible" | "fading">("hidden");

  useEffect(() => {
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      if (window.sessionStorage.getItem(STORAGE_KEY) === "1") {
        return;
      }
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      return;
    }

    setPhase("visible");
    const fadeTimer = window.setTimeout(() => setPhase("fading"), 900);
    const hideTimer = window.setTimeout(() => setPhase("hidden"), 1220);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      className={`fixed inset-0 z-[100] transition-opacity duration-300 ease-out ${
        phase === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <SpottySpeederLoader label="Loading Infinity" className="h-screen w-screen" />
    </div>
  );
}
