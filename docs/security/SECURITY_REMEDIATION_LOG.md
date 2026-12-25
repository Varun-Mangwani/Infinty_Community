# Security Remediation Log

| Date | Finding | Action Taken | Verification |
| :--- | :--- | :--- | :--- |
| 2026-12-25 | `SEC-003` (HIGH) | Added `canAccessProjectWorkspace` checks to `GET /api/projects/[id]`, `GET /api/projects/[id]/tasks`, and `GET /api/projects/[id]/announcements`. | `npm run typecheck` + `npm test` + `npm run build` |
| 2026-12-25 | `SEC-004` (HIGH) | Added private project access check to `POST /api/community/posts` when `projectId` is supplied. | `npm run typecheck` + `npm test` |
| 2026-12-25 | `SEC-005` (HIGH) | Added sliding-window rate limits and redacted security logging to `POST /api/auth/login` and `POST /api/auth/register`. | `npm test` |
| 2026-12-25 | `SEC-006` (MEDIUM) | Added HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`) in `next.config.ts`. | `npm run build` |
| 2026-12-25 | `SEC-007` (MEDIUM) | Replaced naive `startsWith("/")` redirect check in `/login` with `isSafeRedirectPath()` rejecting `//` and external origins. | `security-regression.test.ts` |
| 2026-12-25 | `SEC-008` (MEDIUM) | Added per-user rate limits to `POST /api/community/posts` (`15/min`), `POST /api/conversations/[id]/messages` (`30/min`), and `POST /api/community/reports` (`10/min`). | `npm run typecheck` |
| 2026-12-25 | `SEC-009` (LOW) | Added `prisma/*.db` and `prisma/*.db-journal` to `.gitignore`. | File inspection |
| 2026-12-25 | `SEC-010` (LOW) | Expanded `src/lib/permissions.ts` with complete community/project role rules (`SUPER_ADMIN`, `MODERATOR`, `OWNER`, `CO_ADMIN`, `MAINTAINER`, `DEVELOPER_MEMBER`, `DEVELOPING_MEMBER`, `SYNTAXER`, `BUG_HUNTER`, `READER`). | `security-regression.test.ts` |
| 2026-12-25 | `SEC-001`, `SEC-002` | Documented `npm audit --omit=dev` findings (`next@16.1.6`, `zod@3.24.2`, transitive `postcss`/`sharp`). Not auto-upgraded to avoid breaking changes without staged testing. | `npm audit --omit=dev` |
