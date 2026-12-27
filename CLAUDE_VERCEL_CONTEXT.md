# Infinity Community — Claude + Vercel Deployment & Troubleshooting Context

> **Security notice:** This file intentionally contains **no secrets, passwords, API keys, or tokens**. Read credentials only from Vercel Environment Variables or local `.env` (never print or commit values).

---

## 1. Current Production Issue (Priority #1)

- **Production URL:** `https://infintycommunity.vercel.app`
- **Vercel Deployment:** `main` branch (`HEAD` commit `399728a` — *"Infinty Community"*, scrubbed of `.env.example` secrets)
- **Runtime:** Node.js `26` (`nodejs26.x`), Fluid Compute, region `iad1` (Washington, D.C., USA); Edge region observed `bom1` (Mumbai, India)
- **Supabase project ref:** `ngjwxqtzkvqvnwwmncqn`

### Two errors observed on `GET /`

1. **Error A — Missing table in current database**
   ```text
   prisma:error
   Invalid `prisma.project.findMany()` invocation:

   The table `public.Project` does not exist in the current database.
   ```
   *(Occurs if `DATABASE_URL` points to an empty/fresh database or tables were created as lowercase `projects` instead of Prisma's exact PascalCase `public."Project"`.)*

2. **Error B — Unreachable direct IPv6 database host (latest error)**
   ```text
   Error [PrismaClientInitializationError]:
   Invalid `prisma.project.findMany()` invocation:

   Can't reach database server at `db.ngjwxqtzkvqvnwwmncqn.supabase.co:5432`

   Please make sure your database server is running at `db.ngjwxqtzkvqvnwwmncqn.supabase.co:5432`.
       at async g.revalidate (.next/server/chunks/ssr/_54546067._.js:19:46502)
       at async (.next/server/chunks/ssr/_54546067._.js:19:27549)
       at async u (.next/server/chunks/ssr/src_app_page_tsx_ba0756fb._.js:1:1524) {
     clientVersion: '6.5.0',
     digest: '3743427671'
   }
   ```

### Root Cause
- Vercel serverless functions run on **IPv4**. Supabase's **direct** host (`db.ngjwxqtzkvqvnwwmncqn.supabase.co:5432`) is **IPv6-only** on the free tier, so Vercel cannot open a TCP connection to it.
- Additionally, if the database being pointed to does not yet have Prisma's schema applied, `public."Project"` will be missing until `npx prisma db push` (or exact PascalCase SQL) is run against that database.

### Exact Fix Checklist for Claude + Vercel
1. **Switch Vercel `DATABASE_URL` to the Supabase Transaction Pooler (IPv4, port `6543`)**:
   ```text
   postgresql://postgres.ngjwxqtzkvqvnwwmncqn:<PASSWORD>@aws-0-<REGION>.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1
   ```
   - Username **must** be `postgres.ngjwxqtzkvqvnwwmncqn` (not just `postgres`).
   - Host **must** match the exact region shown in Supabase Dashboard → **Connect → Transaction pooler**.
   - Query params `?pgbouncer=true&connection_limit=1` are required for Prisma + PgBouncer in serverless environments.
   - *(If running `prisma db push` from CLI, use the **Session pooler** on port `5432` or direct connection from an IPv6-capable machine — PgBouncer transaction mode does not support DDL migrations well.)*
2. **Verify tables exist in that exact Supabase database** (exact PascalCase names):
   - Required: `public."User"`, `public."Session"`, `public."Project"`, `public."ProjectMember"`, `public."EnrollmentRequest"`, `public."ProjectTask"`, `public."CommunityCategory"`, `public."CommunityChannel"`, `public."CommunityPost"`, `public."PostLike"`, `public."PostBookmark"`, `public."DiscussionReply"`, `public."Conversation"`, `public."ConversationMember"`, `public."Message"`, `public."Notification"`, `public."Announcement"`, `public."Report"`, `public."ActivityEvent"`.
   - If missing, run:
     ```bash
     npm run db:push
     npm run db:seed:prod
     ```
     (`db:seed:prod` runs `prisma/seed-production.ts`, which creates the 3 core community categories, 11 channels, and 11 channel conversations — no dummy users/projects.)
3. **Verify all Vercel Environment Variables** (Production, Preview, Development):
   - `DATABASE_URL` — Supabase **Transaction pooler** URI (`:6543?pgbouncer=true&connection_limit=1`)
   - `NEXT_PUBLIC_SITE_URL` — `https://infintycommunity.vercel.app`
   - `SESSION_SECURE` — `true`
   - `GEMINI_API_KEY` — server-side only (NO `NEXT_PUBLIC_` prefix)
   - `GEMINI_MODEL` — `gemini-flash-lite-latest`
   - `NEXT_PUBLIC_SUPABASE_URL` — `https://ngjwxqtzkvqvnwwmncqn.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — public/publishable key only
   - `SUPABASE_SECRET_KEY` — server-side only (NO `NEXT_PUBLIC_` prefix; rotate if previously exposed in git)
   - `NEXT_PUBLIC_SUPABASE_JWKS_URL` — `https://ngjwxqtzkvqvnwwmncqn.supabase.co/auth/v1/.well-known/jwks.json`
4. **Redeploy** the latest commit on Vercel after updating env vars (env changes do not apply to already-built deployments).
5. **Smoke-test routes after redeploy:**
   - `GET /` → 200, no `PrismaClientInitializationError` or `P2021` in Vercel logs
   - `GET /projects` → renders active projects & running-language filters
   - `GET /community/general` → renders channels & discussions (seeded by `db:seed:prod`)
   - `GET /robots.txt`, `GET /sitemap.xml`, `GET /manifest.webmanifest` → 200
   - `POST /api/auth/login` / `GET /dashboard` → redirects unauthenticated users to `/login` cleanly

### Optional Note on `src/lib/db.ts` & Vercel Builds
- `package.json` already has `"postinstall": "prisma generate"`, so Vercel generates Prisma Client during install.
- Note on file uploads: `POST /api/upload` currently writes to `public/uploads/` on the local filesystem. **Vercel serverless filesystems are ephemeral and read-only** outside `/tmp`; for persistent user uploads in production, migrate storage to **Supabase Storage** (see `SUPABASE_MIGRATION.md`).
- Note on Node runtime: deployment logs show `nodejs26.x`. If any compatibility quirk appears with Prisma `6.5.0`, pinning Vercel's Node.js version to `22.x` in Project Settings is a safe fallback.

---

## 2. Tech Stack & Commands

| Layer | Technology |
|---|---|
| Framework | Next.js `16.1.6` (App Router, Turbopack), React `19.1.0`, TypeScript strict (`5.8.3`) |
| Styling | Tailwind CSS `v4` (`@tailwindcss/postcss`), pure monochrome `#050505` / `#0A0A0A` / `#FFFFFF` |
| Database / ORM | PostgreSQL (Supabase) + Prisma `6.5.0` (`@prisma/client`) |
| Auth | bcrypt (`bcryptjs`) + SHA-256 hashed DB-backed opaque HTTP-only cookie sessions (`src/lib/auth.ts`) |
| Validation | `zod` `3.24.2` |
| AI | Server-side Gemini REST integration (`src/lib/gemini.ts`, model fallback chain) |
| Icons | `lucide-react` `0.511.0` |
| Testing | Vitest `3.2.0` + Testing Library (`10` test files, `41` tests) |

### `package.json` scripts
```json
"postinstall": "prisma generate",
"dev": "next dev",
"build": "next build",
"start": "next start",
"lint": "eslint",
"typecheck": "tsc --noEmit",
"test": "vitest run",
"db:generate": "prisma generate",
"db:push": "prisma db push",
"db:seed": "tsx prisma/seed.ts",
"db:seed:prod": "tsx prisma/seed-production.ts",
"db:reset": "prisma db push --force-reset && tsx prisma/seed.ts",
"db:reset:clean": "prisma db push --force-reset && tsx prisma/seed-production.ts"
```

---

## 3. Environment Variables Referenced in Code

From `src/` and `prisma/schema.prisma`:
- `DATABASE_URL` *(required — Prisma PostgreSQL connection string)*
- `NEXT_PUBLIC_SITE_URL` *(SEO, sitemap, Open Graph, `robots.txt`)*
- `SESSION_SECURE` *(`"true"` in production HTTPS for Secure cookie flag)*
- `NODE_ENV` *(standard)*
- `GEMINI_API_KEY` *(server-side AI generate & poster routes)*
- `GEMINI_MODEL` *(optional override; defaults to `gemini-flash-lite-latest`)*
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_WEBHOOK_SECRET` *(optional future GitHub App boundary)*

---

## 4. Database Schema (Prisma — 19 Models)

All tables live in PostgreSQL schema `public` with **exact PascalCase names**:

1. `User` — auth, profile, role (`MEMBER | MODERATOR | SUPER_ADMIN`), avatar, skills JSON
2. `Session` — hashed opaque session tokens, expiration
3. `Project` — slug, overview, tech stack, category, difficulty, `lifecycleStatus` (`draft | running | done`), cover/banner/logo, GitHub URL, owner FK
4. `ProjectMember` — project roles (`OWNER | CO_ADMIN | MAINTAINER | DEVELOPER_MEMBER | SYNTAXER | BUG_HUNTER | DEVELOPING_MEMBER | READER`)
5. `EnrollmentRequest` — `pending | approved | rejected | withdrawn`
6. `ProjectTask` — `BACKLOG | TODO | IN_PROGRESS | IN_REVIEW | COMPLETED`, priority, creator/assignee FKs
7. `CommunityCategory` — channel grouping
8. `CommunityChannel` — public/private channels (`general`, `announcements`, etc.)
9. `CommunityPost` — discussions & project showcase posts
10. `PostLike` — post likes
11. `PostBookmark` — saved posts
12. `DiscussionReply` — threaded replies
13. `Conversation` — channel chat rooms, project chat rooms, DMs
14. `ConversationMember` — authorized participants & unread tracking
15. `Message` — persisted chat messages
16. `Notification` — in-app notifications
17. `Announcement` — project announcements
18. `Report` — community moderation reports
19. `ActivityEvent` — persistent activity timeline

---

## 5. Full Website Route & API Structure

### Public & App Pages (`src/app/`)
- `/` — Approved monochrome editorial homepage (hero SVG infinity line-by-line draw, featured projects bento, latest/top projects, closed/ended archive section, FAQ with JSON-LD)
- `/projects` — Project Explorer (search, tech/language/category/difficulty/status filters, mobile filter drawer)
- `/projects/[slug]` — Project Workspace (Overview, Discussions, Tasks, Members, GitHub, Documentation, Activity; owner can reopen `done` projects)
- `/community` → redirects to `/community/general`
- `/community/[channel]` — 3-column community workspace (channels, discussion feed, activity/members)
- `/community/members` — Member directory with binary Coder IDs (`coder@00001`, `coder@00010`, …)
- `/profile/[username]` — Public builder profile
- `/login`, `/register` — Authentication pages
- `/dashboard` *(protected via `src/app/dashboard/layout.tsx`)*
  - `/dashboard/explore`
  - `/dashboard/projects`
  - `/dashboard/projects/new`
  - `/dashboard/projects/[id]/edit`
  - `/dashboard/enrollments`
  - `/dashboard/tasks`
  - `/dashboard/community`
  - `/dashboard/messages`
  - `/dashboard/notifications`
  - `/dashboard/profile`
  - `/dashboard/settings`
- **SEO / Metadata routes:** `src/app/robots.ts`, `src/app/sitemap.ts` (1h revalidate from DB), `src/app/manifest.ts`, `public/llms.txt`
- **Loading boundaries:** `src/app/loading.tsx`, `community/loading.tsx`, `dashboard/loading.tsx`, `projects/loading.tsx`, `projects/[slug]/loading.tsx`, `profile/[username]/loading.tsx` → all use `src/components/route-loader.tsx` (frameless optical Infinity comet + top-edge beam)

### API Route Handlers (`src/app/api/`)
- **Auth:** `auth/register`, `auth/login`, `auth/logout`, `auth/me`
- **Projects:** `projects`, `projects/[id]`, `projects/[id]/enroll`, `projects/[id]/tasks`, `projects/[id]/announcements`
- **Enrollments & Tasks:** `enrollments/[id]`, `tasks/[id]`
- **Community:** `community/channels`, `community/posts`, `community/posts/[id]`, `community/posts/[id]/like`, `community/posts/[id]/bookmark`, `community/posts/[id]/replies`, `community/reports`
- **Messaging:** `conversations`, `conversations/[id]/messages`, `messages/[id]`
- **User & System:** `profile`, `notifications`, `upload`
- **AI (Gemini, server-side, rate-limited):** `ai/generate` (project, post, task, profile — excluded from chats/team), `ai/poster` (manual-only poster generation)

### Key Library Modules (`src/lib/`)
- `db.ts` — PrismaClient singleton
- `auth.ts` — bcrypt hashing, opaque session cookie lifecycle
- `permissions.ts` — server-side RBAC matrix
- `validators.ts` — Zod schemas
- `rate-limit.ts` — API & AI rate limiting
- `security-log.ts` — structured redacted security logging
- `gemini.ts` — Gemini REST client with fallback chain & thinking-part filtering
- `repositories/projects.ts` — `listPublicProjects()` (uses `unstable_cache`, 30s TTL, tag `"projects"`)
- `projects.ts`, `project-mapper.ts`, `github.ts`
- `monogram.ts`, `poster-style.ts`, `coder-id.ts`
- `upload-validation.ts`, `storage.ts`
- `site.ts` — canonical URL, SEO/AEO/GEO metadata constants

---

## 6. Known Notes & Recent Changes
- **Commit `399728a`:** Amended initial commit to scrub `.env.example` secrets that triggered GitHub Push Protection (0 secret matches in `HEAD`).
- **Rotate recommended:** If the previous `SUPABASE_SECRET_KEY` was ever exposed in `.env.example` / commit `85fff06`, rotate it in Supabase Dashboard → Settings → API.
- **UI constraints:** Strict monochrome (`#050505`, `#0A0A0A`, `#111111`, `#27272A`, `#FFFFFF`, `#A1A1AA`, `#71717A`), no colorful gradients, respect `prefers-reduced-motion`. Preserve the approved homepage layout.
- **Open security backlog (non-blocking for DB fix):** `npm audit --omit=dev` previously flagged `next@16.1.6` and `zod@3.24.2` for staged future upgrades (documented in `docs/security/SECURITY_AUDIT_REPORT.md`).
