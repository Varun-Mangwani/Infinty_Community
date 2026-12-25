# Incident Response Playbook

## 1. Suspected Exposed Secret (`GEMINI_API_KEY` or future OAuth/DB keys)
1. Do not commit or paste the key into issues/chat.
2. Revoke and rotate the key immediately in the provider console (Google AI Studio / GitHub / Supabase).
3. Update local `.env` and production secret store.
4. Check git history if accidentally committed and purge before pushing.

## 2. Account Compromise or Abuse
1. Delete the user's rows from `Session` to immediately invalidate all active sessions.
2. Reset the account password (bcrypt hash replacement).
3. Review `ActivityEvent`, `Report`, and server security logs (`src/lib/security-log.ts`).

## 3. Data Exposure or Authorization Bug
1. Reproduce locally using isolated test accounts.
2. Patch the server-side handler/DAL check first, add a regression test, and record the fix in `SECURITY_REMEDIATION_LOG.md`.
