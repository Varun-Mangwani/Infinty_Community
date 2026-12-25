"use client";

import { useState } from "react";
import { getInitials } from "@/lib/monogram";

interface UserAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: "h-8 w-8 text-[10px]",
  md: "h-10 w-10 text-xs",
  lg: "h-16 w-16 text-lg",
};

/**
 * Reusable LinkedIn-style monochrome user avatar with deterministic initials fallback.
 */
export function UserAvatar({
  name,
  avatarUrl,
  size = "sm",
  className = "",
}: UserAvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(avatarUrl && !failed);
  const initials = getInitials(name, "∞");

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-sm border border-[#3F3F46] bg-[#050505] font-mono font-medium text-white ${SIZE_MAP[size]} ${className}`}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl!}
          alt={`${name} avatar`}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover grayscale transition-[filter] duration-300 hover:grayscale-0"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}
