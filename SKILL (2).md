---
name: qa-release
description: Run Infinity Community feature verification, regression testing, responsive/accessibility checks and release readiness review. Use before PR approval, merge or deployment.
---

# QA and Release

## Read first
- `AGENTS.md`
- `docs/09-TESTING-STRATEGY.md`
- `docs/10-DEFINITION-OF-DONE.md`

## Procedure
1. Inspect package scripts and current branch diff.
2. Identify touched routes, domain rules, permissions, migrations and integrations.
3. Run formatter check, lint, typecheck, unit/component tests, relevant integration tests, E2E tests and production build. Use project scripts and do not invent command names.
4. Review test gaps: unauthenticated, wrong role, invalid input, duplicate request, capacity race, private resource leak and integration failure.
5. Review responsive behavior at desktop/tablet/mobile; use browser screenshots if available.
6. Check that `∞` appears in every authenticated dashboard route.
7. Check no secrets, real tokens, private data or noisy logs are in the diff.
8. Review migrations and environment variable changes.
9. Report PASS/FAIL/SKIPPED for every check with exact command and concise output summary.
10. Do not say “ready to release” while a critical test is skipped or a release blocker remains.

## GitHub-specific checks
- Valid webhook signature accepted.
- Invalid signature rejected.
- Duplicate delivery ignored safely.
- Revoked/uninstalled app handled.
- No automatic permission grant on enrollment.
- Mocked API is labelled as mocked and never reported as production verification.
