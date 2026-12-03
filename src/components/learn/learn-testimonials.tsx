"use client";

import { useRef } from "react";

import { TestimonialCard } from "@/components/home/home-testimonials";
import type { Testimonial } from "@/lib/content-types";

export function LearnTestimonials({
  items,
}: {
  items: readonly Testimonial[];
}) {
  const trackRef = useRef<HTMLUListElement>(null);

  function move(direction: -1 | 1) {
    const track = trackRef.current;
    const card = track?.firstElementChild;
    if (!track || !card) return;

    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = card.getBoundingClientRect().width + gap;
    const end = track.scrollWidth - track.clientWidth;
    const atStart = track.scrollLeft <= 1;
    const atEnd = track.scrollLeft >= end - 1;
    const left =
      direction === 1 && atEnd
        ? 0
        : direction === -1 && atStart
          ? end
          : track.scrollLeft + direction * step;
    track.scrollTo({
      left,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  const buttonClass =
    "border-ink/20 hover:bg-peach focus-visible:outline-brand-orange-deep grid size-11 place-items-center rounded-full border text-xl focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2
          id="student-testimonials"
          className="font-display text-3xl sm:text-4xl"
        >
          From our learners
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous testimonial"
            aria-controls="learn-testimonial-track"
            className={buttonClass}
            onClick={() => move(-1)}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next testimonial"
            aria-controls="learn-testimonial-track"
            className={buttonClass}
            onClick={() => move(1)}
          >
            →
          </button>
        </div>
      </div>
      <ul
        id="learn-testimonial-track"
        ref={trackRef}
        aria-label="Student testimonials"
        tabIndex={0}
        className="focus-visible:outline-brand-orange-deep mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 focus-visible:outline-2"
      >
        {items.map((testimonial) => (
          <li key={testimonial.id} className="min-w-0 shrink-0 basis-full snap-start sm:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)]">
            <TestimonialCard testimonial={testimonial} widthClass="w-full" />
          </li>
        ))}
      </ul>
    </>
  );
}
