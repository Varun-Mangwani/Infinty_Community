# File Upload Security

Current local slice accepts **no binary file uploads** (project covers use pre-generated local assets under `public/images/projects/` or validated HTTPS URLs).

- **URL sanitization (`src/lib/storage.ts`)**: Rejects `javascript:`, `data:`, `file:`, and protocol-relative `//` URLs. Permits only single-slash relative paths (`/images/...`) or `https://` URLs.
- **Before enabling user file uploads (future slice)**:
  1. Validate MIME type AND magic-byte file signature server-side.
  2. Reject executables, HTML, and unsanitized SVGs.
  3. Enforce strict max file size limits (e.g., 5 MB images).
  4. Generate random server-side object keys (never use user filenames directly).
  5. Store private attachments in a separate private bucket with signed URLs.
