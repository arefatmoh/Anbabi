"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import type { CSSProperties } from "react";

import { ArrowIcon, Button } from "@/components/ui/button";
import { LineIcon } from "@/components/ui/line-icon";
import type { HomeProgram } from "@/lib/content-types";
import { cn } from "@/lib/utils";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * A Google Form link that can be shown inside the window: full
 * docs.google.com/forms links get `embedded=true`. Short forms.gle links
 * cannot be embedded, so they only open in a new tab.
 */
function embeddableForm(url: string | undefined) {
  if (!url) return null;
  try {
    const link = new URL(url);
    if (
      link.hostname !== "docs.google.com" ||
      !link.pathname.includes("/forms/")
    )
      return null;
    link.pathname = link.pathname.replace(
      /\/(edit|viewform)?\/?$/,
      "/viewform",
    );
    link.searchParams.set("embedded", "true");
    return link.toString();
  } catch {
    return null;
  }
}

/**
 * "Apply Now" for a program. It opens a window with the program poster (when
 * there is one), the details and deadline, the training content, what
 * participants come away with, who it is for, and the application: the
 * program's Google Form shown inside the window, or the contact page.
 */
export function ProgramApplyButton({
  program,
  panelColor,
  className,
}: {
  program: HomeProgram;
  panelColor: string;
  className?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  const [formLoaded, setFormLoaded] = useState(false);
  const embedUrl = embeddableForm(program.applyFormUrl);
  const deadline = program.deadline
    ? dateFormat.format(new Date(`${program.deadline}T00:00:00Z`))
    : null;

  function open() {
    if (program.deadline) {
      const end = new Date(`${program.deadline}T23:59:59Z`).getTime();
      setDaysLeft(Math.max(0, Math.ceil((end - Date.now()) / 86_400_000)));
    }
    dialogRef.current?.showModal();
  }

  return (
    <>
      <Button
        variant="ghost"
        aria-haspopup="dialog"
        onClick={open}
        className={cn("cursor-pointer", className)}
      >
        {program.action} <ArrowIcon />
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="program-dialog"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current.close();
        }}
      >
        <div className="program-dialog-body">
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialogRef.current?.close()}
            className="bg-paper/85 hover:bg-paper focus-visible:outline-brand-orange absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-full focus-visible:outline-2"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="size-4"
            >
              <path
                d="m6 6 12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Poster and the program at a glance */}
          <div
            className={cn(
              "grid gap-5 px-5 pt-6 pb-6 sm:px-7",
              program.poster && "sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6",
            )}
            style={{ background: panelColor } as CSSProperties}
          >
            {program.poster ? (
              <div className="program-dialog-poster relative mx-auto aspect-[3/4] w-40 overflow-hidden rounded-xl sm:mx-0">
                <Image
                  src={program.poster.src}
                  unoptimized={program.poster.src?.startsWith("https://")}
                  alt={program.poster.alt}
                  fill
                  sizes="10rem"
                  className="object-cover"
                />
              </div>
            ) : null}
            <div className="min-w-0 pr-8">
              <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
                <span className="bg-paper rounded-full px-2.5 py-1">
                  {program.category}
                </span>
                <span className="bg-brand-orange rounded-full px-2.5 py-1 text-white">
                  Open
                </span>
              </div>
              <h2
                id={titleId}
                className="font-display mt-2.5 text-3xl leading-tight font-semibold"
              >
                {program.title}
              </h2>
              <p className="text-ink/75 mt-2 text-sm leading-6">
                {program.about ?? program.description}
              </p>
              {program.details?.length ? (
                <ul
                  className="mt-3 flex flex-wrap gap-1.5"
                  aria-label="Program details"
                >
                  {program.details.map((detail) => (
                    <li
                      key={detail}
                      className="bg-paper rounded-full px-2.5 py-1 text-xs font-medium"
                    >
                      {detail}
                    </li>
                  ))}
                </ul>
              ) : null}
              {deadline ? (
                <p className="text-brand-orange-deep mt-3 flex items-center gap-1.5 text-sm font-semibold">
                  <LineIcon name="calendar" float={false} className="size-5" />
                  Apply by {deadline}
                  {daysLeft !== null && daysLeft > 0 ? (
                    <span className="text-ink/60 font-medium">
                      · {daysLeft} {daysLeft === 1 ? "day" : "days"} left
                    </span>
                  ) : null}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-7 px-5 py-6 sm:px-7">
            {/* Training content */}
            {program.training?.length ? (
              <section aria-labelledby={`${titleId}-training`}>
                <h3
                  id={`${titleId}-training`}
                  className="font-display text-xl font-semibold"
                >
                  What the training covers
                </h3>
                <ol className="program-dialog-timeline mt-4 grid gap-4">
                  {program.training.map((step) => (
                    <li key={step.title} className="relative pl-7">
                      <span aria-hidden="true" className="program-dialog-dot" />
                      <p className="text-brand-orange-deep text-xs font-bold tracking-[0.1em] uppercase">
                        {step.label}
                      </p>
                      <p className="mt-0.5 font-semibold">{step.title}</p>
                      <p className="text-ink/65 text-sm leading-6">
                        {step.description}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {program.outcomes?.length || program.audience ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {program.outcomes?.length ? (
                  <section>
                    <h3 className="font-display text-lg font-semibold">
                      You leave with
                    </h3>
                    <ul className="mt-2.5 grid gap-1.5 text-sm">
                      {program.outcomes.map((outcome) => (
                        <li key={outcome} className="flex items-start gap-2">
                          <LineIcon
                            name="check"
                            float={false}
                            className="text-brand-orange-deep mt-px size-5 shrink-0"
                          />
                          {outcome}
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
                {program.audience ? (
                  <section>
                    <h3 className="font-display text-lg font-semibold">
                      Who it&apos;s for
                    </h3>
                    <p className="text-ink/70 mt-2.5 text-sm leading-6">
                      {program.audience}
                    </p>
                  </section>
                ) : null}
              </div>
            ) : null}

            {/* The application */}
            <section
              aria-labelledby={`${titleId}-apply`}
              className="border-ink/10 border-t pt-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3
                  id={`${titleId}-apply`}
                  className="font-display text-xl font-semibold"
                >
                  Apply
                </h3>
                {program.applyFormUrl ? (
                  <a
                    href={program.applyFormUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-orange-deep text-sm font-semibold underline underline-offset-4"
                  >
                    Open in Google Forms ↗
                  </a>
                ) : null}
              </div>

              {embedUrl ? (
                <div className="program-dialog-form mt-3">
                  {!formLoaded ? (
                    <p className="text-ink/55 absolute inset-x-0 top-10 text-center text-sm">
                      Loading the form…
                    </p>
                  ) : null}
                  <iframe
                    src={embedUrl}
                    title={`${program.title} application form`}
                    loading="lazy"
                    onLoad={() => setFormLoaded(true)}
                    className="relative h-full w-full border-0"
                  />
                </div>
              ) : program.applyFormUrl ? (
                <a
                  href={program.applyFormUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-ink hover:bg-charcoal mt-3 flex min-h-12 items-center justify-center gap-2 rounded-xl font-semibold text-white"
                >
                  Open the application form <ArrowIcon />
                </a>
              ) : process.env.NODE_ENV === "development" ? (
                // Only on the local preview: a reminder of where the form goes.
                <div className="border-brand-orange/50 bg-peach/30 mt-3 grid place-items-center gap-2 rounded-2xl border-2 border-dashed px-5 py-10 text-center">
                  <LineIcon
                    name="pen"
                    float={false}
                    className="text-brand-orange-deep size-8"
                  />
                  <p className="font-semibold">The Google Form goes here</p>
                  <p className="text-ink/65 max-w-sm text-sm leading-6">
                    Add this program&apos;s form link as{" "}
                    <code>applyFormUrl</code> in the program data and the form
                    will show here.
                  </p>
                </div>
              ) : (
                <p className="bg-peach/40 text-ink/75 mt-3 rounded-2xl p-5 text-sm leading-6">
                  The application form for this program opens soon. Check back
                  here.
                </p>
              )}
            </section>
          </div>
        </div>
      </dialog>
    </>
  );
}
