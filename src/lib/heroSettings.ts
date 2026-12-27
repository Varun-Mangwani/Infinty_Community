// Server only. Uses Upstash / Vercel KV when its env vars exist, otherwise a local JSON file.
import { promises as fs } from "fs";
import path from "path";

export interface HeroSettings {
  tilt: number;
  speed: number;
}

export const DEFAULTS: HeroSettings = { tilt: 45, speed: 0.35 };
const KEY = "infinity-hero-settings";
const FILE = path.join(process.cwd(), "data", "hero-settings.json");

const clamp = (v: unknown, min: number, max: number, fallback: number): number =>
  typeof v === "number" && Number.isFinite(v)
    ? Math.min(max, Math.max(min, v))
    : fallback;

export const clean = (s: Partial<HeroSettings> | null | undefined): HeroSettings => ({
  tilt: clamp(s?.tilt, 0, 90, DEFAULTS.tilt),
  speed: clamp(s?.speed, 0, 1.5, DEFAULTS.speed),
});

async function kv(command: string[]): Promise<string | null> {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error("KV env vars are not configured");

  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KV request failed: ${res.status}`);
  const data = (await res.json()) as { result: string | null };
  return data.result;
}

export async function readSettings(): Promise<HeroSettings> {
  try {
    const raw =
      process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
        ? await kv(["GET", KEY])
        : await fs.readFile(FILE, "utf8");
    if (!raw) return DEFAULTS;
    return clean(JSON.parse(raw) as Partial<HeroSettings>);
  } catch {
    return DEFAULTS;
  }
}

export async function writeSettings(
  input: Partial<HeroSettings>,
): Promise<HeroSettings> {
  const value = clean(input);
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    await kv(["SET", KEY, JSON.stringify(value)]);
  } else {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(value, null, 2));
  }
  return value;
}
