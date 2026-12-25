---
name: feature-delivery
description: Plan and implement a complete Infinity Community feature as a small vertical slice, including UI, server logic, validation, authorization, persistence, documentation and tests. Use for feature requests and MVP implementation.
---

# Feature Delivery

## Read first
- `AGENTS.md`
- `docs/00-START-HERE.md`
- Relevant product, architecture, data and security specs.

## Procedure
1. Inspect the current codebase and package scripts. Do not assume the framework or package manager if code already exists.
2. Convert the request into acceptance criteria and identify affected domain modules.
3. Identify roles/permissions, invalid states, race conditions and privacy implications.
4. Propose the smallest complete vertical slice and files to change.
5. Implement server-side validation and authorization before relying on UI restrictions.
6. Add or update database schema/migrations if persistence is required.
7. Implement accessible responsive UI using `infinity-ui-taste`.
8. Add unit/component/integration/E2E tests appropriate to the risk.
9. Update documentation and `.env.example` if needed.
10. Run formatter, linter, typecheck, tests and build using the detected package manager.
11. Summarize files changed, user-visible behavior, tests and remaining risks.

## Infinity-specific rules
- Public browsing works without GitHub.
- Enrollment status and GitHub permission are different.
- No implicit GitHub write access.
- Use transactions/constraints for project capacity and membership uniqueness.
- No fake GitHub activity or hard-coded metrics presented as live.
- Maintain the global shell and persistent `∞` mark.

## Stop conditions
Do not proceed with an irreversible schema or permission choice if a key product decision is unknown. Make a reversible proposal and record the question in `docs/11-OPEN-DECISIONS.md`.
