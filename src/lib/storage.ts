import { parsePosterFontRef } from "@/lib/poster-style";

/**
 * Storage abstraction boundary.
 * Validates safe relative image paths, HTTPS image URLs, and safe
 * calligraphic poster font references (`poster:<FontName>`).
 */

export function sanitizeImageReference(raw?: string | null): string {
  const value = (raw ?? "").trim();
  if (!value) return "";

  const posterFont = parsePosterFontRef(value);
  if (posterFont) return `poster:${posterFont}`;

  if (value.startsWith("/") && !value.startsWith("//")) return value;

  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:") return parsed.toString();
  } catch {
    return "";
  }
  return "";
}
