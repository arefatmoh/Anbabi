import Image from "next/image";

import { assets } from "@/lib/assets";
import { cn } from "@/lib/utils";

const art: Record<string, string> = assets.badges;

/** The drawing for a badge, in grey until it is earned. */
export function BadgeArt({
  id,
  earned,
  className,
}: {
  id: string;
  earned: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative block shrink-0",
        !earned && "opacity-35 grayscale",
        className,
      )}
    >
      <Image
        src={art[id] ?? assets.gamification.readingBadge}
        alt=""
        fill
        sizes="80px"
        className="object-contain"
      />
    </span>
  );
}
