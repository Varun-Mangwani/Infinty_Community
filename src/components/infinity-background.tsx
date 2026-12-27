/**
 * 3D Y-axis rotating geometric Infinity (∞) background.
 * Uses CSS 3D perspective + multi-slice Z-depth SVG ribbon planes that
 * rotate smoothly around the Y axis, creating a crisp monochrome sculptural
 * infinity loop with zero WebGL overhead.
 * Pointer-events-none, SSR-safe, and respects prefers-reduced-motion.
 */

const INFINITY_D =
  "M300,150 C355,64 495,64 495,150 C495,236 355,236 300,150 C245,64 105,64 105,150 C105,236 245,236 300,150 Z";

const SLICE_OFFSETS = [-18, -12, -6, 0, 6, 12, 18];

const PARTICLES = [
  { left: "18%", top: "28%", size: 2, delay: "0s", duration: "7.2s" },
  { left: "34%", top: "64%", size: 1.5, delay: "1.4s", duration: "8.4s" },
  { left: "52%", top: "22%", size: 2, delay: "2.1s", duration: "6.8s" },
  { left: "66%", top: "38%", size: 2.5, delay: "0.7s", duration: "7.9s" },
  { left: "78%", top: "58%", size: 1.5, delay: "2.8s", duration: "8.1s" },
  { left: "84%", top: "30%", size: 2, delay: "1.1s", duration: "7.5s" },
];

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
      {/* Fine technical coordinate grid */}
      <div
        className="absolute inset-0"
        style={{
          opacity: isHero ? 0.14 : 0.07,
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
          backgroundSize: isHero ? "72px 72px" : "88px 88px",
          maskImage:
            "radial-gradient(ellipse 78% 68% at 62% 48%, black 18%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 78% 68% at 62% 48%, black 18%, transparent 100%)",
        }}
      />

      {/* Restrained violet-white ambient bloom at the 3D axis */}
      <div
        className="animate-intersection-breathe absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full md:left-[68%]"
        style={{
          width: isHero ? "480px" : "300px",
          height: isHero ? "340px" : "220px",
          background:
            "radial-gradient(ellipse at center, rgba(196,181,253,0.10) 0%, rgba(255,255,255,0.04) 40%, transparent 72%)",
        }}
      />

      {/* Vertical Y-axis rotation guide line (hero) */}
      {isHero && (
        <div className="pointer-events-none absolute top-[12%] bottom-[12%] left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/[0.14] to-transparent md:left-[68%]" />
      )}

      {/* Drifting subtle particles (hero only) */}
      {isHero && (
        <div className="absolute inset-0">
          {PARTICLES.map((p, i) => (
            <span
              key={i}
              className="animate-particle-drift absolute rounded-full bg-white/60"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* 3D Y-axis rotating layered Infinity sculpture */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 ${
          isHero
            ? "left-1/2 h-[300px] w-[540px] -translate-x-1/2 opacity-95 sm:h-[340px] sm:w-[640px] md:left-[68%] lg:h-[390px] lg:w-[740px]"
            : "left-1/2 h-[240px] w-[480px] -translate-x-1/2 opacity-30"
        }`}
      >
        <div className="animate-infinity-3d-y relative h-full w-full">
          {SLICE_OFFSETS.map((z, idx) => {
            const isCenter = z === 0;
            const isOuter = Math.abs(z) === 18;
            const opacity = isCenter ? 0.92 : isOuter ? 0.16 : 0.28 + (3 - Math.abs(idx - 3)) * 0.08;
            return (
              <svg
                key={z}
                viewBox="0 0 600 300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute inset-0 h-full w-full overflow-visible"
                style={{
                  transform: `translateZ(${z * (isHero ? 1.35 : 0.9)}px)`,
                }}
              >
                <path
                  d={INFINITY_D}
                  stroke={isCenter ? "#FFFFFF" : z > 0 ? "#E4E4E7" : "#A1A1AA"}
                  strokeOpacity={opacity}
                  strokeWidth={isCenter ? 2.2 : isOuter ? 0.85 : 1.1}
                  strokeLinecap="round"
                />
                {isCenter && (
                  <>
                    {/* Illuminated Y-axis intersection core */}
                    <circle
                      cx="300"
                      cy="150"
                      r="5.5"
                      fill="rgba(196,181,253,0.22)"
                    />
                    <circle cx="300" cy="150" r="2.2" fill="#FFFFFF" />
                    {/* Subtle orbital tick marks */}
                    <line
                      x1="300"
                      y1="62"
                      x2="300"
                      y2="238"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="0.75"
                      strokeDasharray="3 7"
                    />
                  </>
                )}
              </svg>
            );
          })}
        </div>
      </div>

      {/* Subtle technical coordinate annotations (hero only) */}
      {isHero && (
        <div className="pointer-events-none absolute inset-x-0 bottom-5 mx-auto hidden max-w-7xl items-center justify-between px-10 font-mono text-[10px] tracking-[0.18em] text-[#52525B] uppercase lg:flex">
          <span>AXIS.Y · ROT(360°)</span>
          <span>0x00 · ∞ · 0xFF</span>
        </div>
      )}

      {/* Edge vignette so foreground typography stays razor sharp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(5,5,5,0.68) 0%, rgba(5,5,5,0.08) 45%, rgba(5,5,5,0.95) 100%)",
        }}
      />
    </div>
  );
}
