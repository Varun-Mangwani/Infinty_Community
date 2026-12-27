"use client";

import { useState } from "react";
import InfinityHero from "@/components/InfinityHero/InfinityHero";
import styles from "@/components/InfinityHero/InfinityHero.module.css";
import type { HeroSettings } from "@/lib/heroSettings";

export function HeroAdminClient({ initial }: { initial: HeroSettings }) {
  const [settings, setSettings] = useState<HeroSettings>(initial);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const change =
    (key: keyof HeroSettings) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setSettings((s) => ({ ...s, [key]: Number(e.target.value) }));
      setStatus("Not saved yet");
    };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus("Saving…");
    try {
      const res = await fetch("/api/hero-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as { error?: string };
      setStatus(res.ok ? "Saved" : data.error || "Failed to save");
    } catch {
      setStatus("Could not reach the server");
    } finally {
      setSaving(false);
    }
  };

  return (
    <InfinityHero
      tilt={settings.tilt}
      speed={settings.speed}
      eyebrow="Admin preview"
      headlinePrimary="Hero Sculpture"
      headlineSecondary="Controls"
      description="Drag the sculpture or adjust tilt and rotation speed below. Changes apply to the public homepage immediately after saving."
    >
      <form className={styles.panel} onSubmit={save}>
        <label>
          Tilt
          <input
            type="range"
            min={0}
            max={90}
            value={settings.tilt}
            onChange={change("tilt")}
          />
          <output>{settings.tilt}°</output>
        </label>
        <label>
          Speed
          <input
            type="range"
            min={0}
            max={1.5}
            step={0.05}
            value={settings.speed}
            onChange={change("speed")}
          />
          <output>{settings.speed.toFixed(2)}</output>
        </label>
        <button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </button>
        <span role="status">{status}</span>
      </form>
    </InfinityHero>
  );
}
