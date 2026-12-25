# Supabase Migration Preparation Guide

Infinity Community is currently **local-first** (SQLite + Prisma + DB-backed sessions + polling chat). **Supabase is not integrated yet.**

This document outlines the clean boundaries already in place and the exact changes required when migrating to Supabase.

## 1. Database (SQLite → Supabase PostgreSQL)
- Change `datasource db` in `prisma/schema.prisma` from `sqlite` to `postgresql` and update `DATABASE_URL` (plus `directUrl` for migrations if using connection pooling).
- Convert `*Json` string columns (`skillsJson`, `techStackJson`, `goalsJson`, `setupStepsJson`, `contributionGuidanceJson`) to native PostgreSQL `String[]` or `Json` columns.
- Convert string-typed roles/statuses to PostgreSQL `enum` types if desired.
- Generate and run Prisma migrations against Supabase Postgres.
- Enable **Row Level Security (RLS)** on all tables if exposing the database directly to browser clients via `@supabase/supabase-js`.

## 2. Authentication (Local Sessions → Supabase Auth)
- Current auth rules live cleanly in `src/lib/auth.ts` and `src/lib/permissions.ts`.
- Replace bcrypt password login + `Session` table cookie handling with Supabase Auth (`@supabase/ssr`), mapping Supabase `auth.users.id` to `User.id`.
- Preserve `username` uniqueness and server-side role checks in `src/lib/permissions.ts`.
- Add GitHub OAuth sign-in in Supabase Auth when ready (keeping it strictly separate from GitHub App repository permissions).

## 3. Storage (Local Paths → Supabase Storage)
- Current image sanitization is isolated in `src/lib/storage.ts`.
- Replace local `/images/projects/...` uploads with a Supabase Storage bucket (`project-media`) using signed/public URLs and size/MIME validation.

## 4. Realtime (5s Polling → Supabase Realtime)
- Current chat uses reliable 5-second HTTP polling inside `src/components/chat-room.tsx`.
- Replace the `setInterval` fetch with a Supabase Realtime `postgres_changes` subscription on `Message` filtered by `conversationId`, keeping existing API routes for authorization and validation.
