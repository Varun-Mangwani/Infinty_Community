# Database Security

- **ORM**: Prisma ORM with parameterized queries everywhere. Zero raw SQL (`$queryRaw`, `$executeRaw`) in `src/`.
- **Constraints**: Unique constraints on `User.email`, `User.username`, `Session.tokenHash`, `Project.slug`, `ProjectMember(projectId, userId)`, `EnrollmentRequest(projectId, userId)`, and `ConversationMember(conversationId, userId)`.
- **Transactions**: Enrollment approvals execute inside `db.$transaction` checking current roster count against `maxContributors` to prevent race-condition capacity overflow.
- **Field allow-lists**: Public endpoints select explicit non-sensitive fields; `passwordHash` and `tokenHash` are never returned to clients.
- **Git hygiene**: `prisma/*.db` and `prisma/*.db-journal` are excluded in `.gitignore`.
