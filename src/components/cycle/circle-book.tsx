import Image from "next/image";

import type { ReadingCircle } from "@/lib/content-types";
import { cn } from "@/lib/utils";

const tones = {
  orange: { cover: "bg-brand-orange text-ink", accent: "text-white" },
  charcoal: { cover: "bg-charcoal text-cream", accent: "text-brand-orange" },
  paper: {
    cover: "bg-[#fbf5ea] text-ink",
    accent: "text-brand-orange-deep",
  },
} as const;

/**
 * A small, book-like cover for a circle's book: a typographic cover with a
 * spine shadow, a light sheen and page edges, slightly tilted. Sizes come from
 * `className` (set a width); the text scales with the cover. When the circle
 * has a real cover image, that is shown instead of the drawn design.
 */
export function CircleBook({
  circle,
  className,
}: {
  circle: ReadingCircle;
  className?: string;
}) {
  const tone = tones[circle.coverTone];
  const words = circle.bookTitle.split(" ");
  const lastWord = words.pop();
  const longTitle = circle.bookTitle.length > 22;

  return (
    <div
      className={cn(
        "circle-book relative shrink-0 -rotate-3 transition-transform duration-300 hover:rotate-0",
        className,
      )}
    >
      {/* Page edges peeking out on the right */}
      <span aria-hidden="true" className="circle-book-pages" />

      <div
        className={cn(
          "@container relative flex aspect-[2/3] flex-col overflow-hidden rounded-l-[3px] rounded-r-[7px] shadow-[3px_6px_14px_rgb(17_17_17/22%)]",
          tone.cover,
        )}
      >
        {circle.coverImage ? (
          <Image
            src={circle.coverImage.src}
            alt={circle.coverImage.alt}
            fill
            sizes="8rem"
            className="object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full flex-col py-[12cqw] pr-[9cqw] pl-[15cqw]"
          >
            <p className="text-[5.6cqw] leading-tight font-bold tracking-[0.08em] uppercase opacity-70">
              {circle.bookAuthor}
            </p>
            <span className="mt-[7cqw] block h-[1.5cqw] w-[28cqw] bg-current opacity-30" />
            <p
              className={cn(
                "font-display mt-[7cqw] leading-[0.95] font-bold tracking-[-0.01em] uppercase",
                longTitle ? "text-[11cqw]" : "text-[16cqw]",
              )}
            >
              {words.join(" ")} <span className={tone.accent}>{lastWord}</span>
            </p>
            {circle.bookSubtitle ? (
              <p className="mt-auto text-[5.2cqw] leading-snug opacity-65">
                {circle.bookSubtitle}
              </p>
            ) : null}
          </div>
        )}
        {/* Spine fold and a soft sheen so it reads as a real book */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[10%] bg-gradient-to-r from-black/25 via-white/20 to-transparent"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/5"
        />
      </div>
    </div>
  );
}
