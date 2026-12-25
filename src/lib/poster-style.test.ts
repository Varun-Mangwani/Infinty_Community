import { describe, expect, it } from "vitest";
import {
  buildPosterFontRef,
  getPosterFontNames,
  getPosterStyle,
  parsePosterFontRef,
} from "@/lib/poster-style";
import { sanitizeImageReference } from "@/lib/storage";

describe("calligraphic poster fonts & manual selection", () => {
  it("builds and parses safe poster:<FontName> references", () => {
    expect(buildPosterFontRef("Pinyon")).toBe("poster:Pinyon");
    expect(parsePosterFontRef("poster:Playfair")).toBe("Playfair");
    expect(parsePosterFontRef("poster:UnknownFont")).toBeNull();
    expect(sanitizeImageReference("poster:Cinzel")).toBe("poster:Cinzel");
  });

  it("honors explicit user-selected font and still cycles automatically otherwise", () => {
    const chosen = getPosterStyle("project-ai-on", 0, "Pinyon");
    expect(chosen.styleName).toBe("Pinyon");

    const fonts = getPosterFontNames();
    const seen = new Set<string>();
    for (let i = 0; i < fonts.length; i += 1) {
      seen.add(getPosterStyle("same-name", i).styleName);
    }
    expect(seen.size).toBe(fonts.length);
  });
});
