# Security Testing

Automated regression tests live in:
- `src/lib/permissions-and-validators.test.ts` — RBAC policy, GitHub URL validation, input validation, mentions, and image URL sanitization.
- `src/lib/ai-and-ratelimit.test.ts` — Sliding-window rate limiter isolation & expiration, Gemini JSON fence stripping.
- `src/lib/security-regression.test.ts` — New community roles (`SYNTAXER`, `BUG_HUNTER`, `DEVELOPER_MEMBER`, `DEVELOPING_MEMBER`, `READER`), least-privilege checks, open-redirect defense (`isSafeRedirectPath`), and structured security log sanitization.

## Running Checks
```bash
npm run lint
npm run typecheck
npm test
npm run build
npm audit --omit=dev
```

All security testing in this repository is strictly scoped to local fixtures and development accounts.
