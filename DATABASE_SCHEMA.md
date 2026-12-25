# Database Schema — Infinity Community

Local development uses **SQLite** via **Prisma ORM** (`prisma/schema.prisma`, file `prisma/dev.db`) as the documented fallback because Docker / PostgreSQL are not installed on the local machine.

All models use normalized primary keys (`cuid`), foreign keys, unique constraints, indexes, and timestamps so transitioning to PostgreSQL / Supabase is straightforward.

## Core Models & Relationships

- **User**: `id`, `email` (unique), `username` (unique), `name`, `passwordHash` (bcrypt), `bio`, `skillsJson`, `location`, `githubHandle`, `websiteUrl`, `role` (`MEMBER` | `MODERATOR` | `SUPER_ADMIN`), `isSeeded`.
- **Session**: Opaque DB-backed sessions with `tokenHash` (SHA-256 of cookie value, unique), `userId`, `expiresAt`. Cascading delete on user removal.
- **Project**: `id`, `slug` (unique), `name`, `monogram`, `tagline`, `description`, `coverImage`, `bannerImage`, `category`, `difficulty`, `status` (`recruiting` | `limited` | `full`), `visibility` (`public` | `private` | `archived`), `maxContributors`, `license`, `contributionPath`, `repoUrl`, `repoDisplay`, `repoConnectionState`, `documentation`, `ownerId`, `isSeeded`.
- **ProjectMember**: Join table with unique `(projectId, userId)`, `role` (`OWNER` | `CO_ADMIN` | `MAINTAINER` | `CONTRIBUTOR`), `focus`.
- **EnrollmentRequest**: Unique `(projectId, userId)`, lifecycle `pending` → `approved` | `rejected` | `withdrawn`, reviewer tracking (`reviewedBy`, `reviewedAt`, `reviewNote`).
- **ProjectTask**: `projectId`, `title`, `description`, `status` (`backlog` | `todo` | `in_progress` | `in_review` | `completed`), `priority`, `dueDate`, `githubIssueUrl`, `createdById`, `assigneeId`, `historyJson`.
- **CommunityCategory** → **CommunityChannel**: 7 seeded channels (`general`, `announcements`, `help-support`, `programming`, `web-development`, `ai-ml`, `project-showcase`).
- **CommunityPost** → **DiscussionReply**: Supports both public channel discussions (`channelId`) and project-scoped discussions (`projectId`), nested replies (`parentId`), pinned state, edited marker.
- **Conversation** → **ConversationMember** → **Message**: Unified messaging model supporting `channel` (public), `project` (restricted to approved members/admins), and `direct` (restricted to participants). Tracks `lastReadAt`, `isEdited`, `isDeleted`.
- **Notification**: Persistent per-user alerts (`enrollment_request`, `enrollment_decision`, `mention`, `direct_message`, `task_assigned`, `task_status`, `announcement`, `project_chat`) with `readAt` timestamp and destination `link`.
- **Announcement**: Project owner announcements notifying all members.
- **Report**: Moderation reports targeting a post or message (`open` | `reviewed` | `resolved` | `dismissed`).
- **ActivityEvent**: Persistent project/platform timeline log.

## Common Commands

```bash
npm run db:generate   # Generate Prisma Client
npm run db:push       # Sync schema to local SQLite dev.db
npm run db:seed       # Seed demo accounts, 8 projects, 7 channels, chats, tasks
npm run db:reset      # Drop, recreate, and re-seed local database
```
