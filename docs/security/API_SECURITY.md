# API Security Inventory

| Route | Method | Auth | Rate Limit | Validation | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/auth/register` | POST | Public | 5 / 15m (IP) | `registerSchema` | Uniqueness checks, bcrypt hash |
| `/api/auth/login` | POST | Public | 10 / 5m (IP+id) | `loginSchema` | Generic error on failure |
| `/api/auth/logout` | POST | Optional | — | — | Deletes DB session row |
| `/api/auth/me` | GET | Optional | — | — | Explicit field allow-list |
| `/api/profile` | PATCH | Required | — | `profileUpdateSchema` | Self-only update |
| `/api/projects` | GET/POST | Public / Required | — | `projectInputSchema` | Public only on GET |
| `/api/projects/[id]` | GET/PATCH/DELETE | Scoped / Owner+ | — | `projectInputSchema` | Private check on GET |
| `/api/projects/[id]/enroll` | POST | Required | — | `enrollmentCreateSchema` | Duplicate & capacity guard |
| `/api/enrollments/[id]` | PATCH | Owner / Applicant | — | `enrollmentDecisionSchema` | Transactional approve |
| `/api/projects/[id]/tasks` | GET/POST | Scoped / Staff+BugHunter | — | `taskCreateSchema` | Private check on GET |
| `/api/tasks/[id]` | PATCH/DELETE | Assignee/Staff / Staff | — | `taskUpdateSchema` | Claim rules enforced |
| `/api/projects/[id]/announcements` | GET/POST | Scoped / Manager | — | `announcementCreateSchema` | Private check on GET |
| `/api/community/posts` | GET/POST | Public / Required | 15 / min (user) | `postCreateSchema` | Private project check |
| `/api/community/posts/[id]` | PATCH/DELETE | Author / Mod | — | `postCreateSchema` | Ownership check |
| `/api/community/posts/[id]/replies` | GET/POST | Public / Required | — | `replyCreateSchema` | Mention notifications |
| `/api/community/reports` | GET/POST/PATCH | Mod / Required / Mod | 10 / min (user) | `reportCreateSchema` | Mod-only listing |
| `/api/conversations` | GET/POST | Required | — | `directConversationSchema` | Participant scoped |
| `/api/conversations/[id]/messages` | GET/POST | Scoped / Member | 30 / min (user) | `messageCreateSchema` | Strict room isolation |
| `/api/messages/[id]` | PATCH/DELETE | Sender / Mod | — | `messageCreateSchema` | Soft delete |
| `/api/notifications` | GET/PATCH | Required | — | Inline checks | Self-only scope |
| `/api/ai/generate` | POST | Required | 10/m & 60/h (user) | `aiRequestSchema` | Server-side Gemini only |
