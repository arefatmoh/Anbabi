"use client";

import { useSyncExternalStore } from "react";

const DAY = 86_400;

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, 60_000);
  return () => clearInterval(timer);
}
/** Whole minutes, in seconds: enough for the day to change on its own at midnight. */
const nowInSeconds = () => Math.floor(Date.now() / 60_000) * 60;
/** The server cannot know the visitor's "now", so the count starts in the browser. */
const onServer = () => null;

/**
 * Days left to finish the book, with a line that fills from the first to
 * the last reading day. The last day counts in full, Addis Ababa time.
 */
export function CycleCountdown({
  startDate,
  endDate,
}: {
  startDate?: string;
  endDate: string;
}) {
  const now = useSyncExternalStore(subscribe, nowInSeconds, onServer);
  const end = Date.parse(`${endDate}T23:59:59+03:00`) / 1000;
  if (Number.isNaN(end)) return null;

  const start = startDate
    ? Date.parse(`${startDate}T00:00:00+03:00`) / 1000
    : NaN;
  const hasLine = start < end;
  const left = now === null ? null : end - now;
  const days = left === null ? null : Math.floor(left / DAY);
  const percent =
    now === null || !hasLine
      ? 0
      : Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));

  return (
    <div className="mt-5">
      <p role="timer" className="text-sm font-semibold">
        {left !== null && left < 0 ? (
          "The time for this book has ended."
        ) : days === 0 ? (
          "Last day to finish the book"
        ) : (
          <>
            <span className="text-brand-orange-deep font-bold tabular-nums">
              {days ?? "–"} {days === 1 ? "day" : "days"}
            </span>{" "}
            left to finish the book
          </>
        )}
      </p>
      {hasLine ? (
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-black/[0.07]"
          role="progressbar"
          aria-label="Reading time used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
        >
          <div
            className="cycle-card-progress h-full rounded-full"
            style={{ width: `${percent}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
