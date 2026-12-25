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

const pad = (value: number) => String(Math.floor(value)).padStart(2, "0");

/**
 * Live time left to finish the book, with a line that fills from the first to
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
      <div
        role="timer"
        className="flex items-baseline justify-between gap-3 text-sm"
      >
        {left !== null && left < 0 ? (
          <p className="font-semibold">The time for this book has ended.</p>
        ) : (
          <>
            <p className="font-semibold">
              <span className="text-brand-orange-deep font-bold tabular-nums">
                {days ?? "–"} {days === 1 ? "day" : "days"}
              </span>{" "}
              left to finish the book
            </p>
            <p
              aria-hidden="true"
              className="text-ink/65 shrink-0 text-xs font-semibold tabular-nums"
            >
              {left === null
                ? null
                : `${pad((left % DAY) / 3600)}h ${pad((left % 3600) / 60)}m ${pad(left % 60)}s`}
            </p>
          </>
        )}
      </div>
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
