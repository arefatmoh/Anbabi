"use client";

import { useEffect, useState } from "react";

function remaining(endsAt: number, now: number) {
  const total = Math.max(0, endsAt - now);
  return {
    total,
    days: Math.floor(total / 86_400_000),
    hours: Math.floor(total / 3_600_000) % 24,
    minutes: Math.floor(total / 60_000) % 60,
    seconds: Math.floor(total / 1000) % 60,
  };
}

/** Live "offer ends in" countdown: days, hours, minutes and seconds. */
export function PromoCountdown({
  endsAt,
  endsLabel,
}: {
  endsAt: string;
  endsLabel: string;
}) {
  const end = new Date(endsAt).getTime();
  // Rendered on the server without numbers; the clock starts once in the browser.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);

  const left = now === null ? null : remaining(end, now);
  if (left && left.total === 0) {
    return <p className="text-sm font-semibold">This offer has ended.</p>;
  }

  const units = [
    { label: "days", value: left?.days },
    { label: "hrs", value: left?.hours },
    { label: "min", value: left?.minutes },
    { label: "sec", value: left?.seconds },
  ];

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-ink/75 text-sm font-semibold">
        Offer ends in
        <span className="sr-only"> ({endsLabel})</span>
      </p>
      <ol className="flex gap-1.5" aria-hidden="true">
        {units.map((unit) => (
          <li
            key={unit.label}
            className="bg-ink flex min-w-12 flex-col items-center rounded-lg px-2 py-1.5 text-white"
          >
            <span className="font-display text-lg leading-none font-semibold tabular-nums">
              {unit.value === undefined
                ? "--"
                : String(unit.value).padStart(2, "0")}
            </span>
            <span className="text-[0.6rem] tracking-wide text-white/60 uppercase">
              {unit.label}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
