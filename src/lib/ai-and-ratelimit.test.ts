import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimitsForTests } from "@/lib/rate-limit";
import { extractJsonString } from "@/lib/gemini";

describe("rate limiter", () => {
  beforeEach(() => {
    resetRateLimitsForTests();
  });

  it("allows requests within window and blocks when limit exceeded", () => {
    const t0 = 1_000_000;
    const first = checkRateLimit("user:1", 2, 60_000, t0);
    const second = checkRateLimit("user:1", 2, 60_000, t0 + 1000);
    const blocked = checkRateLimit("user:1", 2, 60_000, t0 + 2000);

    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Separate user bucket is unaffected
    const otherUser = checkRateLimit("user:2", 2, 60_000, t0 + 2000);
    expect(otherUser.allowed).toBe(true);

    // Window slides forward and allows again
    const afterWindow = checkRateLimit("user:1", 2, 60_000, t0 + 61_000);
    expect(afterWindow.allowed).toBe(true);
  });
});

describe("gemini json extraction", () => {
  it("strips markdown json fences cleanly", () => {
    const wrapped = '```json\n{"title":"Hello","body":"World"}\n```';
    expect(extractJsonString(wrapped)).toBe('{"title":"Hello","body":"World"}');
  });

  it("returns raw json when unfenced", () => {
    const raw = '{"title":"Direct"}';
    expect(extractJsonString(raw)).toBe(raw);
  });
});
