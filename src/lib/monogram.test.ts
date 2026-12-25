import { describe, expect, it } from "vitest";
import { generateMonogram, getInitials } from "@/lib/monogram";

describe("smart monogram generator", () => {
  it("strips filler words like Project and builds initials", () => {
    expect(generateMonogram("Project AI On")).toBe("AO");
    expect(generateMonogram("The Open Grid")).toBe("GR");
    expect(generateMonogram("TraceGrid CLI")).toBe("TC");
  });

  it("handles camelCase single words and fallbacks cleanly", () => {
    expect(generateMonogram("Project InOS")).toBe("IO");
    expect(generateMonogram("Infinity")).toBe("IN");
    expect(generateMonogram("   ")).toBe("∞");
  });

  it("generates user avatar initials", () => {
    expect(getInitials("Varun Mangwani")).toBe("VM");
    expect(getInitials("Veer")).toBe("VE");
    expect(getInitials("")).toBe("∞");
  });
});
