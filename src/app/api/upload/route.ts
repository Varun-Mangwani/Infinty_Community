import crypto from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  detectImageFormatByMagicBytes,
  extensionForImageFormat,
  MAX_IMAGE_UPLOAD_BYTES,
} from "@/lib/upload-validation";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to upload images." },
      { status: 401 },
    );
  }

  const rate = checkRateLimit(`upload:${user.id}`, 15, 5 * 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Upload limit reached. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload payload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Select an image file to upload." }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Image must be between 1 byte and 4 MB." },
      { status: 400 },
    );
  }

  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
    )
  ) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, and WebP images are allowed (SVG is rejected for safety)." },
      { status: 400 },
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const detected = detectImageFormatByMagicBytes(bytes);

  if (!detected) {
    return NextResponse.json(
      { error: "File contents do not match a valid JPEG, PNG, or WebP image." },
      { status: 400 },
    );
  }

  // Generate unpredictable server-side filename to prevent path traversal & collisions
  const filename = `${crypto.randomUUID()}${extensionForImageFormat(detected)}`;
  const targetPath = path.join(UPLOAD_DIR, filename);

  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(targetPath, Buffer.from(bytes));

  return NextResponse.json(
    {
      url: `/uploads/${filename}`,
      format: detected,
      size: file.size,
    },
    { status: 201 },
  );
}
