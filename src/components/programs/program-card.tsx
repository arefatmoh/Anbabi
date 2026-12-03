import type { CSSProperties } from "react";

import { ProgramApplyButton } from "@/components/programs/program-apply-dialog";
import type { HomeProgram } from "@/lib/content-types";

/** Warm panel + circle pairs, cycled across the cards. Closed programs use the muted pair. */
const tones = [
  { panel: "#f3e4cc", circle: "#e9b46e" },
  { panel: "#fde0cf", circle: "#f7965a" },
  { panel: "#f4ddd6", circle: "#d98a74" },
] as const;
const closedTone = { panel: "#ece9e4", circle: "#c9c3bb" };

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <rect
        x="3"
        y="4.5"
        width="14"
        height="12"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M3 8.5h14M7 3v3M13 3v3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** White line doodle drawn inside the circle, picked from the program's tag. */
function CategoryDoodle({ category }: { category: string }) {
  const tag = category.toLowerCase();
  const shape = (() => {
    if (/read|book|literat/.test(tag)) {
      // Open book with text lines
      return (
        <>
          <path d="M6 13c6-1.5 12-.5 18 3 6-3.5 12-4.5 18-3v22c-6-1.5-12-.5-18 3-6-3.5-12-4.5-18-3Z" />
          <path d="M24 16v22M11 20l8 1.5M11 26l8 1.5M29 21.5l8-1.5M29 27.5l8-1.5" />
        </>
      );
    }
    if (/lead|mentor|communit/.test(tag)) {
      // Flag planted on a little hill
      return (
        <>
          <path d="M16 40V8" />
          <path d="M16 9c5-3 9 2 14 0s7-2 9-1l-1 13c-3-1-5 0-9 1-5 2-9-3-13 0" />
          <path d="M6 41c6-4 14-5 20-2" />
        </>
      );
    }
    if (/skill|writ|workshop|craft/.test(tag)) {
      // Pencil writing a squiggle
      return (
        <>
          <path d="m14 30 17-19 6 5-17 19-8 2 2-7Z" />
          <path d="m27 15 6 5" />
          <path d="M6 42c4-3 7 1 10-1s5-3 8-1" />
        </>
      );
    }
    // Default: a small star
    return (
      <path d="m24 8 4.5 10 10.5 1-8 7 2.5 10.5L24 31l-9.5 5.5L17 26l-8-7 10.5-1Z" />
    );
  })();

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="program-card-doodle"
    >
      {shape}
    </svg>
  );
}

export function ProgramCard({
  program,
  tone = 0,
}: {
  program: HomeProgram;
  tone?: number;
}) {
  const open = program.status === "open";
  const colors = open ? tones[tone % tones.length] : closedTone;
  const deadline = program.deadline
    ? dateFormat.format(new Date(`${program.deadline}T00:00:00Z`))
    : null;

  return (
    <article
      className="home-program-card flex flex-col overflow-hidden bg-white"
      style={
        {
          "--program-panel": colors.panel,
          "--program-circle": colors.circle,
        } as CSSProperties
      }
    >
      <div className="program-card-art">
        <span className="program-card-tag bg-white">{program.category}</span>
        <span
          className={
            open
              ? "program-card-tag bg-brand-orange text-white"
              : "program-card-tag text-ink/60 bg-white/80"
          }
        >
          {open ? "Open" : "Closed"}
        </span>
        <span className="program-card-circle" aria-hidden="true" />
        <CategoryDoodle category={program.category} />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-2xl leading-tight font-semibold">
          {program.title}
        </h3>
        <p className="text-ink/75 mt-2 text-sm leading-6">
          {program.description}
        </p>

        {program.details?.length ? (
          <ul
            className="mt-4 flex flex-wrap gap-1.5"
            aria-label="Program details"
          >
            {program.details.map((detail) => (
              <li
                key={detail}
                className="bg-paper border-ink/10 rounded-full border px-2.5 py-1 text-xs font-medium"
              >
                {detail}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto pt-5">
          <div className="border-ink/10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t pt-4">
            {deadline ? (
              <p
                className={
                  open
                    ? "text-brand-orange-deep flex items-center gap-1.5 text-sm font-semibold"
                    : "text-ink/55 flex items-center gap-1.5 text-sm font-semibold"
                }
              >
                <CalendarIcon />
                <span>
                  {open ? "Apply by " : "Closed "}
                  <time dateTime={program.deadline}>{deadline}</time>
                </span>
              </p>
            ) : null}
            {open ? (
              <ProgramApplyButton
                program={program}
                panelColor={colors.panel}
                className="text-brand-orange-deep ml-auto px-0 py-0 text-sm"
              />
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
