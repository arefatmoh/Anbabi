"use client";

import Image from "next/image";

import { assets } from "@/lib/assets";
import { useReaderState } from "@/lib/reader/store";
import { cn } from "@/lib/utils";

/** Drawings a reader can use instead of a photo. The id is what gets saved. */
export const drawnAvatars = [
  { id: "book", label: "Open book", back: "bg-peach" },
  { id: "flame", label: "Flame", back: "bg-[#fff1c9]" },
  { id: "crown", label: "Crown", back: "bg-charcoal" },
  { id: "star", label: "Star", back: "bg-[#ffe3e0]" },
  { id: "sun", label: "Smiling sun", back: "bg-[#fff1c9]" },
  { id: "smile", label: "Smile", back: "bg-charcoal" },
  { id: "heart", label: "Heart", back: "bg-peach" },
] as const;

const frame =
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full";

/** Shows a photo, a drawing, or the first letter of the name. */
export function Avatar({
  avatar,
  name,
  className,
}: {
  avatar?: string;
  name: string;
  className?: string;
}) {
  if (avatar?.startsWith("data:image/"))
    return (
      <span aria-hidden="true" className={cn(frame, className)}>
        <Image src={avatar} alt="" fill unoptimized className="object-cover" />
      </span>
    );
  const drawing = drawnAvatars.find((item) => item.id === avatar);
  if (drawing)
    return (
      <span aria-hidden="true" className={cn(frame, drawing.back, className)}>
        <span className="relative size-[62%]">
          <Image
            src={assets.avatars[drawing.id]}
            alt=""
            fill
            sizes="64px"
            className="object-contain"
          />
        </span>
      </span>
    );
  return (
    <span
      aria-hidden="true"
      className={cn(
        frame,
        "bg-brand-orange font-display text-white",
        className,
      )}
    >
      {name.trim().charAt(0).toUpperCase() || "R"}
    </span>
  );
}

export function ReaderAvatar({ className }: { className?: string }) {
  const { profile } = useReaderState();
  return (
    <Avatar avatar={profile.avatar} name={profile.name} className={className} />
  );
}
