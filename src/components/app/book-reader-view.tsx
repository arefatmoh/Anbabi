"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { AppBookCover } from "@/components/app/app-ui";
import { PdfBook } from "@/components/app/pdf-book";
import { ReadingPledge } from "@/components/app/reading-pledge";
import type { ReadingCycle } from "@/lib/content-types";
import { currentPage, dailyGoal } from "@/lib/reader/counting";
import { loadCycleBook } from "@/lib/reader/cycle-book";
import type { OpenedBook } from "@/lib/reader/cycle-book";
import { countPage, toBookPage, toPdfPage } from "@/lib/reader/pdf-pages";
import type { PageMap } from "@/lib/reader/pdf-pages";
import { readState, readerActions } from "@/lib/reader/store";
import { hasSession } from "@/lib/reader/sync";

type Loaded = OpenedBook | "pledge" | "loading" | "login" | "none" | "error";

/** The promise comes before the download, which a hard-copy reader doesn't need. */
async function openBook(slug: string, onProgress: (share: number) => void) {
  if (hasSession() && !readState().pledges[slug]) return "pledge";
  return loadCycleBook(slug, onProgress);
}

/** The cycle's book in the app. Pages and time count while it is read. */
export function BookReaderView({ cycle }: { cycle: ReadingCycle }) {
  const { slug, title } = cycle.book;
  const [loaded, setLoaded] = useState<Loaded>("loading");
  const [share, setShare] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const router = useRouter();

  useEffect(() => {
    let left = false;
    openBook(slug, (value) => {
      if (!left) setShare(value);
    })
      .then((result) => {
        if (!left) setLoaded(result);
      })
      .catch(() => {
        if (!left) setLoaded("error");
      });
    return () => {
      left = true;
    };
  }, [slug, attempt]);

  if (typeof loaded === "object")
    return <CycleBook cycle={cycle} book={loaded} />;

  function load() {
    setLoaded("loading");
    setShare(0);
    setAttempt((count) => count + 1);
  }

  if (loaded === "pledge")
    return (
      <div className="bg-paper flex min-h-dvh flex-col items-center justify-center px-5 py-8">
        <div className="w-full max-w-sm">
          <div className="mb-5 flex items-center gap-4">
            <AppBookCover book={cycle.book} className="w-16 shrink-0" />
            <div className="min-w-0">
              <h1 className="font-display text-2xl">Before you read</h1>
              <p className="text-ink/70 text-sm leading-5">{title}</p>
            </div>
          </div>
          <ReadingPledge
            slug={slug}
            onDone={(copy) =>
              copy === "soft" ? load() : router.push("/app/cycle")
            }
          />
          <p className="mt-4 text-center">
            <Link
              href="/app/cycle"
              className="inline-flex min-h-11 items-center text-sm font-bold underline"
            >
              Back to the cycle
            </Link>
          </p>
        </div>
      </div>
    );

  const main =
    "bg-brand-orange hover:bg-brand-orange-deep inline-flex min-h-12 items-center rounded-full px-6 text-sm font-bold text-white";
  const other =
    "border-ink/20 hover:border-ink inline-flex min-h-12 items-center rounded-full border bg-white px-6 text-sm font-bold";

  return (
    <div className="bg-paper flex min-h-dvh flex-col items-center justify-center gap-5 px-6 py-10 text-center">
      <AppBookCover book={cycle.book} className="w-36" />
      <h1 className="font-display text-3xl">{title}</h1>
      {loaded === "loading" ? (
        <div role="status" className="grid w-full max-w-xs gap-3">
          <p>
            {share > 0
              ? `Getting your book: ${Math.floor(share * 100)}%`
              : "Opening the book…"}
          </p>
          {share > 0 ? (
            <>
              <progress
                aria-hidden="true"
                value={share}
                max={1}
                className="accent-brand-orange h-2 w-full"
              />
              <p className="text-ink/70 text-sm">
                It downloads once, then opens without internet.
              </p>
            </>
          ) : null}
        </div>
      ) : loaded === "login" ? (
        <>
          <p className="text-ink/75 max-w-sm">
            Create a free account to read this book here. Your page, notes and
            points stay with you on every device.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/account/signup" className={main}>
              Sign up to read
            </Link>
            <Link href="/account/login" className={other}>
              Log in
            </Link>
          </div>
          <Link href="/app/cycle" className="text-sm font-bold underline">
            Back to the cycle
          </Link>
        </>
      ) : loaded === "none" ? (
        <>
          <p className="text-ink/75 max-w-sm">
            This book can’t be read in the app yet. You can still log the pages
            you read in your own copy.
          </p>
          <Link href="/app/cycle" className={main}>
            Back to the cycle
          </Link>
        </>
      ) : (
        <>
          <p role="alert" className="text-ink/75 max-w-sm">
            The book didn’t open. Check your connection and try again.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className={main} onClick={load}>
              Try again
            </button>
            <Link href="/app/cycle" className={other}>
              Back to the cycle
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function CycleBook({ cycle, book }: { cycle: ReadingCycle; book: OpenedBook }) {
  const { slug, title } = cycle.book;
  const { endDate } = cycle;
  const [ask, setAsk] = useState<{ page: number; pages: number } | null>(null);
  const [cheer, setCheer] = useState<string | null>(() =>
    navigator.onLine
      ? null
      : "You’re offline. Your pages still count, and save to your account later.",
  );
  /** What the reader sees about the open page, by its PDF page. */
  const [status, setStatus] = useState({ page: 0, text: "" });
  const spent = useRef({
    page: 0,
    unsaved: 0,
    refused: 0,
    /** Seconds on each printed page, so only pages really read count. */
    pages: new Map<number, number>(),
  });

  const count = useCallback(
    (page: number, pages: number) => {
      const before = dailyGoal(readState().books[slug], pages, endDate);
      readerActions.logPage(slug, title, pages, page);
      const log = readState().books[slug];
      const after = dailyGoal(log, pages, endDate);
      if (log?.finishedAt) setCheer("You finished the book. Well done!");
      else if (before.today < before.goal && after.today >= after.goal)
        setCheer(`Today’s goal reached: ${after.today} pages.`);
    },
    [slug, title, endDate],
  );

  const onRead = useCallback(
    (page: number, map: PageMap, seconds: number, leaving: boolean) => {
      const now = spent.current;
      now.unsaved += seconds;
      const whole = Math.floor(now.unsaved);
      if (whole >= 15 || (leaving && whole > 0)) {
        now.unsaved -= whole;
        readerActions.addReadingTime(whole);
      }

      if (now.page !== page) {
        now.page = page;
        setAsk(null);
      }
      const reached = toBookPage(page, map);
      now.pages.set(reached, (now.pages.get(reached) ?? 0) + seconds);
      const next = countPage(
        reached,
        currentPage(readState().books[slug]),
        now.pages,
      );
      const { step } = next;
      const text =
        reached === 0
          ? "Counting starts at page 1"
          : next.step === "wait"
            ? `Counts in ${Math.ceil(next.seconds)} s`
            : step === "ask"
              ? "Not counted yet"
              : "✓ Counted";
      setStatus((old) =>
        old.page === page && old.text === text ? old : { page, text },
      );
      if (step === "count") count(reached, map.bookPages);
      else if (step === "ask" && now.refused !== page)
        setAsk({ page: reached, pages: map.bookPages });
    },
    [slug, count],
  );

  useEffect(() => {
    if (!cheer) return;
    const timer = window.setTimeout(() => setCheer(null), 6000);
    return () => window.clearTimeout(timer);
  }, [cheer]);

  /** Opens where they stopped, or at the page they logged from a paper copy since. */
  function start(map: PageMap) {
    const { places, books } = readState();
    const place = places[slug];
    const log = books[slug];
    const logged = currentPage(log);
    if (logged > 0 && (!place || log.updatedAt > place.updatedAt)) {
      const page = toPdfPage(logged, map);
      return Math.max(page, place?.page ?? 1);
    }
    return place?.page ?? 1;
  }

  return (
    <PdfBook
      id={slug}
      title={title}
      data={book.data}
      firstPage={book.firstPage}
      bookPages={cycle.pageCount}
      backHref="/app/cycle"
      backLabel="Back to the cycle"
      start={start}
      onRead={onRead}
      status={status}
      notice={
        ask || cheer ? (
          <div
            role="status"
            className="bg-peach text-ink flex flex-wrap items-center justify-center gap-3 px-4 py-2 text-sm font-semibold"
          >
            {ask ? (
              <>
                <span>Have you read up to page {ask.page}?</span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    className="bg-ink text-cream min-h-11 rounded-full px-4 font-bold"
                    onClick={() => {
                      count(ask.page, ask.pages);
                      setAsk(null);
                    }}
                  >
                    Yes, count it
                  </button>
                  <button
                    type="button"
                    className="border-ink/30 min-h-11 rounded-full border px-4 font-bold"
                    onClick={() => {
                      spent.current.refused = spent.current.page;
                      setAsk(null);
                    }}
                  >
                    No, just looking
                  </button>
                </span>
              </>
            ) : (
              cheer
            )}
          </div>
        ) : null
      }
    />
  );
}
