/**
 * Calligraphic poster style catalog & helpers.
 * Supports BOTH automatic deterministic rotation AND user-selected fonts via
 * safe `poster:<FontName>` cover references (no database schema change needed).
 */

export interface PosterStyle {
  fontFamily: string;
  fontClass: string;
  styleName: string;
  backgroundStyle: string;
  tracking: string;
  italic: boolean;
}

export const POSTER_FONTS: Array<{
  name: string;
  label: string;
  fontFamily: string;
  italic: boolean;
  tracking: string;
}> = [
  {
    name: "Pinyon",
    label: "Calligraphy",
    fontFamily: 'var(--font-poster-pinyon), "Pinyon Script", cursive',
    italic: false,
    tracking: "0.01em",
  },
  {
    name: "Playfair",
    label: "Editorial",
    fontFamily: 'var(--font-poster-playfair), "Playfair Display", Georgia, serif',
    italic: true,
    tracking: "0.02em",
  },
  {
    name: "Cormorant",
    label: "Classic",
    fontFamily: 'var(--font-poster-cormorant), "Cormorant Garamond", Georgia, serif',
    italic: true,
    tracking: "0.03em",
  },
  {
    name: "Instrument",
    label: "Modern",
    fontFamily: 'var(--font-poster-instrument), "Instrument Serif", Georgia, serif',
    italic: false,
    tracking: "0.02em",
  },
  {
    name: "Cinzel",
    label: "Monument",
    fontFamily: 'var(--font-poster-cinzel), "Cinzel", Georgia, serif',
    italic: false,
    tracking: "0.14em",
  },
  {
    name: "Syne",
    label: "Geometric",
    fontFamily: 'var(--font-poster-syne), "Syne", sans-serif',
    italic: false,
    tracking: "-0.02em",
  },
];

const POSTER_PATTERNS = [
  "linear-gradient(to right, #1f1f23 1px, transparent 1px), linear-gradient(to bottom, #1f1f23 1px, transparent 1px)",
  "repeating-linear-gradient(-45deg, #141416, #141416 1px, #070708 1px, #070708 18px)",
  "radial-gradient(circle at 50% 50%, #27272a 1px, transparent 1px)",
];

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

export function buildPosterFontRef(fontName: string): string {
  const valid = POSTER_FONTS.find(
    (f) => f.name.toLowerCase() === fontName.toLowerCase(),
  );
  return `poster:${valid ? valid.name : POSTER_FONTS[0].name}`;
}

export function parsePosterFontRef(raw: string | null | undefined): string | null {
  if (!raw || !raw.startsWith("poster:")) return null;
  const name = raw.slice("poster:".length).trim().toLowerCase();
  const match = POSTER_FONTS.find((f) => f.name.toLowerCase() === name);
  return match ? match.name : null;
}

export function getPosterStyle(
  seed: string,
  indexHint = 0,
  explicitFontName?: string | null,
): PosterStyle {
  const hash = hashSeed(seed || "infinity") + Math.max(0, indexHint);
  const explicit = explicitFontName
    ? POSTER_FONTS.find(
        (f) => f.name.toLowerCase() === explicitFontName.toLowerCase(),
      )
    : undefined;
  const font = explicit ?? POSTER_FONTS[hash % POSTER_FONTS.length];
  const pattern = POSTER_PATTERNS[Math.floor(hash / 6) % POSTER_PATTERNS.length];

  return {
    fontFamily: font.fontFamily,
    fontClass: font.italic ? "italic" : "not-italic",
    styleName: font.name,
    backgroundStyle: pattern,
    tracking: font.tracking,
    italic: font.italic,
  };
}

export function getPosterFontNames(): string[] {
  return POSTER_FONTS.map((f) => f.name);
}
