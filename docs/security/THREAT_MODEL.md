# Threat Model — Infinity Community

## Primary Assets
1. User credentials (`passwordHash`) & opaque database session tokens (`Session.tokenHash`).
2. Private project workspaces, tasks, announcements, and member-only chat rooms.
3. Direct messages between participants.
4. Server-side `GEMINI_API_KEY` and free-tier quota.
5. Role integrity (`SUPER_ADMIN`, `MODERATOR`, `OWNER`, `CO_ADMIN`, `MAINTAINER`, `DEVELOPER_MEMBER`, `DEVELOPING_MEMBER`, `SYNTAXER`, `BUG_HUNTER`, `READER`).

## Key Threats & Mitigations
- **Horizontal Privilege Escalation (IDOR)**: Mitigated via server-side membership/ownership checks on every project, task, post, message, and enrollment endpoint.
- **Vertical Privilege Escalation**: Client-supplied roles are ignored; `role` is always read from the DB-backed session user.
- **Credential Stuffing / Brute Force**: Mitigated via sliding-window rate limits on `/api/auth/login` and `/api/auth/register` plus bcrypt hashing.
- **Prompt Injection / AI Quota Abuse**: Mitigated via auth-only `/api/ai/generate`, 10/min & 60/hr per-user rate limits, prompt length cap (2000 chars), strict Zod output validation, and zero AI tool execution.
- **XSS / Unsafe Links**: React auto-escaping, zero `dangerouslySetInnerHTML`, strict URL protocol checks (`https://` / relative paths).
- **Open Redirects**: `isSafeRedirectPath()` rejects `//` and external origins on login redirects.
- **Cross-Project Leakage**: Private projects check `canAccessProjectWorkspace` across pages and API handlers.
