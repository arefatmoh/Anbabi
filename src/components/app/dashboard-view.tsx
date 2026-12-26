"use client";

import Link from "next/link";

import { AppIcon } from "@/components/app/app-icons";
import {
  AppBookCover,
  EmptyNote,
  PanelTitle,
  ProgressBar,
  ProgressRing,
  StatTile,
} from "@/components/app/app-ui";
import { PageLogCard } from "@/components/app/page-log-card";
import { ReadBookLink } from "@/components/app/read-book-link";
import type { HomeProgram, MockVoice, ReadingCycle } from "@/lib/content-types";
import {
  achievements,
  formatDay,
  history,
  readingStreak,
  totalMinutes,
  totalPages,
  totalPoints,
} from "@/lib/reader/counting";
import { readerActions, useReaderState } from "@/lib/reader/store";
import { useHasSession } from "@/lib/reader/sync";
import { cn } from "@/lib/utils";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardView({
  cycle,
  voices,
  programs,
}: {
  cycle: ReadingCycle;
  voices: readonly MockVoice[];
  programs: readonly HomeProgram[];
}) {
  const state = useReaderState();
  const signedIn = useHasSession();
  const steps = cycle.schedule;
  const done = steps.filter((step) => state.checkIns[step.id]).length;
  const nextStep = steps.find((step) => !state.checkIns[step.id]);
  const earned = achievements(state, {
    slug: cycle.book.slug,
    pages: cycle.pageCount,
    stepIds: steps.map((step) => step.id),
  });
  const recent = history(state).slice(0, 4);
  const earnedCount = earned.filter((item) => item.earned).length;
  const openPrograms = programs.filter((program) => program.status === "open");
  const name = state.profile.name.trim();

  const articleQueue = [...voices]
    .map((voice) => ({ voice, progress: state.articles[voice.slug] }))
    .sort((a, b) => {
      const score = (item: typeof a) =>
        item.progress && !item.progress.finishedAt ? 2 : item.progress ? 0 : 1;
      return score(b) - score(a);
    })
    .slice(0, 3);

  return (
    <div className="app-page-enter grid gap-5 lg:gap-6">
      <header className="flex flex-col gap-1">
        <p
          className="font-note text-brand-orange-deep text-2xl"
          suppressHydrationWarning
        >
          {greeting()}
          {name ? `, ${name}` : ""}
        </p>
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">
          Your reading space
        </h1>
      </header>

      <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
        <div className="grid content-start gap-5 lg:col-span-2 lg:gap-6">
          {/* Continue reading */}
          <section
            className="app-card bg-charcoal text-cream relative overflow-hidden p-5 sm:p-7"
            aria-labelledby="continue-title"
          >
            <div className="flex gap-5 sm:gap-7">
              <AppBookCover
                book={cycle.book}
                className="w-24 self-start sm:w-32"
              />
              <div className="min-w-0 flex-1">
                <p className="text-brand-orange text-xs font-bold tracking-[0.14em] uppercase">
                  {nextStep
                    ? `Continue · ${nextStep.label}`
                    : steps.length > 0
                      ? "Cycle complete"
                      : cycle.statusLabel}
                </p>
                <h3
                  id="continue-title"
                  className="font-display mt-2 text-2xl leading-tight sm:text-3xl"
                >
                  {nextStep
                    ? nextStep.title
                    : steps.length > 0
                      ? cycle.title
                      : cycle.book.title}
                </h3>
                <p className="text-cream/75 mt-2 text-sm leading-6">
                  {nextStep
                    ? `${cycle.book.title} · ${nextStep.readingTarget}`
                    : steps.length > 0
                      ? "You checked in to every week. Bring your reflection to the closing session."
                      : [cycle.book.author, cycle.targetLabel, cycle.dateLabel]
                          .filter(Boolean)
                          .join(" · ")}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <ReadBookLink slug={cycle.book.slug} />
                  {nextStep ? (
                    <button
                      type="button"
                      onClick={() =>
                        readerActions.toggleCheckIn(
                          nextStep.id,
                          `${cycle.book.title}: ${nextStep.readingTarget}`,
                        )
                      }
                      className="bg-brand-orange hover:bg-brand-orange-deep focus-visible:outline-cream inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                      <AppIcon name="check" className="size-4" />I read this
                    </button>
                  ) : null}
                  <Link
                    href="/app/cycle"
                    className="border-cream/30 hover:border-cream inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-bold transition"
                  >
                    {steps.length > 0 ? "Open cycle plan" : "About this cycle"}
                  </Link>
                </div>
              </div>
            </div>
            {steps.length > 0 ? (
              <div className="mt-6">
                <div className="text-cream/70 mb-2 flex justify-between text-xs font-semibold">
                  <span>{cycle.title}</span>
                  <span>
                    {done}/{steps.length} weeks
                  </span>
                </div>
                <ProgressBar
                  value={steps.length ? done / steps.length : 0}
                  className="bg-cream/15"
                />
              </div>
            ) : null}
          </section>
          <PageLogCard cycle={cycle} />
        </div>

        {/* Stats */}
        <section className="app-card p-5 sm:p-6" aria-labelledby="stats-title">
          <PanelTitle title="Your progress" />
          <h3 id="stats-title" className="sr-only">
            Your progress
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-1 2xl:grid-cols-2">
            <StatTile icon="star" value={totalPoints(state)} label="Points" />
            <StatTile
              icon="flame"
              value={readingStreak(state)}
              label="Day streak"
            />
            <StatTile icon="book" value={totalPages(state)} label="Pages" />
            <StatTile
              icon="clock"
              value={totalMinutes(state)}
              label="Minutes"
            />
          </div>
          <p className="text-ink/55 mt-4 text-xs leading-5">
            {signedIn ? "Saved to your account." : "Saved on this device."}{" "}
            Points come from pages, reading time and finished books.
          </p>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
        {/* Cycle plan */}
        {steps.length > 0 || !cycle.pageCount ? (
          <section className="app-card p-5 sm:p-6 lg:col-span-2">
            <PanelTitle
              title="This cycle's plan"
              action={{ label: "Full plan", href: "/app/cycle" }}
            />
            {steps.length === 0 ? (
              <p className="text-ink/70 mt-4 text-sm leading-6">
                {
                  "The weekly plan isn't set yet. Follow the reading in the Telegram group."
                }
              </p>
            ) : null}
            <ol className="mt-4 grid gap-2">
              {steps.map((step) => {
                const checked = Boolean(state.checkIns[step.id]);
                const isNext = step.id === nextStep?.id;
                return (
                  <li
                    key={step.id}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-3 sm:px-4",
                      isNext ? "bg-peach/45" : "bg-paper",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold",
                        checked
                          ? "border-brand-orange bg-brand-orange text-white"
                          : "border-ink/20 text-ink/60",
                      )}
                      aria-hidden="true"
                    >
                      {checked ? (
                        <AppIcon name="check" className="size-4" />
                      ) : (
                        step.label.replace(/\D/g, "") || "★"
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">
                        {step.title}
                      </span>
                      <span className="text-ink/60 block text-xs">
                        {step.label} · {step.readingTarget}
                      </span>
                    </span>
                    <span className="sr-only">
                      {checked ? "Checked in" : "Not yet checked in"}
                    </span>
                    {isNext ? (
                      <span className="text-brand-orange-deep hidden text-xs font-bold sm:block">
                        Up next
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </section>
        ) : null}

        {/* Achievements */}
        <section
          className={cn(
            "app-card p-5 sm:p-6",
            steps.length === 0 && cycle.pageCount ? "lg:col-span-3" : null,
          )}
        >
          <PanelTitle
            title="Achievements"
            action={{ label: "See all", href: "/app/activities" }}
          />
          <div className="mt-4 flex items-center gap-4">
            <ProgressRing
              value={earned.length ? earnedCount / earned.length : 0}
              label={`${earnedCount}/${earned.length}`}
            />
            <p className="text-ink/70 text-sm leading-6">
              {earnedCount === 0
                ? "Log your first pages to earn your first badge."
                : `You've earned ${earnedCount} of ${earned.length} badges so far.`}
            </p>
          </div>
          <ul className="mt-4 grid gap-2">
            {earned.slice(0, 3).map((item) => (
              <li key={item.id} className="flex items-center gap-3 text-sm">
                <span
                  className={cn(
                    "inline-flex size-8 shrink-0 items-center justify-center rounded-full",
                    item.earned
                      ? "bg-warm-yellow text-ink"
                      : "bg-ink/8 text-ink/40",
                  )}
                  aria-hidden="true"
                >
                  <AppIcon name="star" className="size-4" />
                </span>
                <span className={item.earned ? "font-semibold" : "text-ink/60"}>
                  {item.title}
                </span>
                <span className="sr-only">
                  {item.earned ? "earned" : "not earned yet"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
        {/* Articles */}
        <section className="app-card p-5 sm:p-6 lg:col-span-2">
          <PanelTitle
            title="From the blog"
            action={{ label: "Library", href: "/app/library?tab=articles" }}
          />
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {articleQueue.map(({ voice, progress }) => (
              <li key={voice.slug}>
                <Link
                  href={`/app/read/${voice.slug}`}
                  className="app-card app-card-interactive bg-paper flex h-full flex-col p-4"
                >
                  <span className="text-brand-orange-deep text-xs font-bold">
                    {voice.category}
                  </span>
                  <span className="font-display mt-1 text-lg leading-snug">
                    {voice.title}
                  </span>
                  <span className="text-ink/55 mt-auto pt-3 text-xs">
                    {progress?.finishedAt
                      ? "Finished"
                      : progress
                        ? `${Math.round(progress.progress * 100)}% read`
                        : voice.readingTime}
                  </span>
                  {progress && !progress.finishedAt ? (
                    <ProgressBar value={progress.progress} className="mt-2" />
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Activity + programs */}
        <section className="app-card p-5 sm:p-6">
          <PanelTitle title="Recent activity" />
          {recent.length === 0 ? (
            <div className="mt-4">
              <EmptyNote>
                Log your pages or finish an article and it will show up here.
              </EmptyNote>
            </div>
          ) : (
            <ul className="mt-4 grid gap-3">
              {recent.map((entry) => (
                <li key={entry.id} className="flex gap-3 text-sm">
                  <span
                    className="bg-brand-orange mt-1.5 size-2 shrink-0 rounded-full"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {entry.label}
                    </span>
                    <span className="text-ink/55 text-xs">
                      {entry.points > 0 ? `+${entry.points} pts · ` : ""}
                      {formatDay(entry.day)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {openPrograms.length > 0 ? (
            <div className="border-ink/10 mt-5 border-t pt-4">
              <p className="text-ink/60 text-xs font-bold tracking-[0.12em] uppercase">
                Applications open
              </p>
              <ul className="mt-2 grid gap-1">
                {openPrograms.map((program) => (
                  <li key={program.title}>
                    <Link
                      href="/programs"
                      className="hover:text-brand-orange-deep text-sm font-semibold"
                    >
                      {program.title} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
