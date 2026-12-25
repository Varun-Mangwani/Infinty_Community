# Community & Messaging Security

- **Sender identity**: Always derived from the verified server-side session (`user.id`). Client-supplied `senderId` or `authorId` fields are never accepted.
- **Conversation isolation**: `authorizeConversation()` verifies direct-message participation and project-room membership before both `GET` history and `POST` send.
- **Role restrictions**: `READER` members are blocked from posting discussions or sending messages inside restricted project spaces. `DEVELOPING_MEMBER` can learn, ask questions, post, and claim starter tasks without admin privileges.
- **Spam protection**: Per-user rate limits on posts (`15/min`), messages (`30/min`), and reports (`10/min`).
- **Rendering safety**: React escapes all text by default; zero `dangerouslySetInnerHTML` anywhere in `src/`.
- **Reporting & moderation**: Members can flag posts/messages via `/api/community/reports`. Only `MODERATOR` and `SUPER_ADMIN` can list and resolve reports.
