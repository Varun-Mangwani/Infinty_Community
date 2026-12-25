# Future Supabase Security Checklist

Supabase is **not connected yet**. Complete every item below before enabling Supabase in production.

## Row Level Security (RLS) Matrix
| Table | SELECT | INSERT | UPDATE | DELETE |
| :--- | :--- | :--- | :--- | :--- |
| `User` | Public profile fields only (never email) | Auth trigger only | Self (`auth.uid() = id`) | Self or `SUPER_ADMIN` |
| `Project` | `visibility = 'public'` OR owner/member | Authenticated | Owner / `CO_ADMIN` / `SUPER_ADMIN` | Owner / `SUPER_ADMIN` |
| `ProjectMember` | Public project members or project member | Owner / `CO_ADMIN` | Owner / `CO_ADMIN` | Owner / self leave |
| `EnrollmentRequest` | Applicant OR project manager | Authenticated (`status = 'pending'`) | Manager (approve/reject) / Applicant (withdraw) | Applicant |
| `ProjectTask` | Public project OR member | Staff / `BUG_HUNTER` | Staff / assignee (claim rule) | Staff |
| `CommunityPost` | Public channel OR project access | Authenticated non-`READER` | Author / `MODERATOR` | Author / `MODERATOR` |
| `Conversation` / `Message` | Public channel OR participant/member | Participant (non-`READER`) | Sender / `MODERATOR` | Sender / `MODERATOR` |
| `Notification` | Self (`auth.uid() = userId`) | Server / service role only | Self (`readAt` only) | Self |
| `Report` | `MODERATOR` / `SUPER_ADMIN` | Authenticated | `MODERATOR` / `SUPER_ADMIN` | `SUPER_ADMIN` |

## Key Management
- Use **publishable / anon key** strictly with RLS enabled on **every** table.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` in client bundles or `NEXT_PUBLIC_` variables.
- Keep `GEMINI_API_KEY` server-side only (Edge Function or Next.js Route Handler).
