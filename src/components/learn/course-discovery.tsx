"use client";

import { useRef, useState } from "react";
import Link from "next/link";

import { CourseCard } from "@/components/learn/catalog-cards";
import { categories, type Course } from "@/lib/content/learn-catalog";

export function CourseDiscovery({ courses }: { courses: readonly Course[] }) {
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const visible = courses.filter(
    (course) =>
      (!category || course.category === category) &&
      `${course.title} ${course.summary} ${course.instructor.name} ${categories[course.category]}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  function move(direction: number) {
    const track = list.current;
    const card = track?.firstElementChild;
    if (!track || !card) return;
    const step =
      card.getBoundingClientRect().width +
      parseFloat(getComputedStyle(track).columnGap);
    const end = track.scrollWidth - track.clientWidth;
    let left = track.scrollLeft + direction * step;
    if (direction > 0 && track.scrollLeft >= end - 1) left = 0;
    if (direction < 0 && track.scrollLeft <= 1) left = end;
    track.scrollTo({
      left,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <div id="discover-courses" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-4xl sm:text-5xl">
          Find your next course
        </h2>
        <Link
          href="/learn/courses"
          className="text-brand-orange-deep font-bold underline underline-offset-4"
        >
          Full course library
        </Link>
      </div>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <label className="grid w-full max-w-sm gap-1 text-sm font-bold">
          Search courses
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (list.current) list.current.scrollLeft = 0;
            }}
            type="search"
            className="border-ink/20 bg-cream min-h-11 rounded-lg border px-3 font-normal"
          />
        </label>
        {visible.length > 1 && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Scroll courses left"
              className="border-ink/20 hover:bg-peach size-11 rounded-full border"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Scroll courses right"
              className="border-ink/20 hover:bg-peach size-11 rounded-full border"
            >
              →
            </button>
          </div>
        )}
      </div>
      <div
        className="mt-4 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter courses by interest"
      >
        {[["", "All courses"], ...Object.entries(categories)].map(
          ([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={() => {
                setCategory(value);
                if (list.current) list.current.scrollLeft = 0;
              }}
              className="border-ink/15 bg-cream hover:bg-peach aria-pressed:bg-ink aria-pressed:text-cream min-h-11 rounded-full border px-3 text-sm font-bold"
            >
              {label}
            </button>
          ),
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {visible.length} courses found
      </p>
      {visible.length ? (
        <ul
          ref={list}
          aria-label="Courses"
          tabIndex={0}
          className={`mt-5 grid snap-x snap-mandatory auto-cols-[88%] grid-flow-col gap-4 overflow-x-auto pb-3 sm:auto-cols-[55%] [&>li]:snap-start ${visible.length > 2 ? "lg:auto-cols-[36%]" : ""}`}
        >
          {visible.map((course) => (
            <CourseCard key={course.slug} course={course} previewCurriculum />
          ))}
        </ul>
      ) : (
        <p className="mt-5">No courses match your search and interest.</p>
      )}
    </div>
  );
}
