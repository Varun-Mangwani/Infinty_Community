"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2, Upload } from "lucide-react";

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
  aspectClass?: string;
}

/**
 * Monochrome secure image upload field backed by POST /api/upload.
 * Accepts JPEG, PNG, and WebP only (<= 4 MB; SVG rejected server-side).
 */
export function ImageUploadField({
  label = "Image",
  value,
  onChange,
  hint = "JPEG, PNG, or WebP · Max 4 MB (validated server-side)",
  aspectClass = "aspect-[16/9]",
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }
      onChange(data.url);
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-[11px] text-[#71717A] hover:text-white"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {value ? (
        <div
          className={`relative overflow-hidden rounded-sm border border-[#27272A] bg-[#050505] ${aspectClass}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Uploaded preview"
            className="h-full w-full object-cover grayscale contrast-[1.06]"
          />
        </div>
      ) : (
        <div
          className={`flex flex-col items-center justify-center rounded-sm border border-dashed border-[#3F3F46] bg-[#050505] px-4 py-6 text-center ${aspectClass}`}
        >
          <ImagePlus aria-hidden="true" className="h-5 w-5 text-[#71717A]" />
          <p className="mt-2 text-xs text-[#A1A1AA]">No image selected</p>
          <p className="mt-0.5 text-[11px] text-[#71717A]">{hint}</p>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => void handleFileChange(e)}
          className="sr-only"
          id={`upload-${label.replace(/\s+/g, "-").toLowerCase()}`}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-sm border border-[#3F3F46] bg-[#0A0A0A] px-3.5 text-xs font-medium text-white transition-colors hover:border-white hover:bg-[#111111] disabled:opacity-50"
        >
          <Upload className="h-3.5 w-3.5" />
          {uploading ? "Uploading..." : "Upload image"}
        </button>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste /images/... or https:// URL"
          className="h-9 flex-1 rounded-sm border border-[#27272A] bg-[#050505] px-3 font-mono text-xs text-white placeholder-[#71717A] focus:border-white focus:outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs text-white">
          {error}
        </p>
      )}
    </div>
  );
}
