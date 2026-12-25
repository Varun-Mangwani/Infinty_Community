import { z } from "zod";

const DEFAULT_MODEL = "gemini-flash-lite-latest";
const FALLBACK_MODELS = [
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-3.1-flash-lite",
  "gemini-3-flash-preview",
];
const REQUEST_TIMEOUT_MS = 20_000;

export class GeminiNotConfiguredError extends Error {
  constructor() {
    super(
      "GEMINI_API_KEY is not configured. Add your free Gemini API key to .env and restart the server.",
    );
    this.name = "GeminiNotConfiguredError";
  }
}

export class GeminiUpstreamError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.name = "GeminiUpstreamError";
    this.status = status;
  }
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function getGeminiModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

/**
 * Strips accidental markdown code fences if a model wraps JSON output.
 */
export function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

function getModelCandidates(): string[] {
  const primary = getGeminiModelName();
  return [primary, ...FALLBACK_MODELS.filter((m) => m !== primary)];
}

export async function generateStructuredJson<T>(options: {
  systemInstruction: string;
  userPrompt: string;
  schema: z.ZodType<T>;
}): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiNotConfiguredError();
  }

  const candidates = getModelCandidates();
  let lastError: GeminiUpstreamError | null = null;

  for (const model of candidates) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    let res: Response;
    try {
      res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: options.systemInstruction }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: options.userPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 2048,
            responseMimeType: "application/json",
          },
        }),
      });
    } catch (err) {
      if (err instanceof Error && err.name === "TimeoutError") {
        lastError = new GeminiUpstreamError(
          "AI request timed out. Please try again.",
          504,
        );
        continue;
      }
      lastError = new GeminiUpstreamError("Unable to reach Gemini API.", 502);
      continue;
    }

    // Retry next model on transient overload (503), quota spike (429), or retired alias (404)
    if (res.status === 503 || res.status === 429 || res.status === 404) {
      lastError = new GeminiUpstreamError(
        res.status === 429
          ? "Gemini free-tier quota exceeded. Wait a moment and try again."
          : res.status === 503
            ? "Gemini model is temporarily experiencing high demand. Please retry."
            : `Configured model (${model}) is unavailable.`,
        res.status,
      );
      continue;
    }

    if (!res.ok) {
      throw new GeminiUpstreamError(
        `Gemini API returned an error (HTTP ${res.status}). Check your GEMINI_API_KEY configuration.`,
        res.status >= 400 && res.status < 500 ? 400 : 502,
      );
    }

    const data = await res.json();
    const parts: Array<{ text?: string; thought?: boolean }> =
      data?.candidates?.[0]?.content?.parts ?? [];
    const text = parts
      .filter((p) => !p.thought && typeof p.text === "string")
      .map((p) => p.text)
      .join("")
      .trim();

    if (!text) {
      lastError = new GeminiUpstreamError("Gemini returned an empty response.", 502);
      continue;
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(extractJsonString(text));
    } catch {
      lastError = new GeminiUpstreamError(
        "Gemini returned malformed JSON. Please refine your prompt and retry.",
        502,
      );
      continue;
    }

    const validated = options.schema.safeParse(parsedJson);
    if (!validated.success) {
      lastError = new GeminiUpstreamError(
        "AI output did not match the expected structure. Please try again.",
        502,
      );
      continue;
    }

    return validated.data;
  }

  throw (
    lastError ??
    new GeminiUpstreamError("All configured Gemini models are unavailable.", 503)
  );
}
