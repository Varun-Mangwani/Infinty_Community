# INFINITY COMMUNITY — Antigravity Starter Pack

> **Build beyond limits.** Discover a project. Join a team. Build something real.

This repository is the product and engineering blueprint for Infinity Community: an open-source collaboration platform where people publish projects, discover teams, enroll as contributors, and follow real GitHub activity.

## Start here

1. Open this folder as the workspace in Google Antigravity.
2. Read `AGENTS.md` and `docs/00-START-HERE.md`.
3. Review the provisional product decisions in `docs/11-OPEN-DECISIONS.md` before implementing anything that depends on them.
4. Ask Antigravity to follow `prompts/ANTIGRAVITY-FIRST-PROMPT.md`.
5. Build in small vertical slices. Do not attempt the entire platform in one generation.

## What is included

- Product definition, MVP scope and user workflows.
- Monochrome visual direction and a reusable **Infinity UI Taste** skill.
- Provisional architecture, data model and GitHub integration plan.
- Security, privacy, testing and release checklists.
- Workspace rules and reusable Agent Skills for Antigravity.
- Legacy slash-workflow Markdown files for IDE versions that still support them.

## Project structure

```text
infinity-community/
├── AGENTS.md
├── README.md
├── docs/                       # Product and engineering specifications
├── prompts/                    # Copy/paste Antigravity prompts
└── .agents/
    ├── rules/                  # Always-on project constraints
    ├── skills/
    │   ├── infinity-ui-taste/   # Brand and interface design skill
    │   ├── feature-delivery/    # Plan → implement → verify skill
    │   └── qa-release/          # Regression and release skill
    └── workflows/              # Legacy slash workflows, where supported
```

## Provisional MVP stack

- Next.js App Router + React + TypeScript
- Tailwind CSS (or the project's existing styling system if one is already present)
- PostgreSQL + Prisma
- Auth.js with GitHub OAuth for sign-in
- GitHub App for repository installation, API access and webhooks
- Playwright for end-to-end tests; Vitest/React Testing Library for unit/component tests

This is a planning baseline, not a command to install every dependency immediately. Antigravity must inspect the repository first and propose a minimal setup plan.

## Important product boundaries

- Public project discovery must work without connecting GitHub.
- GitHub OAuth sign-in and GitHub App repository access are separate integrations.
- Never promise automatic repository write access until the repository owner explicitly grants it.
- Prefer fork + pull request contribution for public repositories.
- Never store GitHub access tokens in plaintext or expose secrets to the browser.
- Show the persistent Infinity mark in the global application shell on every signed-in dashboard route.
- Do not invent live GitHub metrics. Clearly label demo data in prototypes.

## Antigravity customizations

Antigravity currently supports workspace rules and Agent Skills. Legacy workflows are included for compatibility, but the Antigravity IDE documentation marks Workflows as deprecated and recommends migrating their procedures into Skills. See `docs/12-ANTIGRAVITY-SETUP.md`.

## Running Slice 0 + Slice 1 locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` to review:
- `/` — Public landing / entry page
- `/projects` — Public project explorer (search, category/difficulty/status filters, sort, table/grid view)
- `/projects/[slug]` — Project detail view (overview, goals, milestones, tech stack, setup & fork + PR guidance, repo link state)
- `/dashboard` — Persistent dashboard shell preview (`∞` mark across desktop sidebar & mobile top bar)
- `/dashboard/explore` — Explorer inside the dashboard shell
- `/dashboard/projects` — My projects preview (demo empty state)
- `/dashboard/enrollments` — Enrollments vs. GitHub repository permission preview

## Verification commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

All data in Slice 0 + Slice 1 is local demo fixture data (`src/data/projects.ts`) labeled **Demo data**. No authentication, database persistence, enrollment mutations, or GitHub App integration are connected yet.

## Product north star

A student should be able to discover a real project, understand what needs to be built, join a team, find a beginner-friendly task, contribute through their normal Git + VS Code workflow, and see the contribution reflected in the project workspace.
