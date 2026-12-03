"use client";

import Link from "next/link";

import { AppIcon } from "@/components/app/app-icons";
import { EmptyNote, PanelTitle, ProgressBar, StatTile } from "@/components/app/app-ui";
import {
  POINTS,
  achievements,
  formatRelative,
  readingStreak,
  totalPoints,
  useReaderState,
} from "@/lib/reader/store";
import { cn } from "@/lib/utils";

const pointRules = [
  { label: "Check in to a week of the cycle", points: POINTS["check-in"] },
  { label: "Finish a book you uploaded", points: POINTS["upload-finished"] },
  { label: "Finish a blog article", points: POINTS["article-finished"] },
  { label: "Add a book to your library", points: POINTS["upload-added"] },
];

export function ActivitiesView({ cycleSteps }: { cycleSteps: number }) {
  const state = useReaderState();
  const badges = achievements(state, cycleSteps);
  const earned = badges.filter((badge) => badge.earned).length;

  return (
    <div className="app-page-enter grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
      <div className="grid content-start gap-5">
        <header>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">Activities</h1>
          <p className="text-ink/65 mt-1 text-sm">Badges, points, and everything you&apos;ve done in the app.</p>
        </header>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile icon="star" value={totalPoints(state)} label="Points" className="bg-white" />
          <StatTile icon="flame" value={readingStreak(state)} label="Day streak" className="bg-white" />
          <StatTile icon="activities" value={`${earned}/${badges.length}`} label="Badges" className="bg-white" />
          <StatTile icon="check" value={state.activity.length} label="Actions" className="bg-white" />
        </div>

        <section aria-labelledby="badges-title">
          <PanelTitle title="Badges" className="mb-3" />
          <h3 id="badges-title" className="sr-only">Badges</h3>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {badges.map((badge) => (
              <li
                key={badge.id}
                className={cn("app-card p-4", badge.earned && "border-warm-yellow bg-[#fffbea]")}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "inline-flex size-11 shrink-0 items-center justify-center rounded-full",
                      badge.earned ? "bg-warm-yellow text-ink" : "bg-ink/8 text-ink/35",
                    )}
                    aria-hidden="true"
                  >
                    <AppIcon name="star" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold">{badge.title}</p>
                    <p className="text-ink/60 text-xs">{badge.earned ? "Earned" : `${Math.round(badge.progress * 100)}% there`}</p>
                  </div>
                </div>
                <p className="text-ink/70 mt-3 text-sm leading-6">{badge.description}</p>
                {!badge.earned ? <ProgressBar value={badge.progress} className="mt-3" /> : null}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <aside className="grid content-start gap-5">
        <section className="app-card p-5">
          <PanelTitle title="History" />
          {state.activity.length === 0 ? (
            <div className="mt-4">
              <EmptyNote>
                Nothing yet. <Link href="/app/cycle" className="text-brand-orange-deep font-bold underline">Check in to this week</Link> to start.
              </EmptyNote>
            </div>
          ) : (
            <ul className="mt-4 grid max-h-[28rem] gap-3 overflow-y-auto pr-1">
              {state.activity.map((entry) => (
                <li key={entry.id} className="flex gap-3 text-sm">
                  <span className="text-brand-orange-deep w-12 shrink-0 font-bold tabular-nums">+{entry.points}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{entry.label}</span>
                    <span className="text-ink/55 text-xs" suppressHydrationWarning>
                      {formatRelative(entry.at)}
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
            {pointRules.map((rule) => (
              <li key={rule.label} className="flex justify-between gap-3 text-sm">
                <span className="text-ink/72">{rule.label}</span>
                <span className="font-bold tabular-nums">+{rule.points}</span>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}
