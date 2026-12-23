import Image from "next/image";
import Link from "next/link";

import { assets } from "@/lib/assets";
import type { MockVoice } from "@/lib/content-types";
import { cn } from "@/lib/utils";

const coverAssets = {
  voices: assets.illustrations.voicesFromCircle,
  notebook: assets.illustrations.writingReflection,
  reader: assets.illustrations.singleReader,
} as const;

/** Compact blog card: photo on top (illustration until a photo is added), then category, title, excerpt and byline. */
export function BlogCard({
  voice,
  featured = false,
}: {
  voice: MockVoice;
  featured?: boolean;
}) {
  const initial = voice.author.trim().charAt(0);

  return (
    <article className="blog-card group border-brand-orange relative flex h-full flex-col overflow-hidden rounded-2xl border-[3px] p-3 sm:p-4">
      <div
        className={cn(
          "relative overflow-hidden rounded-lg bg-white",
          featured ? "aspect-[16/9]" : "aspect-[3/2]",
        )}
      >
        {voice.photo ? (
          <Image
            src={voice.photo.src}
            unoptimized={voice.photo.src?.startsWith("https://")}
            alt={voice.photo.alt}
            fill
            sizes={featured ? "(min-width: 1024px) 34rem, 100vw" : "(min-width: 1024px) 24rem, (min-width: 768px) 50vw, 100vw"}
            className="duration-standard object-cover transition-transform motion-safe:group-hover:scale-[1.03]"
          />
        ) : (
          <Image
            src={coverAssets[voice.cover]}
            alt=""
            width={1213}
            height={880}
            className="duration-standard absolute inset-0 h-full w-full object-contain p-3 transition-transform motion-safe:group-hover:scale-[1.03]"
          />
        )}
      </div>
      <p className="text-ink/70 mt-4 text-xs font-semibold">
        {featured ? `Featured · ${voice.category}` : voice.category}
      </p>
      <h3 className={cn("font-display mt-1 leading-snug font-semibold", featured ? "text-lg sm:text-xl" : "text-lg")}>
        <Link
          href={`/voices/${voice.slug}`}
          className="focus-visible:outline-brand-orange rounded-sm after:absolute after:inset-0 after:content-[''] focus-visible:outline-3 focus-visible:outline-offset-4"
        >
          {voice.title}
        </Link>
      </h3>
      <p className="text-ink/75 mt-1.5 line-clamp-3 text-sm leading-6">{voice.excerpt}</p>
      <div className="text-ink/70 mt-auto flex items-center justify-between gap-3 pt-4 text-xs">
        <span className="flex items-center gap-2">
          <span className="bg-ink text-cream inline-flex size-6 items-center justify-center rounded-full text-[0.65rem] font-bold" aria-hidden="true">
            {initial}
          </span>
          {voice.author}
        </span>
        <span className="text-right">
          {voice.publishedLabel} · {voice.readingTime}
        </span>
      </div>
    </article>
  );
}
