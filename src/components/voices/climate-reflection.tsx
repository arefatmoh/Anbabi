"use client";

import { useId, useState } from "react";

const views = [
  {
    label: "The book",
    facts: [
      ["Title", "The Ministry for the Future"],
      ["Author", "Kim Stanley Robinson"],
      ["First published", "2020"],
    ],
  },
  {
    label: "The premise",
    facts: [
      ["The setting", "A near future reshaped by climate change"],
      ["The institution", "A fictional organisation established in 2025"],
      [
        "Its mandate",
        "Represent future generations and protect living creatures",
      ],
    ],
  },
  {
    label: "How it is told",
    facts: [
      ["Form", "A novel told through fictional eyewitness accounts"],
      [
        "Perspective",
        "The accounts let readers encounter the same crisis from different points of view",
      ],
    ],
  },
];

export function ClimateReflection() {
  const viewId = useId();
  const [active, setActive] = useState(0);

  return (
    <aside
      className="border-ink/15 bg-cream my-9 rounded-2xl border p-5 sm:p-7"
      aria-labelledby={viewId + "-title"}
    >
      <h2
        id={viewId + "-title"}
        className="font-display text-3xl font-semibold"
      >
        Inside the novel
      </h2>
      <div
        role="group"
        aria-label="Explore book facts"
        className="mt-4 flex flex-wrap gap-2"
      >
        {views.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={active === index}
            aria-controls={viewId}
            onClick={() => setActive(index)}
            className={`border-ink/20 min-h-11 rounded-lg border px-3 text-sm font-semibold ${active === index ? "bg-ink text-white" : "hover:bg-peach bg-white"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <dl
        id={viewId}
        aria-live="polite"
        className="divide-ink/10 border-ink/10 mt-4 divide-y rounded-xl border bg-white px-4"
      >
        {views[active].facts.map(([label, value]) => (
          <div
            key={label}
            className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr] sm:gap-3"
          >
            <dt className="text-ink/65 text-sm font-semibold">{label}</dt>
            <dd className="text-sm">{value}</dd>
          </div>
        ))}
      </dl>
      <a
        className="text-brand-orange-deep mt-4 inline-block text-sm font-semibold underline underline-offset-4"
        href="https://www.orbit-books.co.uk/titles/kim-stanley-robinson/the-ministry-for-the-future/9780356508856/"
      >
        Book details from Orbit
      </a>
    </aside>
  );
}
