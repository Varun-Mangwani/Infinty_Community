/**
 * Checks whether an authenticated user may edit the 3D Infinity hero settings
 * (tilt & rotation speed) at /admin/hero and PUT /api/hero-settings.
 * Allows SUPER_ADMIN / MODERATOR roles, plus Veer / Varun by handle or name.
 */
export function canEditHeroSettings(user: {
  role: string;
  username: string;
  name: string;
}): boolean {
  if (user.role === "SUPER_ADMIN" || user.role === "MODERATOR") return true;
  const identity = `${user.username} ${user.name}`.toLowerCase();
  return /\b(veer|varun)\b/.test(identity) || identity.includes("veer") || identity.includes("varun");
}
