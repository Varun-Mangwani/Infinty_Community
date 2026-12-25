import crypto from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const IMAGE_MODELS = ["gemini-2.5-flash-image", "gemini-2.0-flash-exp-image-generation"];

const posterReqSchema = z.object({
  projectName: z.string().trim().min(2).max(80),
  description: z.string().trim().max(400).optional().default(""),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to generate a poster image." },
      { status: 401 },
    );
  }

  const rate = checkRateLimit(`ai:poster:${user.id}`, 5, 5 * 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Poster generation limit reached. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured." },
      { status: 503 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = posterReqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a project name first (at least 2 characters)." },
      { status: 400 },
    );
  }

  const prompt = `Create a minimal, ultra-high-contrast black and white monochrome architectural abstract poster background inspired by "${parsed.data.projectName}"${parsed.data.description ? ` (${parsed.data.description})` : ""}. Near-black #050505 background, crisp silver/white geometric light lines, zero text, zero letters, zero logos, zero color. Editorial developer platform aesthetic.`;

  let lastStatus = 503;
  for (const model of IMAGE_MODELS) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(25_000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ["IMAGE"] },
        }),
      });

      lastStatus = res.status;
      if (!res.ok) continue;

      const data = await res.json();
      const parts: Array<{ inlineData?: { mimeType?: string; data?: string } }> =
        data?.candidates?.[0]?.content?.parts ?? [];
      const imgPart = parts.find((p) => p.inlineData?.data);
      if (!imgPart?.inlineData?.data) continue;

      const mime = imgPart.inlineData.mimeType || "image/png";
      const ext = mime.includes("jpeg") ? ".jpg" : mime.includes("webp") ? ".webp" : ".png";
      const buffer = Buffer.from(imgPart.inlineData.data, "base64");
      const filename = `${crypto.randomUUID()}${ext}`;

      await mkdir(UPLOAD_DIR, { recursive: true });
      await writeFile(path.join(UPLOAD_DIR, filename), buffer);

      return NextResponse.json({ url: `/uploads/${filename}`, model }, { status: 201 });
    } catch {
      continue;
    }
  }

  return NextResponse.json(
    {
      error:
        lastStatus === 429
          ? "Gemini image quota is unavailable on this key right now. Use a calligraphic poster font below or upload an image."
          : "Gemini image generation is not enabled on this API key tier. You can choose a calligraphic font poster below or upload your own image.",
    },
    { status: 503 },
  );
}
