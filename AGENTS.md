# Infinity Community — Workspace Agent Instructions

You are working on **Infinity Community**, a real open-source collaboration product. Treat the repository documentation as the source of product truth.

## Before every substantial task
1. Read `docs/00-START-HERE.md` and the relevant specifications in `docs/`.
2. Inspect the existing repository before choosing or changing tools, framework, package manager, routing, database, or folder structure.
3. Summarize the task, affected modules, assumptions, risks, and test plan before editing multiple files.
4. If a requirement is unclear, keep the implementation reversible and record the decision in `docs/11-OPEN-DECISIONS.md`; do not fabricate product policy.

## Product invariants
- Infinity Community is a project discovery + collaboration platform, not merely a project directory.
- The global dashboard shell must show the Infinity mark (`∞`) persistently on every authenticated dashboard page. The mark should link to the dashboard/home route and have an accessible name.
- Brand direction: predominantly near-black background with white foreground, muted neutral grays, thin separators and restrained contrast. Avoid gratuitous gradients, neon palettes and colorful glassmorphism.
- Public browsing must not require GitHub connection.
- GitHub OAuth login is not the same as a GitHub App installation.
- Never simulate a successful GitHub operation. Use explicit demo labels when using fixtures.
- Never automatically grant repository write access. Repository owners must explicitly authorize the relevant GitHub App installation and permissions.
- Use fork + pull request as the safe default contribution path for public repositories.
- Enrollment state and GitHub repository permission state are separate concepts.
- Every interactive control must have a real behavior, a clear disabled/loading state, and an error/empty state.

## Engineering standards
- Prefer TypeScript, small modules, explicit types and schema validation at trust boundaries.
- Follow the existing stack and conventions when code already exists. Do not rewrite working architecture without a documented reason.
- Keep secrets server-side. Use environment variables and provide `.env.example` with placeholder names only.
- Validate authorization on the server for every protected mutation; hiding a button is not authorization.
- Use database constraints and transactions for enrollment limits, membership uniqueness and role changes.
- Add migrations for schema changes. Never silently mutate production data.
- Add tests for business rules, permissions, error cases and user-visible flows.
- Do not leave placeholder links, dead buttons, fake counters or TODO-only implementations in a claimed-complete feature.
- Do not add packages without explaining why they are needed.

## Required delivery loop
1. Plan the smallest complete vertical slice.
2. Implement UI, server behavior, persistence and authorization together where applicable.
3. Run format/lint, typecheck, unit/component tests and relevant end-to-end tests.
4. Inspect the UI at desktop and mobile widths; verify keyboard focus and accessible labels.
5. Report files changed, behavior implemented, commands/tests run, failures and remaining risks.

## Documentation discipline
Update the relevant docs when behavior, schema, endpoints, environment variables, permissions or workflows change. Keep `README.md`, `.env.example`, setup instructions and test instructions aligned with the code.
