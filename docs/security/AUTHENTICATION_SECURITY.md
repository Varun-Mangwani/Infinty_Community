# Authentication Security

- **Password hashing**: `bcryptjs` (10 rounds) in `src/lib/auth.ts`. Never stored or logged in plaintext.
- **Session storage**: Opaque 256-bit random token (`crypto.randomBytes(32)`) stored **only as SHA-256 hash** in `Session.tokenHash`.
- **Cookie attributes**: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` when `SESSION_SECURE="true"` (production HTTPS).
- **Expiration & revocation**: 14-day TTL; expired sessions are deleted on lookup. Logout immediately deletes the DB session row and clears the cookie.
- **Brute-force protection**: Sliding-window rate limiting on `/api/auth/login` (10 attempts / 5 min per IP + identifier) and `/api/auth/register` (5 attempts / 15 min per IP).
- **Account enumeration**: Login returns generic `"Invalid credentials."` for both unknown accounts and wrong passwords.
- **Redirect validation**: `isSafeRedirectPath()` prevents protocol-relative (`//`) and external redirects after login.
