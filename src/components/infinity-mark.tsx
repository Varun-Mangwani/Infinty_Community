import Link from "next/link";

interface InfinityMarkProps {
  href?: string;
  showWordmark?: boolean;
  subtitle?: string;
  compact?: boolean;
  uppercase?: boolean;
  onClick?: () => void;
}

/**
 * 3D Y-axis rotating Infinity brand mark (`∞`, U+221E).
 * Multi-layer monochrome ribbon paths rotate smoothly on the Y axis
 * inside a CSS perspective stage. Links home with accessible name
 * "Infinity Community home".
 */
export function InfinityMark({
  href = "/dashboard",
  showWordmark = true,
  subtitle,
  compact = false,
  uppercase = true,
  onClick,
}: InfinityMarkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="Infinity Community home"
      className="group inline-flex shrink-0 items-center gap-2.5 rounded-sm text-white transition-colors hover:text-[#D4D4D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex items-center justify-center overflow-hidden rounded-full border border-white/15 bg-[#0A0A0A]/90 backdrop-blur-sm transition-colors group-hover:border-white/40 ${
          compact ? "h-8 w-8" : "h-9 w-9"
        }`}
      >
        <span className="animate-infinity-mark-3d-y relative flex items-center justify-center">
          <svg
            viewBox="0 0 36 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={compact ? "h-3.5 w-6" : "h-4 w-7"}
            style={{ transform: "translateZ(-1.5px)", opacity: 0.35 }}
          >
            <path
              d="M18,9 C21.5,3 30.5,3 30.5,9 C30.5,15 21.5,15 18,9 C14.5,3 5.5,3 5.5,9 C5.5,15 14.5,15 18,9 Z"
              stroke="#A1A1AA"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 36 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`absolute ${compact ? "h-3.5 w-6" : "h-4 w-7"}`}
            style={{ transform: "translateZ(1.5px)" }}
          >
            <path
              d="M18,9 C21.5,3 30.5,3 30.5,9 C30.5,15 21.5,15 18,9 C14.5,3 5.5,3 5.5,9 C5.5,15 14.5,15 18,9 Z"
              stroke="#FFFFFF"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <circle cx="18" cy="9" r="1.2" fill="#FFFFFF" />
          </svg>
        </span>
        <span className="sr-only">∞</span>
      </span>

      {showWordmark && (
        <span className="flex flex-col leading-tight">
          <span
            className={`text-xs font-semibold text-white ${
              uppercase ? "tracking-[0.22em] uppercase" : "text-sm tracking-tight"
            }`}
          >
            Infinity
          </span>
          {subtitle && (
            <span className="text-[10px] tracking-[0.08em] text-[#71717A] uppercase">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
