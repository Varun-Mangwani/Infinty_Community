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
 * Persistent Infinity brand mark (`∞`, U+221E) with a smooth Linear-style
 * animated monochrome light beam tracing continuously along the loop.
 * Links home with accessible name "Infinity Community home".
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
        className={`relative inline-flex items-center justify-center overflow-hidden rounded-sm border border-white/15 bg-[#0A0A0A]/90 backdrop-blur-sm transition-colors group-hover:border-white/40 ${
          compact ? "h-7 w-7" : "h-8 w-8"
        }`}
      >
        <svg
          viewBox="0 0 36 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={compact ? "h-3.5 w-6" : "h-4 w-7"}
        >
          {/* Base muted loop */}
          <path
            d="M18,9 C21.5,3 30.5,3 30.5,9 C30.5,15 21.5,15 18,9 C14.5,3 5.5,3 5.5,9 C5.5,15 14.5,15 18,9 Z"
            stroke="#52525B"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Linear animated white beam tracing smoothly along the infinity loop */}
          <path
            d="M18,9 C21.5,3 30.5,3 30.5,9 C30.5,15 21.5,15 18,9 C14.5,3 5.5,3 5.5,9 C5.5,15 14.5,15 18,9 Z"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray="24 68"
            className="animate-mark-trace"
          />
        </svg>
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
