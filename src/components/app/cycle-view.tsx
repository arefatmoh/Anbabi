"use client";

import Link from "next/link";

import { AppIcon } from "@/components/app/app-icons";
import {
  AppBookCover,
  PanelTitle,
  ProgressRing,
} from "@/components/app/app-ui";
import { PageLogCard } from "@/components/app/page-log-card";
import { ReadBookLink } from "@/components/app/read-book-link";
import type { ReadingCycle } from "@/lib/content-types";
import { siteConfig } from "@/lib/site";
import { readerActions, useReaderState } from "@/lib/reader/store";
import { cn } from "@/lib/utils";

export function CycleView({ cycle }: { cycle: ReadingCycle }) {
  const state = useReaderState();
  const steps = cycle.schedule;
  const done = steps.filter((step) => state.checkIns[step.id]).length;
  const nextStep = steps.find((step) => !state.checkIns[step.id]);

  return (
    <div className="app-page-enter grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
      <div className="grid gap-5">
        <header className="app-card flex flex-col gap-5 p-5 sm:flex-row sm:p-7">
          <AppBookCover
            book={cycle.book}
            className="w-28 shrink-0 self-start sm:w-36"
          />
          <div className="min-w-0">
            <p className="text-brand-orange-deep text-xs font-bold tracking-[0.14em] uppercase">
              {cycle.statusLabel}
            </p>
            <h1 className="font-display mt-1 text-3xl leading-tight sm:text-4xl">
              {cycle.book.title}
            </h1>
            <p className="text-ink/60 text-sm font-semibold">
              {cycle.book.author}
            </p>
            <p className="text-ink/72 mt-3 text-sm leading-6">
              {cycle.shortDescription}
            </p>
            <div className="mt-4 empty:hidden">
              <ReadBookLink slug={cycle.book.slug} />
            </div>
          </div>
        </header>

        <PageLogCard cycle={cycle} />

        {steps.length > 0 || !cycle.pageCount ? (
          <section aria-labelledby="plan-title">
            <PanelTitle title="Weekly plan" className="mb-3" />
            <h3 id="plan-title" className="sr-only">
              Weekly plan
            </h3>
            {steps.length === 0 ? (
              <p className="app-card text-ink/70 p-5 text-sm leading-6">
                {
                  "The weekly plan isn't set yet. Follow the reading in the Telegram group."
                }
              </p>
            ) : null}
            <ol className="grid gap-3">
              {steps.map((step) => {
                const checkedAt = state.checkIns[step.id];
                const isNext = step.id === nextStep?.id;
                return (
                  <li
                    key={step.id}
                    className={cn(
                      "app-card p-4 sm:p-5",
                      isNext &&
                        "border-brand-orange ring-brand-orange/20 ring-4",
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={cn(
                          "inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
                          checkedAt
                            ? "border-brand-orange bg-brand-orange text-white"
                            : "border-ink/20 text-ink/60",
                        )}
                        aria-hidden="true"
                      >
                        {checkedAt ? (
                          <AppIcon name="check" className="size-5" />
                        ) : (
                          step.label.replace(/\D/g, "") || "★"
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-ink/55 text-xs font-bold tracking-[0.1em] uppercase">
                          {step.label} · {step.readingTarget}
                        </p>
                        <h4 className="font-display mt-1 text-xl leading-snug">
                          {step.title}
                        </h4>
                        <p className="text-ink/70 mt-2 text-sm leading-6">
                          <span className="font-semibold">Prompt:</span>{" "}
                          {step.prompt}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            aria-pressed={Boolean(checkedAt)}
                            onClick={() =>
                              readerActions.toggleCheckIn(
                                step.id,
                                `${cycle.book.title}: ${step.readingTarget}`,
                              )
                            }
                            className={cn(
                              "focus-visible:outline-brand-orange inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2",
                              checkedAt
                                ? "bg-peach text-brand-orange-deep hover:bg-peach/70"
                                : "bg-brand-orange hover:bg-brand-orange-deep text-white",
                            )}
                          >
                            <AppIcon name="check" className="size-4" />
                            {checkedAt ? "Checked in" : "I read this"}
                          </button>
                          {checkedAt ? (
                            <span
                              className="text-ink/55 text-xs"
                              suppressHydrationWarning
                            >
                              {new Date(checkedAt).toLocaleDateString(
                                undefined,
                                { month: "short", day: "numeric" },
                              )}{" "}
                              · tap to undo
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ) : null}
      </div>

      <aside className="grid content-start gap-5">
        {steps.length > 0 ? (
          <section className="app-card flex items-center gap-5 p-5">
            <ProgressRing
              value={steps.length ? done / steps.length : 0}
              size={96}
            />
            <div>
              <p className="font-display text-2xl leading-tight">
                {done} of {steps.length}
              </p>
              <p className="text-ink/65 text-sm">steps checked in</p>
            </div>
          </section>
        ) : null}

        {cycle.prompts.length > 0 ? (
          <section className="app-card p-5">
            <PanelTitle title="Big questions" />
            <ul className="mt-3 grid gap-3">
              {cycle.prompts.map((prompt) => (
                <li
                  key={prompt}
                  className="text-ink/75 flex gap-3 text-sm leading-6"
                >
                  <span
                    className="bg-brand-orange mt-2 size-2 shrink-0 rounded-full"
                    aria-hidden="true"
                  />
                  {prompt}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="app-card bg-peach/45 p-5">
          <p className="font-display text-xl leading-snug">
            Discuss this week with the circle
          </p>
          <p className="text-ink/70 mt-2 text-sm leading-6">
            Prompts and conversation happen in the Telegram group.
          </p>
          <a
            href={siteConfig.telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="bg-ink text-cream hover:bg-charcoal mt-4 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-bold transition"
          >
            Open Telegram
          </a>
          <Link
            href={`/cycles/${cycle.slug}`}
            className="text-brand-orange-deep mt-3 block text-sm font-bold hover:underline"
          >
            Cycle page on the website →
          </Link>
        </section>
      </aside>
    </div>
  );
}
