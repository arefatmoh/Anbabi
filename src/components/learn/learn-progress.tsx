"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";

import {
  getCourseLessons,
  getLessonId,
  type Course,
} from "@/lib/content/learn-catalog";

const key = "anbabi:learn-progress:v1";
const eventName = "anbabi:learn-progress";
const empty: readonly string[] = [];
let snapshot: readonly string[] = empty;
let cached: string | null | undefined;

function read() {
  try {
    const raw = localStorage.getItem(key);
    if (raw === cached) return snapshot;
    cached = raw;
    const data: unknown = raw ? JSON.parse(raw) : [];
    snapshot = Array.isArray(data)
      ? data.filter((item): item is string => typeof item === "string")
      : empty;
  } catch {
    // Retain progress for the current session if persistent storage is unavailable.
  }
  return snapshot;
}

function subscribe(notify: () => void) {
  window.addEventListener(eventName, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(eventName, notify);
    window.removeEventListener("storage", notify);
  };
}

function useProgress() {
  return useSyncExternalStore(subscribe, read, () => empty);
}

export function LessonCompletion({ id }: { id: string }) {
  const progress = useProgress();
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return;
    const lesson = document.getElementById(id);
    const moduleDetails = lesson?.closest("details");
    if (moduleDetails) moduleDetails.open = true;
    lesson?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [id]);
  return (
    <label className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold">
      <input
        type="checkbox"
        className="size-4 accent-[#F25D27]"
        checked={progress.includes(id)}
        onChange={(event) => {
          const current = read();
          snapshot = event.target.checked
            ? [...new Set([...current, id])]
            : current.filter((item) => item !== id);
          try {
            const raw = JSON.stringify(snapshot);
            localStorage.setItem(key, raw);
            cached = raw;
          } catch {}
          window.dispatchEvent(new Event(eventName));
        }}
      />
      Mark lesson complete
    </label>
  );
}

export function ContinueLearning({ courses }: { courses: readonly Course[] }) {
  const progress = useProgress();
  const started = courses.flatMap((course) => {
    const ids = course.modules.flatMap((module, moduleIndex) =>
      module.lessons.map((_, lessonIndex) =>
        getLessonId(course.slug, moduleIndex, lessonIndex),
      ),
    );
    const completed = ids.filter((id) => progress.includes(id)).length;
    return completed
      ? [
          {
            course,
            completed,
            total: getCourseLessons(course).length,
            next: ids.find((id) => !progress.includes(id)),
          },
        ]
      : [];
  });

  if (!started.length) return null;

  return (
    <section
      className="border-ink/10 bg-paper border-y px-5 py-6 sm:px-8"
      aria-labelledby="continue-learning"
    >
      <h2 id="continue-learning" className="font-display text-3xl">
        Continue learning
      </h2>
      <p className="text-ink/70 mt-1 text-sm">Progress saved on this device</p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {started.map(({ course, completed, total, next }) => (
          <li
            key={course.slug}
            className="border-ink/10 bg-cream rounded-xl border p-4"
          >
            <Link
              className="font-bold underline underline-offset-4"
              href={`/learn/courses/${course.slug}#${next ?? "curriculum"}`}
            >
              {course.title}
            </Link>
            <p className="text-ink/70 mt-1 text-sm">
              {completed} of {total} lessons complete
            </p>
            <progress
              className="mt-2 w-full accent-[#F25D27]"
              value={completed}
              max={total}
              aria-label={`${course.title} completion`}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PathProgress({ courses }: { courses: readonly Course[] }) {
  const progress = useProgress();
  const ids = courses.flatMap((course) =>
    course.modules.flatMap((module, moduleIndex) =>
      module.lessons.map((_, lessonIndex) =>
        getLessonId(course.slug, moduleIndex, lessonIndex),
      ),
    ),
  );
  const completed = ids.filter((id) => progress.includes(id)).length;
  if (!completed) return null;

  return (
    <p className="text-ink/70 mt-2 text-sm">
      {completed} of {ids.length} path lessons complete on this device
    </p>
  );
}
