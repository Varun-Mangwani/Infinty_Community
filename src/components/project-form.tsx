"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { slugify } from "@/lib/validators";
import { AiAssistPanel } from "@/components/ai-assist-panel";
import { ImageUploadField } from "@/components/image-upload-field";
import { ProjectCover } from "@/components/project-cover";
import { generateMonogram } from "@/lib/monogram";
import {
  buildPosterFontRef,
  parsePosterFontRef,
  POSTER_FONTS,
} from "@/lib/poster-style";
import { Sparkles } from "lucide-react";

interface GeneratedProjectDraft {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category: string;
  difficulty: string;
  status: string;
  maxContributors: number;
  license: string;
  techStack: string[];
  skills: string[];
  goals: string[];
  setupSteps: string[];
  documentation: string;
}

export interface ProjectFormValues {
  id?: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category: string;
  difficulty: string;
  status: string;
  lifecycleStatus: string;
  visibility: string;
  maxContributors: number;
  license: string;
  repoUrl: string;
  coverImage: string;
  techStackText: string;
  skillsText: string;
  goalsText: string;
  setupStepsText: string;
  documentation: string;
}

const DEFAULT_VALUES: ProjectFormValues = {
  name: "",
  slug: "",
  tagline: "",
  description: "",
  category: "Developer Tools",
  difficulty: "beginner",
  status: "recruiting",
  lifecycleStatus: "running",
  visibility: "public",
  maxContributors: 6,
  license: "MIT",
  repoUrl: "",
  coverImage: "/images/projects/tracegrid-cli.jpg",
  techStackText: "TypeScript, Next.js",
  skillsText: "Documentation, Testing",
  goalsText: "",
  setupStepsText: "",
  documentation: "",
};

export function ProjectForm({
  initial,
  mode,
}: {
  initial?: Partial<ProjectFormValues>;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProjectFormValues>({
    ...DEFAULT_VALUES,
    ...initial,
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [generatingPoster, setGeneratingPoster] = useState(false);
  const [posterError, setPosterError] = useState<string | null>(null);

  const activePosterFont = parsePosterFontRef(form.coverImage) ?? "Pinyon";

  async function handleGeneratePoster() {
    setPosterError(null);
    if (form.name.trim().length < 2) {
      setPosterError("Enter your project name before generating a poster.");
      return;
    }
    setGeneratingPoster(true);
    try {
      const res = await fetch("/api/ai/poster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName: form.name.trim(),
          description: form.tagline.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPosterError(data.error || "Unable to generate poster right now.");
        return;
      }
      setForm((prev) => ({ ...prev, coverImage: data.url }));
    } catch {
      setPosterError("Network error while generating poster.");
    } finally {
      setGeneratingPoster(false);
    }
  }

  const splitComma = (text: string) =>
    text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const splitLines = (text: string) =>
    text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug || slugify(form.name),
        tagline: form.tagline,
        description: form.description,
        category: form.category,
        difficulty: form.difficulty,
        status: form.status,
        lifecycleStatus: form.lifecycleStatus,
        visibility: form.visibility,
        maxContributors: Number(form.maxContributors),
        license: form.license,
        repoUrl: form.repoUrl,
        coverImage: form.coverImage,
        bannerImage: form.coverImage,
        techStack: splitComma(form.techStackText),
        skills: splitComma(form.skillsText),
        goals: splitLines(form.goalsText),
        setupSteps: splitLines(form.setupStepsText),
        documentation: form.documentation,
      };

      const url =
        mode === "edit" && form.id
          ? `/api/projects/${form.id}`
          : "/api/projects";
      const res = await fetch(url, {
        method: mode === "edit" ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstDetail = data.details
          ? Object.values(data.details).flat()[0]
          : null;
        setError(String(firstDetail || data.error || "Unable to save project."));
        return;
      }

      const targetSlug = data.project?.slug ?? form.slug;
      router.push(`/projects/${targetSlug}`);
      router.refresh();
    } catch {
      setError("Network error while saving project.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-6 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-6"
    >
      {error && (
        <div
          role="alert"
          className="rounded-sm border border-[#52525B] bg-[#111111] px-4 py-2.5 text-xs text-white"
        >
          {error}
        </div>
      )}

      <AiAssistPanel<GeneratedProjectDraft>
        mode="project"
        label="Draft project with AI"
        defaultOpen={mode === "create"}
        placeholder="Describe your project idea, target users, tech stack, and goals. AI will auto-fill the form and select category, difficulty, and contributor settings."
        onApply={(draft) => {
          setForm((prev) => ({
            ...prev,
            name: draft.name || prev.name,
            slug: mode === "create" ? draft.slug || slugify(draft.name) : prev.slug,
            tagline: draft.tagline || prev.tagline,
            description: draft.description || prev.description,
            category: draft.category || prev.category,
            difficulty: draft.difficulty || prev.difficulty,
            status: draft.status || prev.status,
            maxContributors: draft.maxContributors || prev.maxContributors,
            license: draft.license || prev.license,
            techStackText: draft.techStack.join(", ") || prev.techStackText,
            skillsText: draft.skills.join(", ") || prev.skillsText,
            goalsText: draft.goals.join("\n") || prev.goalsText,
            setupStepsText: draft.setupSteps.join("\n") || prev.setupStepsText,
            documentation: draft.documentation || prev.documentation,
          }));
        }}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Project name">
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => {
              const name = e.target.value;
              setForm((prev) => ({
                ...prev,
                name,
                slug: mode === "create" ? slugify(name) : prev.slug,
              }));
            }}
            className={inputCls}
            placeholder="Monolith CLI"
          />
        </Field>
        <Field label="URL slug">
          <input
            type="text"
            required
            disabled={mode === "edit"}
            value={form.slug}
            onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
            className={`${inputCls} font-mono disabled:opacity-50`}
            placeholder="monolith-cli"
          />
        </Field>
      </div>

      <Field label="Short tagline">
        <input
          type="text"
          required
          value={form.tagline}
          onChange={(e) => setForm((prev) => ({ ...prev, tagline: e.target.value }))}
          className={inputCls}
          placeholder="Concise one-line summary shown in project cards."
        />
      </Field>

      <Field label="Full project overview">
        <textarea
          required
          rows={4}
          value={form.description}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, description: e.target.value }))
          }
          className={textareaCls}
          placeholder="Explain the problem, scope, and what contributors will build..."
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Field label="Category">
          <select
            value={form.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
            className={inputCls}
          >
            {[
              "Developer Tools",
              "Civic Data",
              "Education",
              "Accessibility",
              "Climate",
              "Infrastructure",
              "Security",
            ].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Difficulty">
          <select
            value={form.difficulty}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, difficulty: e.target.value }))
            }
            className={inputCls}
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </Field>
        <Field label="Recruitment status">
          <select
            value={form.status}
            onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
            className={inputCls}
          >
            <option value="recruiting">Open</option>
            <option value="limited">Limited</option>
            <option value="full">Full</option>
          </select>
        </Field>
        <Field label="Max contributors">
          <input
            type="number"
            min={1}
            max={200}
            value={form.maxContributors}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                maxContributors: Number(e.target.value),
              }))
            }
            className={inputCls}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Project stage">
          <select
            value={form.lifecycleStatus}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, lifecycleStatus: e.target.value }))
            }
            className={inputCls}
          >
            <option value="draft">Draft</option>
            <option value="running">Running</option>
            <option value="done">Marked Done</option>
          </select>
        </Field>
        <Field label="Visibility">
          <select
            value={form.visibility}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, visibility: e.target.value }))
            }
            className={inputCls}
          >
            <option value="public">Public</option>
            <option value="private">Private</option>
            <option value="archived">Archived</option>
          </select>
        </Field>
        <Field label="License">
          <input
            type="text"
            value={form.license}
            onChange={(e) => setForm((prev) => ({ ...prev, license: e.target.value }))}
            className={inputCls}
          />
        </Field>
      </div>

      <Field label="GitHub repository URL (optional)">
        <input
          type="url"
          value={form.repoUrl}
          onChange={(e) => setForm((prev) => ({ ...prev, repoUrl: e.target.value }))}
          className={`${inputCls} font-mono`}
          placeholder="https://github.com/org/repo"
        />
      </Field>

      <ImageUploadField
        label="Project cover & banner"
        value={form.coverImage.startsWith("poster:") ? "" : form.coverImage}
        onChange={(url) => setForm((prev) => ({ ...prev, coverImage: url }))}
      />

      <div className="space-y-4 rounded-sm border border-[#27272A] bg-[#050505] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-white">
              Calligraphic name poster &amp; AI cover generator
            </p>
            <p className="text-[11px] text-[#71717A]">
              When no image is uploaded, your full project name displays centered in the font you select below.
            </p>
          </div>
          <button
            type="button"
            disabled={generatingPoster}
            onClick={() => void handleGeneratePoster()}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-white bg-white px-3 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {generatingPoster ? "Generating..." : "Generate poster with AI"}
          </button>
        </div>

        {posterError && (
          <p role="alert" className="rounded-sm border border-[#52525B] bg-[#111111] px-3 py-2 text-xs text-white">
            {posterError}
          </p>
        )}

        {/* Live centered calligraphic poster preview */}
        <div className="overflow-hidden rounded-sm border border-[#27272A]">
          <ProjectCover
            src={form.coverImage}
            alt={form.name || "Project poster preview"}
            monogram={generateMonogram(form.name)}
            title={form.name || "Project Name"}
            seed={form.slug || form.name}
            aspectClass="aspect-[16/7]"
          />
        </div>

        {/* Calligraphic font picker */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] text-[#71717A] uppercase">
            Poster font:
          </span>
          {POSTER_FONTS.map((font) => {
            const ref = buildPosterFontRef(font.name);
            const selected =
              form.coverImage === ref ||
              (!form.coverImage && activePosterFont === font.name);
            return (
              <button
                key={font.name}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, coverImage: ref }))}
                style={{ fontFamily: font.fontFamily }}
                className={`rounded-sm border px-2.5 py-1 text-xs transition-colors ${
                  selected
                    ? "border-white bg-white text-black"
                    : "border-[#27272A] bg-[#0A0A0A] text-[#D4D4D8] hover:border-[#52525B] hover:text-white"
                }`}
              >
                {font.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Technologies (comma-separated)">
          <input
            type="text"
            value={form.techStackText}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, techStackText: e.target.value }))
            }
            className={inputCls}
          />
        </Field>
        <Field label="Required skills (comma-separated)">
          <input
            type="text"
            value={form.skillsText}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, skillsText: e.target.value }))
            }
            className={inputCls}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Objectives (one per line)">
          <textarea
            rows={3}
            value={form.goalsText}
            onChange={(e) => setForm((prev) => ({ ...prev, goalsText: e.target.value }))}
            className={textareaCls}
          />
        </Field>
        <Field label="Getting started steps (one per line)">
          <textarea
            rows={3}
            value={form.setupStepsText}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, setupStepsText: e.target.value }))
            }
            className={textareaCls}
          />
        </Field>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-[#27272A] pt-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="h-9 rounded-sm border border-[#27272A] px-4 text-xs text-[#A1A1AA] hover:text-white"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="h-9 rounded-sm border border-white bg-white px-5 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white disabled:opacity-50"
        >
          {saving
            ? "Saving..."
            : mode === "edit"
              ? "Save changes"
              : "Publish project"}
        </button>
      </div>
    </form>
  );
}

const inputCls =
  "h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 text-xs text-white placeholder-[#71717A] focus:border-white focus:outline-none";

const textareaCls =
  "w-full rounded-sm border border-[#27272A] bg-[#050505] p-3 text-xs leading-relaxed text-white placeholder-[#71717A] focus:border-white focus:outline-none";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase">
        {label}
      </label>
      {children}
    </div>
  );
}
