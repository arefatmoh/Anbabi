"use client";

import { useId, useState } from "react";
import type { FormEvent } from "react";

import { AppIcon } from "@/components/app/app-icons";
import { PanelTitle, ProgressBar } from "@/components/app/app-ui";
import { ReadingPledge, bookCopies } from "@/components/app/reading-pledge";
import type { ReadingCycle } from "@/lib/content-types";
import { POINTS, currentPage, dailyGoal } from "@/lib/reader/counting";
import { useCanReadBook } from "@/lib/reader/cycle-book";
import { useOnline } from "@/lib/reader/online";
import { readerActions, useReaderState } from "@/lib/reader/store";
import { cn } from "@/lib/utils";

/** More than this at once is usually a typing mistake. */
const BIG_STEP = 40;

/** The reader's place in the cycle's book, for any copy: paper, phone or PDF. */
export function PageLogCard({ cycle }: { cycle: ReadingCycle }) {
  const state = useReaderState();
  const inputId = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const { slug, title } = cycle.book;
  const inApp = useCanReadBook(slug);
  const online = useOnline();
  const pages = cycle.pageCount ?? 0;
  if (!pages) return null;

  const copy = state.pledges[slug]?.copy;
  if (!copy)
    return (
      <section className="app-card p-5 sm:p-6">
        <PanelTitle title="Start this book" className="mb-3" />
        <ReadingPledge slug={slug} />
      </section>
    );

  // A soft copy read in the app counts by itself; only other copies are typed in.
  const automatic = copy === "soft" && inApp !== false;

  const book = state.books[slug];
  const page = currentPage(book);
  const finished = Boolean(book?.finishedAt);
  const { today, goal, left } = dailyGoal(book, pages, cycle.endDate);

  const typed = draft === null ? page : Number(draft);
  const valid =
    draft !== "" && Number.isInteger(typed) && typed >= 0 && typed <= pages;
  const changed = draft !== null && valid && typed !== page;

  const big = changed && typed - page > BIG_STEP;

  function add(count: number) {
    setDraft(String(Math.min(pages, (valid ? typed : page) + count)));
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!changed) return;
    readerActions.logPage(slug, title, pages, typed);
    setDraft(null);
  }

  return (
    <section className="app-card p-5 sm:p-6">
      <PanelTitle
        title={
          finished
            ? "You finished the book!"
            : automatic
              ? "Your pages"
              : "What page are you on?"
        }
      />
      <div
        role="group"
        aria-label="The copy I read"
        className="bg-ink/6 mt-3 grid grid-cols-2 gap-1 rounded-full p-1"
      >
        {bookCopies.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={copy === item.id}
            onClick={() => {
              if (copy !== item.id) readerActions.pledge(slug, item.id);
            }}
            className={cn(
              "focus-visible:outline-brand-orange min-h-10 rounded-full text-sm font-bold focus-visible:outline-3",
              copy === item.id ? "bg-white shadow-sm" : "text-ink/65",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="text-ink/70 mt-2 text-sm leading-6">
        {automatic
          ? "Your pages count by themselves while you read in the app, with or without internet."
          : "Add the page you reached each time you read."}
      </p>
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold">
          <span className="font-display text-3xl tabular-nums">{page}</span>{" "}
          <span className="text-ink/60">of {pages} pages</span>
        </p>
        <p className="text-brand-orange-deep text-sm font-bold tabular-nums">
          {Math.floor((page / pages) * 100)}%
        </p>
      </div>
      <ProgressBar value={page / pages} className="mt-2 h-2.5" />
      <p
        className="text-ink/70 mt-3 text-sm leading-6"
        aria-live="polite"
        suppressHydrationWarning
      >
        {finished
          ? "Bring your thoughts to the closing session."
          : left === 0
            ? "The time for this book has ended, but you can still finish it."
            : today >= goal
              ? `Today’s goal reached: ${today} of ${goal} pages. ${left === 1 ? "It is the last day." : `${left} days left.`}`
              : `Today: ${today} of ${goal} pages. ${left === 1 ? "It is the last day." : `${left} days left.`}`}
      </p>

      {automatic ? null : (
        <>
          <form onSubmit={save} className="mt-4 flex flex-wrap items-end gap-2">
            <label
              htmlFor={inputId}
              className="grid gap-1.5 text-sm font-semibold"
            >
              I reached page
              <input
                id={inputId}
                type="number"
                inputMode="numeric"
                min={0}
                max={pages}
                step={1}
                value={draft ?? String(page)}
                onChange={(event) => setDraft(event.target.value)}
                onFocus={(event) => event.target.select()}
                aria-invalid={!valid}
                className="border-ink/20 focus:border-brand-orange h-12 w-28 rounded-xl border bg-white px-4 text-lg font-bold tabular-nums outline-none"
              />
            </label>
            {[1, 5, 10].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => add(count)}
                aria-label={`Add ${count} ${count === 1 ? "page" : "pages"}`}
                className="border-ink/15 hover:border-brand-orange focus-visible:outline-brand-orange h-12 min-w-12 rounded-xl border bg-white px-3 text-sm font-bold tabular-nums focus-visible:outline-3"
              >
                +{count}
              </button>
            ))}
            <button
              type="submit"
              disabled={!changed}
              className="bg-brand-orange hover:bg-brand-orange-deep focus-visible:outline-brand-orange inline-flex h-12 grow items-center justify-center gap-2 rounded-full px-6 text-sm font-bold text-white transition focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-45 sm:grow-0"
            >
              <AppIcon name="check" className="size-4" />
              {big ? "Yes, I read them" : "Save my page"}
            </button>
          </form>
          {!valid ? (
            <p role="alert" className="text-danger mt-2 text-sm font-semibold">
              Enter a page from 0 to {pages}.
            </p>
          ) : changed && typed < page ? (
            <p className="text-ink/70 mt-2 text-sm">
              This corrects your page from {page} to {typed}.
            </p>
          ) : big ? (
            <p role="status" className="mt-2 text-sm font-semibold">
              That is {typed - page} pages. Did you really read them all? Up to{" "}
              {POINTS.maxPagesPerDay} pages a day earn points.
            </p>
          ) : null}
        </>
      )}
      {online ? null : (
        <p role="status" className="text-ink/70 mt-3 text-sm">
          You’re offline. Your pages are kept on this device and join your
          account when you’re back online.
        </p>
      )}
    </section>
  );
}
