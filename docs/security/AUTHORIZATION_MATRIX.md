# Authorization Matrix & Community Role Rules

All roles and capability checks are enforced **server-side** in `src/lib/permissions.ts`. Client-side UI hiding is never treated as authorization.

## Global Platform Roles
| Role | Tier | Description |
| :--- | :--- | :--- |
| `SUPER_ADMIN` | Power | Full platform governance, user/role management, moderation, and override access. |
| `MODERATOR` | Admin | Community report review, content moderation across public channels, and safety enforcement. |
| `MEMBER` | Member | Standard authenticated developer account (can create projects, request enrollment, post, message). |
| `GUEST` | Public | Unauthenticated visitor (read-only access to public projects, public profiles, and public community threads). |

## Project & Community Specialist Roles
| Role | Tier | Description & Rules |
| :--- | :--- | :--- |
| `OWNER` | Power (Project) | Full project control: edit, archive, delete, approve/reject enrollments, assign roles, manage tasks, announcements, and channels. |
| `CO_ADMIN` | Admin (Project) | Manage project details, enrollments, tasks, announcements, and moderate project discussions. Cannot delete project owned by another user. |
| `MAINTAINER` | Admin (Project) | Create/update tasks, manage workflow status, review PRs/code, moderate project discussions. |
| `DEVELOPER_MEMBER` | Developer | Full contributor access: participate in discussions & project chat, claim/update assigned tasks, submit code via fork + PR. |
| `SYNTAXER` | Specialist | Code quality, lint, formatting, and style review specialist. Can review/comment on code tasks and discussions; cannot change enrollment/roles. |
| `BUG_HUNTER` | Specialist | QA, reproduction, security reporting, and issue triage specialist. Can create bug/triage tasks and file reports; cannot manage roles or project settings. |
| `DEVELOPING_MEMBER` | Onboarding | Newly joined member currently learning the codebase. Can read workspace, ask questions, post in discussions/chat, and claim `beginner`/`todo` starter tasks. Cannot delete content, approve enrollments, or modify project settings. |
| `READER` | Observer | Read-only observer inside a project or channel. Can view permitted content and documentation, **cannot** post, send messages, edit tasks, or manage members. |

## Core Rule
- Enrollment state and GitHub repository write permissions are **strictly separate**. Joining any role never automatically grants GitHub write access.
