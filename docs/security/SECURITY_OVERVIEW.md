# Security Overview — Infinity Community

**Date:** 2026-12-25  
**Environment:** Local-first development (`Next.js 16.1.6`, `React 19.1.0`, `TypeScript strict`, `Prisma 6.5.0` + `SQLite`)

## Architecture & Trust Boundaries
- **Browser / Client Components**: Render UI only. Never receive `GEMINI_API_KEY`, password hashes, or session token hashes.
- **Next.js Route Handlers (`src/app/api/**`)**: Primary trust boundary. Every mutation and private read verifies session identity (`getSessionUser()`), input schema (`zod`), rate limits (`src/lib/rate-limit.ts`), and server-side RBAC (`src/lib/permissions.ts`).
- **Database Layer (`src/lib/db.ts`)**: Parameterized Prisma ORM queries against local SQLite (`prisma/dev.db`).
- **External AI Boundary (`src/lib/gemini.ts`)**: Server-side REST calls to Gemini API (`GEMINI_MODEL="gemini-flash-lite-latest"`), strict JSON output schema validation, 20s timeout, per-user rate limiting. Excluded from chats and team/member sections.
- **GitHub Boundary (`src/lib/github.ts`)**: URL validation only. No GitHub App installed, no automated repository write permissions, no fake sync.

## Document Index
- [SECURITY_AUDIT_REPORT.md](SECURITY_AUDIT_REPORT.md)
- [THREAT_MODEL.md](THREAT_MODEL.md)
- [AUTHENTICATION_SECURITY.md](AUTHENTICATION_SECURITY.md)
- [AUTHORIZATION_MATRIX.md](AUTHORIZATION_MATRIX.md)
- [API_SECURITY.md](API_SECURITY.md)
- [GEMINI_SECURITY.md](GEMINI_SECURITY.md)
- [COMMUNITY_SECURITY.md](COMMUNITY_SECURITY.md)
- [DATABASE_SECURITY.md](DATABASE_SECURITY.md)
- [FILE_UPLOAD_SECURITY.md](FILE_UPLOAD_SECURITY.md)
- [SECURITY_TESTING.md](SECURITY_TESTING.md)
- [INCIDENT_RESPONSE.md](INCIDENT_RESPONSE.md)
- [SECURITY_REMEDIATION_LOG.md](SECURITY_REMEDIATION_LOG.md)
- [FUTURE_SUPABASE_SECURITY.md](FUTURE_SUPABASE_SECURITY.md)
