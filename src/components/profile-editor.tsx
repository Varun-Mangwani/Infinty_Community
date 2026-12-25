"use client";

import { useState } from "react";
import { AiAssistPanel } from "@/components/ai-assist-panel";
import { ImageUploadField } from "@/components/image-upload-field";

export function ProfileEditor({
  initial,
}: {
  initial: {
    name: string;
    bio: string;
    location: string;
    githubHandle: string;
    websiteUrl: string;
    avatarUrl: string;
    skills: string[];
  };
}) {
  const [name, setName] = useState(initial.name);
  const [bio, setBio] = useState(initial.bio);
  const [location, setLocation] = useState(initial.location);
  const [githubHandle, setGithubHandle] = useState(initial.githubHandle);
  const [websiteUrl, setWebsiteUrl] = useState(initial.websiteUrl);
  const [avatarUrl, setAvatarUrl] = useState(initial.avatarUrl);
  const [skillsText, setSkillsText] = useState(initial.skills.join(", "));
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const skills = skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          bio,
          location,
          githubHandle,
          websiteUrl,
          avatarUrl,
          skills,
        }),
      });
      const data = await res.json();
      setStatus(res.ok ? "Profile saved." : data.error || "Unable to save profile.");
    } catch {
      setStatus("Network error.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="max-w-2xl space-y-4 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-6"
    >
      {status && (
        <div className="rounded-sm border border-[#52525B] bg-[#111111] px-3 py-2 text-xs text-white">
          {status}
        </div>
      )}
      <AiAssistPanel<{ bio: string; skills: string[] }>
        mode="profile"
        label="Draft bio & skills with AI"
        placeholder="Summarize your background, what you enjoy building, and languages/tools you use..."
        onApply={(draft) => {
          setBio(draft.bio);
          if (draft.skills.length > 0) {
            setSkillsText(draft.skills.join(", "));
          }
        }}
      />
      <ImageUploadField
        label="Profile photo"
        value={avatarUrl}
        onChange={setAvatarUrl}
        aspectClass="aspect-square max-w-[180px]"
        hint="Square JPEG, PNG, or WebP · Max 4 MB"
      />
      <div>
        <label className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase">
          Display name
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 text-xs text-white focus:border-white focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase">
          Bio
        </label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full rounded-sm border border-[#27272A] bg-[#050505] p-3 text-xs text-white focus:border-white focus:outline-none"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase">
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 text-xs text-white focus:border-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase">
            GitHub handle
          </label>
          <input
            type="text"
            value={githubHandle}
            onChange={(e) => setGithubHandle(e.target.value)}
            className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 font-mono text-xs text-white focus:border-white focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase">
          Website URL
        </label>
        <input
          type="url"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
          placeholder="https://"
          className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 font-mono text-xs text-white focus:border-white focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase">
          Skills (comma-separated)
        </label>
        <input
          type="text"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 text-xs text-white focus:border-white focus:outline-none"
        />
      </div>
      <div className="pt-2">
        <button
          type="submit"
          disabled={saving}
          className="h-9 rounded-sm border border-white bg-white px-5 text-xs font-medium text-black hover:bg-transparent hover:text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save profile"}
        </button>
      </div>
    </form>
  );
}
