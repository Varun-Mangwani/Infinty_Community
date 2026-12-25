# Gemini API Security

- **Server-side secret only**: `GEMINI_API_KEY` lives exclusively in `.env` and is read only inside `src/lib/gemini.ts`. Never prefixed with `NEXT_PUBLIC_`.
- **No chat or team access**: `/api/ai/generate` accepts strictly `mode: "project" | "post" | "task" | "profile"`. Chat rooms, direct messages, and team/member endpoints have zero AI integration.
- **Model**: Configured via `GEMINI_MODEL` (`gemini-flash-lite-latest` default after live check confirmed `2.0-flash` and `2.5-flash` return HTTP 404 for this key).
- **Rate limiting & quotas**: 10 requests/min and 60 requests/hr per authenticated user (`HTTP 429` + `Retry-After`).
- **Bounds & timeouts**: Prompt capped at 10–2000 chars, context 400 chars, `maxOutputTokens: 1400`, 20s `AbortSignal.timeout`.
- **Prompt injection defense**: System instructions treat user text strictly as drafting data; responses are parsed as JSON and validated with Zod schemas before populating editable form fields (human-in-the-loop review before saving). Zero AI tool/function calling is enabled.
- **Safe errors**: Upstream errors never echo the API key or raw secret payloads.
