"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { SocialLinks } from "@/components/layout/social-links";
import type { Announcement } from "@/lib/content-types";

const ROTATE_MS = 5000;

function SparkIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 shrink-0">
      <path
        d="m10 2 2.1 5.2L17.5 8l-4.1 3.5 1.3 5.5L10 14.1 5.3 17l1.3-5.5L2.5 8l5.4-.8L10 2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 shrink-0">
      <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2.75 10h14.5M10 2.75c2 2 3 4.4 3 7.25s-1 5.25-3 7.25c-2-2-3-4.4-3-7.25s1-5.25 3-7.25Z" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function AnnouncementBar({ items }: { items: readonly Announcement[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % items.length),
      ROTATE_MS,
    );
    return () => window.clearInterval(timer);
  }, [paused, items.length]);

  const current = items[index];

  return (
    <div className="bg-ink text-cream relative z-[51] text-xs sm:text-sm">
      <div className="mx-auto grid min-h-10 w-full max-w-[90rem] grid-cols-[auto_1fr_auto] items-center gap-4 px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr] lg:px-8">
        {/* Wrapper keeps the grid column (and the centred news) even with no links. */}
        <div>
          <SocialLinks networks={["facebook", "instagram", "tiktok", "youtube"]} />
        </div>

        <div
          className="min-w-0"
          aria-live="polite"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {current ? (
            <Link
              key={current.id}
              href={current.href}
              className="announcement-item focus-visible:outline-brand-orange flex min-h-10 items-center justify-start gap-2 rounded hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 md:justify-center"
            >
              <span className="text-brand-orange"><SparkIcon /></span>
              <span className="text-brand-orange shrink-0 font-bold">{current.label}:</span>
              <span className="truncate">{current.text}</span>
            </Link>
          ) : null}
        </div>

        <div className="flex justify-end">
          <label className="border-cream/25 hover:border-cream/60 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-bold">
            <GlobeIcon />
            <span className="sr-only">Language</span>
            <select
              defaultValue="en"
              className="focus-visible:outline-brand-orange w-9 cursor-pointer appearance-none bg-transparent text-center focus-visible:outline-2"
            >
              <option value="en" className="text-ink">EN</option>
              <option value="am" className="text-ink" disabled>
                AM
              </option>
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}
