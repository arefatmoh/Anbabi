"use client";

import { useSyncExternalStore } from "react";

const DAY = 86_400;

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}
const nowInSeconds = () => Math.floor(Date.now() / 1000);
/** The server cannot know the visitor's "now", so the count starts in the browser. */
const onServer = () => null;

/** Live time left to finish the book. The last day counts in full, Addis Ababa time. */
export function CycleCountdown({ endDate }: { endDate: string }) {
  const now = useSyncExternalStore(subscribe, nowInSeconds, onServer);
  const end = Date.parse(`${endDate}T23:59:59+03:00`) / 1000;
  if (Number.isNaN(end)) return null;

  const left = now === null ? null : end - now;
  const days = left === null ? null : Math.floor(left / DAY);
  const clock =
    left === null
      ? []
      : [
          { value: Math.floor((left % DAY) / 3600), unit: "h" },
          { value: Math.floor((left % 3600) / 60), unit: "m" },
          { value: Math.floor(left % 60), unit: "s" },
        ];

  return (
    <div
      role="timer"
      className="bg-peach/60 mt-5 flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl px-4 py-2.5"
    >
      {left !== null && left < 0 ? (
        <p className="text-sm font-semibold">
          The time for this book has ended.
        </p>
      ) : (
        <>
          <p className="text-sm font-semibold">
            <span className="font-display text-brand-orange-deep mr-1.5 text-3xl leading-none tabular-nums">
              {days ?? "–"}
            </span>
            {days === 1 ? "day" : "days"} left to finish the book
          </p>
          <p
            aria-hidden="true"
            className="text-ink/70 flex gap-2 text-sm font-bold tabular-nums"
          >
            {clock.map(({ value, unit }) => (
              <span key={unit}>
                {String(value).padStart(2, "0")}
                {unit}
              </span>
            ))}
          </p>
        </>
      )}
    </div>
  );
}
