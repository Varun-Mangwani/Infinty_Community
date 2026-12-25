/**
 * Structured security event logger.
 * NEVER pass passwords, API keys, session tokens, full authorization headers,
 * or private message bodies into metadata.
 */

export type SecurityEventType =
  | "auth_login_failed"
  | "auth_login_rate_limited"
  | "auth_register_rate_limited"
  | "authz_denied"
  | "ai_rate_limited"
  | "report_submitted";

export function logSecurityEvent(
  event: SecurityEventType,
  meta: Record<string, string | number | boolean | null | undefined> = {},
): void {
  const entry = {
    level: "security",
    event,
    at: new Date().toISOString(),
    ...meta,
  };
  // Emit single-line structured JSON for easy local inspection / future log drain
  console.warn(JSON.stringify(entry));
}
