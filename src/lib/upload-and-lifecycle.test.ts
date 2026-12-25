import { describe, expect, it } from "vitest";
import { detectImageFormatByMagicBytes } from "@/lib/upload-validation";
import { getRunningLanguages } from "@/lib/projects";
import { DEMO_PROJECTS } from "@/data/projects";

describe("image upload magic-byte security validation", () => {
  it("accepts valid JPEG, PNG, and WebP headers", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);

    expect(detectImageFormatByMagicBytes(jpeg)).toBe("jpeg");
    expect(detectImageFormatByMagicBytes(png)).toBe("png");
    expect(detectImageFormatByMagicBytes(webp)).toBe("webp");
  });

  it("rejects SVG, HTML, and spoofed files", () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    const html = new TextEncoder().encode("<html><script>alert(1)</script></html>");
    const short = new Uint8Array([0xff, 0xd8]);

    expect(detectImageFormatByMagicBytes(svg)).toBeNull();
    expect(detectImageFormatByMagicBytes(html)).toBeNull();
    expect(detectImageFormatByMagicBytes(short)).toBeNull();
  });
});

describe("getRunningLanguages", () => {
  it("returns only languages/technologies from currently running projects", () => {
    const subset = [
      { ...DEMO_PROJECTS[0], lifecycleStatus: "running" as const, techStack: ["TypeScript", "Node.js"] },
      { ...DEMO_PROJECTS[1], lifecycleStatus: "draft" as const, techStack: ["RustOnlyDraft"] },
      { ...DEMO_PROJECTS[2], lifecycleStatus: "done" as const, techStack: ["GoOnlyDone"] },
    ];

    const languages = getRunningLanguages(subset);
    expect(languages).toEqual(["Node.js", "TypeScript"]);
    expect(languages).not.toContain("RustOnlyDraft");
    expect(languages).not.toContain("GoOnlyDone");
  });
});
