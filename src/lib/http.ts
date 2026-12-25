/**
 * Safe HTTP request and redirect helpers.
 */

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "local";
}

/**
 * Only allows same-origin relative paths (blocks protocol-relative "//evil.com"
 * and external origins like "https://evil.com" or "javascript:").
 */
export function isSafeRedirectPath(
  raw: string | null | undefined,
  fallback = "/dashboard",
): string {
  const value = (raw ?? "").trim();
  if (!value) return fallback;
  if (!value.startsWith("/")) return fallback;
  if (value.startsWith("//")) return fallback;
  if (value.includes("\\")) return fallback;
  return value;
}
