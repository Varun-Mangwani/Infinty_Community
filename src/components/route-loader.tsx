import React from "react";

export type RouteLoaderVariant =
  | "default"
  | "community"
  | "dashboard"
  | "projects"
  | "detail"
  | "profile";

interface RouteLoaderProps {
  label: string;
  variant?: RouteLoaderVariant;
}

/**
 * Optical Infinity path — normalized with pathLength="100" so the
 * multi-layer tapered light comet glides seamlessly with zero seam.
 */
const INFINITY_PATH =
  "M50,24 C59,8 84,8 84,24 C84,40 59,40 50,24 C41,8 16,8 16,24 C16,40 41,40 50,24 Z";

function OpticalInfinity() {
  return (
    <div aria-hidden="true" className="relative flex items-center justify-center">
      {/* Ultra-fine architectural crossing hairlines */}
      <span className="pointer-events-none absolute h-px w-44 bg-gradient-to-r from-transparent via-[#27272A]/80 to-transparent" />
      <span className="pointer-events-none absolute h-20 w-px bg-gradient-to-b from-transparent via-[#27272A]/80 to-transparent" />

      <svg
        viewBox="0 0 100 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-14 w-28 overflow-visible sm:h-16 sm:w-32"
      >
        <defs>
          <filter
            id="infinity-soft-glow"
            x="-20%"
            y="-40%"
            width="140%"
            height="180%"
          >
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Quiet ghost wire */}
        <path
          d={INFINITY_PATH}
          pathLength={100}
          stroke="#1F1F23"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Subtle wide atmospheric tail (0 → 24) */}
        <path
          d={INFINITY_PATH}
          pathLength={100}
          stroke="#FFFFFF"
          strokeOpacity="0.14"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="24 76"
          className="animate-infinity-comet"
          filter="url(#infinity-soft-glow)"
        />

        {/* Mid tapered body (leading edge locked to tail) */}
        <path
          d={INFINITY_PATH}
          pathLength={100}
          stroke="#D4D4D8"
          strokeOpacity="0.52"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="16 84"
          style={{ animationDelay: "-0.168s" }}
          className="animate-infinity-comet"
        />

        {/* Crisp photonic head (leading edge locked to tail) */}
        <path
          d={INFINITY_PATH}
          pathLength={100}
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="6 94"
          style={{ animationDelay: "-0.378s" }}
          className="animate-infinity-comet"
        />

        {/* Counter-phase whisper pulse on the opposite loop */}
        <path
          d={INFINITY_PATH}
          pathLength={100}
          stroke="#FFFFFF"
          strokeOpacity="0.32"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeDasharray="2 98"
          style={{ animationDelay: "-1.05s" }}
          className="animate-infinity-comet"
        />

        {/* Precision crossing node */}
        <circle cx="50" cy="24" r="1.1" fill="#3F3F46" />
      </svg>
    </div>
  );
}

/**
 * Minimal architectural grid hairlines behind the centered mark so each
 * destination feels subtly anchored without chunky pulsing grey rectangles.
 */
function BlueprintFrame({ variant }: { variant: RouteLoaderVariant }) {
  if (variant === "community") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mx-auto hidden max-w-[1440px] px-8 lg:grid lg:grid-cols-[240px_1fr_280px]"
      >
        <div className="border-r border-[#141416]" />
        <div className="border-r border-[#141416]" />
        <div />
      </div>
    );
  }

  if (variant === "dashboard") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col"
      >
        <div className="h-16 border-b border-[#141416]" />
        <div className="mx-auto grid w-full max-w-[1280px] flex-1 grid-cols-1 px-8 lg:grid-cols-3">
          <div className="border-r border-[#141416]/70 lg:col-span-2" />
          <div />
        </div>
      </div>
    );
  }

  if (variant === "projects") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mx-auto hidden max-w-[1440px] px-8 lg:grid lg:grid-cols-3"
      >
        <div className="border-r border-[#141416]/70" />
        <div className="border-r border-[#141416]/70" />
        <div />
      </div>
    );
  }

  return null;
}

export function RouteLoader({ label, variant = "default" }: RouteLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="relative flex min-h-[calc(100vh-4rem)] w-full items-center justify-center overflow-hidden bg-[#050505] text-white"
    >
      {/* Top-edge precision progress beam for instant navigation feedback */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[1.5px] overflow-hidden bg-transparent"
      >
        <div className="animate-top-beam h-full w-full bg-gradient-to-r from-transparent via-white to-transparent" />
      </div>

      {/* Subtle architectural hairline frame */}
      <BlueprintFrame variant={variant} />

      {/* Centered, frameless signature Infinity optical mark */}
      <div className="animate-loader-fade-in relative z-10 flex flex-col items-center gap-5 px-6 text-center">
        <OpticalInfinity />
        <p className="animate-text-shimmer text-[13px] font-normal tracking-[-0.01em] select-none">
          {label}
        </p>
      </div>
    </div>
  );
}
