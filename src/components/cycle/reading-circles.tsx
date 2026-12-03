"use client";

import Link from "next/link";
import { useState } from "react";

import { CircleBook } from "@/components/cycle/circle-book";
import { CircleJoinButton } from "@/components/cycle/circle-details-dialog";
import type { ReadingCircle } from "@/lib/content-types";
import { cn } from "@/lib/utils";

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7ZM8 3v4M16 3v4M4 11h16" />
    </svg>
  );
}

// "Join" opens the circle's details (book, rules, expectations, log in), not an external group.
const JoinLink = CircleJoinButton;

/** Small numbers that show the reading community is active this week. */
export function CirclesPulse({
  circles,
}: {
  circles: readonly ReadingCircle[];
}) {
  const running = circles.filter((circle) => circle.status === "running");
  const starting = circles.filter((circle) => circle.status === "starting");
  const readers = running.reduce((total, circle) => total + circle.members, 0);
  const genres = new Set(circles.map((circle) => circle.genre)).size;

  const stats = [
    { value: running.length, label: "circles reading now" },
    { value: readers, label: "readers in circles" },
    { value: genres, label: "genres" },
    { value: starting.length, label: "starting soon" },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-paper border-ink/10 rounded-2xl border px-5 py-4"
        >
          <dt className="text-ink/60 text-xs">{stat.label}</dt>
          <dd className="font-display mt-1 text-3xl font-semibold">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CircleCard({ circle }: { circle: ReadingCircle }) {
  const progress =
    circle.currentWeek && circle.totalWeeks > 0
      ? Math.round((circle.currentWeek / circle.totalWeeks) * 100)
      : 0;

  return (
    <article className="bg-paper border-ink/10 flex h-full flex-col rounded-2xl border p-5">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="bg-peach text-brand-orange-deep rounded-full px-2.5 py-1 font-semibold">
          {circle.genre}
        </span>
        <span className="text-ink/55">
          {circle.ledBy === "team" ? "Team-led" : "Reader-led"}
        </span>
      </div>
      <div className="mt-3 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display text-xl leading-snug font-semibold">
            {circle.bookTitle}
          </h3>
          <p className="text-ink/60 text-sm">{circle.bookAuthor}</p>
        </div>
        <CircleBook circle={circle} className="mr-1 w-12" />
      </div>

      <div
        className="bg-ink/10 mt-5 h-1.5 overflow-hidden rounded-full"
        role="progressbar"
        aria-label={`${circle.name} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div
          className="bg-brand-orange h-full rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-ink/65 mt-2 text-xs">
        Week {circle.currentWeek} of {circle.totalWeeks} · {circle.members}{" "}
        readers
      </p>

      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <span className="text-ink/60 text-xs">{circle.rhythmLabel}</span>
        <JoinLink circle={circle} />
      </div>
    </article>
  );
}

/** Running circles with genre tabs. */
export function CirclesBrowser({
  circles,
}: {
  circles: readonly ReadingCircle[];
}) {
  const running = circles.filter((circle) => circle.status === "running");
  const genres = ["All", ...new Set(running.map((circle) => circle.genre))];
  const [genre, setGenre] = useState("All");
  const shown =
    genre === "All"
      ? running
      : running.filter((circle) => circle.genre === genre);

  if (running.length === 0) return null;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h3 className="font-display text-3xl font-semibold">
          Circles reading now
        </h3>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter circles by genre"
        >
          {genres.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={genre === item}
              onClick={() => setGenre(item)}
              className={cn(
                "focus-visible:outline-brand-orange min-h-9 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                genre === item
                  ? "bg-ink text-white"
                  : "bg-ink/[0.06] hover:bg-ink/10",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((circle) => (
          <CircleCard key={circle.id} circle={circle} />
        ))}
      </div>
    </div>
  );
}

/** Circles that are still open to join. */
export function StartingSoon({
  circles,
}: {
  circles: readonly ReadingCircle[];
}) {
  const starting = circles.filter((circle) => circle.status === "starting");
  if (starting.length === 0) return null;

  return (
    <div>
      <h3 className="font-display text-3xl font-semibold">Starting soon</h3>
      <ul className="mt-5 grid gap-3">
        {starting.map((circle) => (
          <li
            key={circle.id}
            className="bg-paper border-ink/10 flex flex-col gap-3 rounded-2xl border px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <CalendarIcon className="text-brand-orange-deep mt-0.5 size-5 shrink-0" />
              <div>
                <p className="font-semibold">
                  {circle.startLabel} · {circle.name}
                </p>
                <p className="text-ink/60 text-sm">
                  {circle.bookTitle} by {circle.bookAuthor} ·{" "}
                  {circle.totalWeeks} weeks · {circle.rhythmLabel}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 sm:shrink-0">
              {circle.spotsLeft ? (
                <span className="text-ink/60 text-sm">
                  {circle.spotsLeft} spots left
                </span>
              ) : null}
              <JoinLink circle={circle} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Invitation to lead a circle. Until circles can be created in My reading, it opens the contact page. */
export function StartCircleBanner() {
  return (
    <div className="bg-ink flex flex-col gap-5 rounded-3xl px-6 py-7 text-white sm:flex-row sm:items-center sm:justify-between sm:px-9">
      <div>
        <p className="font-display text-2xl font-semibold sm:text-3xl">
          Start your own circle
        </p>
        <p className="mt-1 max-w-xl text-sm leading-6 text-white/70">
          Pick a book, a genre and a rhythm. Our team reviews it and helps you
          get your first readers.
        </p>
      </div>
      <Link
        href="/contact"
        className="bg-brand-orange hover:bg-brand-orange-deep inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-6 text-sm font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        Propose a circle
      </Link>
    </div>
  );
}
