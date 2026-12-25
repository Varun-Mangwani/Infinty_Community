/**
 * Signature line-by-line animated Infinity (∞) blueprint background.
 * Stage 1: Crosshair axes plot outward from the origin.
 * Stage 2: Outer, mid, and primary ∞ loops draw sequentially line by line.
 * Stage 3: A subtle monochrome Linear beam traces endlessly along the drawn loop.
 * Strictly monochrome, pointer-events-none, and respects prefers-reduced-motion.
 */
export function InfinityBackground({
  variant = "hero",
}: {
  variant?: "hero" | "subtle";
}) {
  const isHero = variant === "hero";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Fine architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #27272a 1px, transparent 1px), linear-gradient(to bottom, #27272a 1px, transparent 1px)",
          backgroundSize: isHero ? "64px 64px" : "80px 80px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 42%, black 20%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 42%, black 20%, transparent 100%)",
        }}
      />

      {/* Repeated ASCII-inspired ∞ field */}
      {isHero && (
        <div
          className="animate-ascii-drift absolute inset-0 flex flex-col justify-between font-mono text-[11px] leading-[2.4] tracking-[0.9em] text-white/[0.04] whitespace-nowrap"
          style={{
            maskImage:
              "radial-gradient(ellipse 68% 68% at 62% 48%, black 15%, transparent 90%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 68% 68% at 62% 48%, black 15%, transparent 90%)",
          }}
        >
          {Array.from({ length: 14 }).map((_, row) => (
            <div key={row} className={row % 2 === 0 ? "-ml-6" : "ml-6"}>
              {"∞ · ∞ · ─┼─ · ∞ · ∞ · ─┼─ · ∞ · ∞ · ─┼─ · ∞ · ∞ · ─┼─ · ∞"}
            </div>
          ))}
        </div>
      )}

      {/* Large line-by-line rendered vector lemniscate (∞) */}
      <svg
        viewBox="0 0 1200 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        className={`absolute top-1/2 -translate-y-1/2 ${
          isHero
            ? "left-1/2 h-[420px] w-[1320px] -translate-x-1/2 opacity-100 md:left-[58%] md:h-[520px] md:w-[1440px]"
            : "left-1/2 h-[320px] w-[1100px] -translate-x-1/2 opacity-40"
        }`}
      >
        {/* Stage 1: Coordinate crosshair axes drawn line-by-line */}
        <line
          x1="600"
          y1="60"
          x2="600"
          y2="420"
          pathLength={1000}
          stroke="#27272A"
          strokeWidth="1"
          className="animate-draw-axis"
        />
        <line
          x1="180"
          y1="240"
          x2="1020"
          y2="240"
          pathLength={1000}
          stroke="#27272A"
          strokeWidth="1"
          className="animate-draw-axis"
        />

        {/* Stage 2a: Outer structural echo loop draws line-by-line */}
        <path
          d="M600,240 C705,80 960,80 960,240 C960,400 705,400 600,240 C495,80 240,80 240,240 C240,400 495,400 600,240 Z"
          pathLength={1000}
          stroke="#27272A"
          strokeWidth="1"
          strokeLinecap="round"
          className="animate-draw-outer"
        />

        {/* Stage 2b: Middle precision loop draws line-by-line */}
        <path
          d="M600,240 C690,115 905,115 905,240 C905,365 690,365 600,240 C510,115 295,115 295,240 C295,365 510,365 600,240 Z"
          pathLength={1000}
          stroke="#3F3F46"
          strokeWidth="0.95"
          strokeLinecap="round"
          className="animate-draw-mid"
        />

        {/* Stage 2c: Primary crisp white Infinity path draws line-by-line */}
        <path
          d="M600,240 C678,132 868,132 868,240 C868,348 678,348 600,240 C522,132 332,132 332,240 C332,348 522,348 600,240 Z"
          pathLength={1000}
          stroke="url(#infinityBaseLine)"
          strokeWidth="1.2"
          strokeLinecap="round"
          className="animate-draw-primary"
        />

        {/* Stage 3: Endless Linear highlight beam tracing after line render completes */}
        <path
          d="M600,240 C678,132 868,132 868,240 C868,348 678,348 600,240 C522,132 332,132 332,240 C332,348 522,348 600,240 Z"
          stroke="url(#infinityStroke)"
          strokeWidth="1.5"
          strokeDasharray="190 1010"
          strokeLinecap="round"
          className="animate-infinity-trace-delayed"
        />

        {/* Origin lock node */}
        <circle
          cx="600"
          cy="240"
          r="3.2"
          fill="#FFFFFF"
          className="animate-origin-lock"
        />

        <defs>
          <linearGradient
            id="infinityBaseLine"
            x1="240"
            y1="120"
            x2="960"
            y2="360"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#A1A1AA" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient
            id="infinityStroke"
            x1="240"
            y1="120"
            x2="960"
            y2="360"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#A1A1AA" stopOpacity="0.08" />
          </linearGradient>
        </defs>
      </svg>

      {/* Edge vignette so foreground typography stays razor sharp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(5,5,5,0.65) 0%, rgba(5,5,5,0.12) 45%, rgba(5,5,5,0.92) 100%)",
        }}
      />
    </div>
  );
}
