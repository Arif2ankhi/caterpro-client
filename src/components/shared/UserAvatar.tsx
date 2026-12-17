"use client";

import { useState } from "react";
import { UserRound } from "lucide-react";

interface UserAvatarProps {
  name?: string | null;
  image?: string | null;
  className?: string;
}

function getInitials(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

export function UserAvatar({
  name,
  image,
  className = "size-9 text-xs",
}: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(image) && failedSrc !== image;
  const initials = getInitials(name);

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-saffron to-saffron-dark font-semibold text-white ring-1 ring-black/10 ${className}`}
    >
      {showImage && image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={name ? `${name}'s profile photo` : "Profile photo"}
          className="size-full object-cover"
          onError={() => setFailedSrc(image)}
        />
      ) : initials ? (
        <span aria-hidden="true" className="text-[0.85em] leading-none tracking-wide">
          {initials}
        </span>
      ) : (
        <UserRound className="size-[55%]" aria-hidden="true" />
      )}
    </span>
  );
}
