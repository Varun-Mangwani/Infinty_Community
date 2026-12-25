/**
 * Deterministic monogram generator for project logos & user avatars.
 * Strips generic prefix/filler words (e.g. "Project", "The", "App") so:
 *   "Project AI On"  -> "AO"
 *   "Project InOS"   -> "IN"
 *   "TraceGrid CLI"  -> "TG"
 *   "Infinity"       -> "IN"
 */

const FILLER_WORDS = new Set([
  "project",
  "the",
  "a",
  "an",
  "of",
  "for",
  "and",
  "app",
  "web",
  "platform",
  "system",
  "portal",
  "tool",
  "open",
]);

export function generateMonogram(name: string, fallback = "∞"): string {
  const cleaned = name
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean);

  if (cleaned.length === 0) return fallback;

  const meaningful = cleaned.filter(
    (word) => !FILLER_WORDS.has(word.toLowerCase()),
  );
  const words = meaningful.length > 0 ? meaningful : cleaned;

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  const single = words[0];
  // If camelCase / PascalCase like "TraceGrid", prefer capitals: "TG"
  const upperChars = single.match(/[A-Z]/g);
  if (upperChars && upperChars.length >= 2 && single !== single.toUpperCase()) {
    return `${upperChars[0]}${upperChars[1]}`.toUpperCase();
  }

  return single.slice(0, 2).toUpperCase();
}

export function getInitials(name: string, fallback = "∞"): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
