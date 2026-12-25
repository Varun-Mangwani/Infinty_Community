import { describe, expect, it } from "vitest";
import { formatBinaryCoderId } from "@/lib/coder-id";

describe("binary coder IDs", () => {
  it("formats sequential user numbers in 5-bit+ binary", () => {
    expect(formatBinaryCoderId(1)).toBe("coder@00001");
    expect(formatBinaryCoderId(2)).toBe("coder@00010");
    expect(formatBinaryCoderId(3)).toBe("coder@00011");
    expect(formatBinaryCoderId(4)).toBe("coder@00100");
    expect(formatBinaryCoderId(32)).toBe("coder@100000");
  });
});
