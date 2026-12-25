"use client";

import { useState } from "react";
import { getPosterStyle, parsePosterFontRef } from "@/lib/poster-style";

interface ProjectCoverProps {
  src: string;
  alt: string;
  monogram: string;
  title?: string;
  seed?: string;
  aspectClass?: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  showLabel?: boolean;
}

/**
 * Monochrome project cover & banner renderer.
 * When no image is uploaded (or when a `poster:<Font>` reference is selected),
 * renders the full project name vertically and horizontally centered in
 * calligraphic typography on a refined monochrome poster canvas.
 */
export function ProjectCover({
  src,
  alt,
  monogram,
  title,
  seed,
  aspectClass = "aspect-[16/9]",
  className = "",
  imageClassName = "",
  priority = false,
  showLabel = false,
}: ProjectCoverProps) {
  const [failed, setFailed] = useState(false);
  const explicitFont = parsePosterFontRef(src);
  const isPosterRef = Boolean(explicitFont);
  const showImage = Boolean(src && src.trim() && !isPosterRef && !failed);
  const posterSeed = seed || title || alt || monogram;
  const poster = getPosterStyle(posterSeed, 0, explicitFont);
  const displayName = (title || monogram || "Infinity").trim();

  const backgroundSize = poster.backgroundStyle.startsWith("radial-gradient")
    ? "20px 20px"
    : "32px 32px";

  return (
    <div
      className={`relative overflow-hidden bg-[#0A0A0A] ${aspectClass} ${className}`}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover grayscale contrast-[1.06] transition-transform duration-500 ease-out ${imageClassName}`}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="relative flex h-full w-full items-center justify-center bg-[#070708] p-6 text-center"
          style={{
            backgroundImage: poster.backgroundStyle,
            backgroundSize,
          }}
        >
          {/* Subtle top/bottom hairline frame */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-sm border border-[#27272A]/80"
          />

          {/* Centered calligraphic project title */}
          <span
            className={`relative z-10 line-clamp-2 max-w-[88%] px-2 leading-tight text-white transition-transform duration-500 ${poster.fontClass} ${imageClassName}`}
            style={{
              fontFamily: poster.fontFamily,
              letterSpacing: poster.tracking,
              fontSize:
                poster.styleName === "Pinyon"
                  ? "clamp(1.75rem, 4.2vw, 3.25rem)"
                  : "clamp(1.35rem, 3.2vw, 2.5rem)",
            }}
          >
            {displayName}
          </span>
        </div>
      )}

      {/* Subtle vignette for edge cohesion against #050505 / #0A0A0A surfaces */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/55 via-transparent to-[#050505]/15"
      />

      {showLabel && showImage && (
        <span className="pointer-events-none absolute right-2.5 bottom-2 rounded-sm border border-white/15 bg-[#050505]/85 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-[#A1A1AA] uppercase">
          Featured cover
        </span>
      )}
    </div>
  );
}
