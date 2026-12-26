"use client";

import Link from "next/link";

import { AppIcon } from "@/components/app/app-icons";
import { PAGE_SECONDS } from "@/lib/reader/pdf-pages";
import {
  EmptyNote,
  PanelTitle,
  ProgressBar,
  StatTile,
} from "@/components/app/app-ui";
import {
  POINTS,
  achievements,
  formatDay,
  history,
  lastWeek,
  readingStreak,
  totalMinutes,
  totalPages,
  totalPoints,
} from "@/lib/reader/counting";
import type { CycleGoal } from "@/lib/reader/counting";
import { useReaderState } from "@/lib/reader/store";
import { cn } from "@/lib/utils";

/** How many history lines to show; older ones still count. */
const HISTORY_LINES = 60;

const pointRules = [
  { label: "Each new page, in a soft or hard copy", points: `+${POINTS.page}` },
  {
    label: `Every ${POINTS.minutesPerPoint} minutes with articles or added books`,
    points: "+1",
  },
  { label: "Finish the current book", points: `+${POINTS.cycleBook}` },
  { label: "Finish a book you added", points: `+${POINTS.upload}` },
  { label: "Finish a blog article", points: `+${POINTS.article}` },
];

export function ActivitiesView({ cycle }: { cycle: CycleGoal }) {
  const state = useReaderState();
  const badges = achievements(state, cycle);
  const earned = badges.filter((badge) => badge.earned).length;
  const week = lastWeek(state);
  const daysRead = week.filter((day) => day.read).length;
  const past = history(state);
  const shown = past.slice(0, HISTORY_LINES);
  const rules = cycle.stepIds.length
    ? [
        { label: "Check in to a week", points: `+${POINTS.checkIn}` },
        ...pointRules,
      ]
    : pointRules;

  return (
    <div className="app-page-enter grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
      <div className="grid content-start gap-5">
        <header>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">
            Activities
          </h1>
          <p className="text-ink/65 mt-1 text-sm">
            Your pages, reading time, streak and badges.
          </p>
        </header>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 2xl:grid-cols-4">
          <StatTile
            icon="star"
            value={totalPoints(state)}
            label="Points"
            className="bg-white"
          />
          <StatTile
            icon="flame"
            value={readingStreak(state)}
            label="Day streak"
            className="bg-white"
          />
          <StatTile
            icon="book"
            value={totalPages(state)}
            label="Pages"
            className="bg-white"
          />
          <StatTile
            icon="clock"
            value={totalMinutes(state)}
            label="Minutes"
            className="bg-white"
          />
        </div>

        <section className="app-card p-5 sm:p-6">
          <PanelTitle title="Last 7 days" />
          <ol
            className="mt-4 grid grid-cols-7 gap-1.5 text-center"
            suppressHydrationWarning
          >
            {week.map(({ day, read, pages, minutes }, index) => {
              const [year, month, date] = day.split("-").map(Number);
              const weekday = new Date(
                year,
                month - 1,
                date,
              ).toLocaleDateString(undefined, { weekday: "short" });
              return (
                <li
                  key={day}
                  className="grid justify-items-center gap-1.5"
                  suppressHydrationWarning
                >
                  <span
                    className={cn(
                      "text-ink/60 text-xs font-semibold",
                      index === 6 && "text-brand-orange-deep",
                    )}
                    suppressHydrationWarning
                  >
                    {weekday}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex size-9 items-center justify-center rounded-full border-2 text-sm font-bold sm:size-11",
                      read
                        ? "border-brand-orange bg-brand-orange text-white"
                        : index === 6
                          ? "border-brand-orange text-brand-orange-deep border-dashed"
                          : "border-ink/12 text-ink/45",
                    )}
                    suppressHydrationWarning
                  >
                    {read ? <AppIcon name="check" className="size-4" /> : date}
                  </span>
                  <span className="sr-only">
                    {read ? "Read" : "No reading"}
                  </span>
                  <span className="text-ink/60 text-[0.7rem] leading-4 tabular-nums">
                    {pages > 0 ? (
                      <span className="block">{pages} pg</span>
                    ) : null}
                    {minutes > 0 ? (
                      <span className="block">{minutes} min</span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="text-ink/70 mt-4 text-sm leading-6">
            {daysRead === 0
              ? "Log a page or read for 5 minutes to start your streak."
              : `You read on ${daysRead} of the last 7 days.`}
          </p>
        </section>

        <section>
          <PanelTitle
            title={`Badges · ${earned} of ${badges.length}`}
            className="mb-3"
          />
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {badges.map((badge) => (
              <li
                key={badge.id}
                className={cn(
                  "app-card p-4",
                  badge.earned && "border-warm-yellow bg-[#fffbea]",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "inline-flex size-11 shrink-0 items-center justify-center rounded-full",
                      badge.earned
                        ? "bg-warm-yellow text-ink"
                        : "bg-ink/8 text-ink/35",
                    )}
                    aria-hidden="true"
                  >
                    <AppIcon name="star" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-semibold">{badge.title}</h3>
                    <p className="text-ink/60 text-xs">
                      {badge.earned
                        ? "Earned"
                        : `${Math.floor(badge.progress * 100)}% there`}
                    </p>
                  </div>
                </div>
                <p className="text-ink/70 mt-3 text-sm leading-6">
                  {badge.description}
                </p>
                {!badge.earned ? (
                  <ProgressBar value={badge.progress} className="mt-3" />
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <aside className="grid content-start gap-5">
        <section className="app-card p-5">
          <PanelTitle title="History" />
          {shown.length === 0 ? (
            <div className="mt-4">
              <EmptyNote>
                Nothing yet.{" "}
                <Link
                  href="/app/cycle"
                  className="text-brand-orange-deep font-bold underline"
                >
                  Log your first pages
                </Link>{" "}
                to start.
              </EmptyNote>
            </div>
          ) : (
            <ul className="mt-4 grid max-h-[28rem] gap-3 overflow-y-auto pr-1">
              {shown.map((entry) => (
                <li key={entry.id} className="flex gap-3 text-sm">
                  <span className="text-brand-orange-deep w-12 shrink-0 font-bold tabular-nums">
                    {entry.points > 0 ? `+${entry.points}` : "–"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{entry.label}</span>
                    <span className="text-ink/60 text-xs">
                      {formatDay(entry.day)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="app-card p-5">
          <PanelTitle title="How points work" />
          <ul className="mt-3 grid gap-2">
            {rules.map((rule) => (
              <li
                key={rule.label}
                className="flex justify-between gap-3 text-sm"
              >
                <span className="text-ink/72">{rule.label}</span>
                <span className="font-bold tabular-nums">{rule.points}</span>
              </li>
            ))}
          </ul>
          <p className="text-ink/60 mt-3 text-xs leading-5">
            Pages earn the same in a soft or hard copy. In the app a page counts
            after about {PAGE_SECONDS} seconds of reading, so flicking through
            adds nothing. Time counts only while you are really reading: the
            timer stops when you leave the app or stop turning pages or
            scrolling for a few minutes. Up to {POINTS.maxPagesPerDay} pages and{" "}
            {POINTS.maxMinutePointsPerDay} time points count each day.
          </p>
        </section>
      </aside>
    </div>
  );
}
