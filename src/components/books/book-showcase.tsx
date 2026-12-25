"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

import { BookCoverImage } from "@/components/books/book-cover-image";
import { ArrowIcon } from "@/components/ui/button";
import type { MockBook } from "@/lib/content-types";
import { assets } from "@/lib/assets";
import { cn } from "@/lib/utils";
import "./book-showcase.css";

const spineColors = {
  charcoal: { background: "#d39a21", color: "#17150e" },
  paper: { background: "#eee7d4", color: "#26251e" },
  orange: { background: "#9c421e", color: "#fff5e7" },
} as const;

const bookSpines: Record<string, { background: string; color: string }> = {
  "muslim-politics-in-ethiopia": { background: "#235f8f", color: "#ffffff" },
  "principles-of-state-and-government-in-islam": {
    background: "#7d6608",
    color: "#fffaf0",
  },
  "animal-farm": { background: "#8f3222", color: "#fff4dc" },
  "eat-that-frog": { background: "#d69c23", color: "#201704" },
  "who-moved-my-cheese": { background: "#d9c9aa", color: "#342b21" },
  "the-productive-muslim": { background: "#dba426", color: "#291900" },
  "atomic-habits": { background: "#879071", color: "#fff8e8" },
  "deep-work": { background: "#e5aa28", color: "#1a150c" },
  "the-daily-stoic": { background: "#293b45", color: "#fff4dd" },
  "the-courage-to-be-disliked": { background: "#788363", color: "#fff4dd" },
  "the-art-of-thinking-clearly": { background: "#d9cbb2", color: "#33291d" },
  "dopamine-nation": { background: "#a55239", color: "#fff4dd" },
  "digital-minimalism": { background: "#263943", color: "#fff4dd" },
  "the-psychology-of-money": { background: "#d7c3a7", color: "#33291d" },
  essentialism: { background: "#984b32", color: "#fff4dd" },
};

const shelfCategories = [
  "All books",
  "Politics",
  "Productivity",
  "Fiction",
  "Personal Growth",
  "Faith & Growth",
] as const;
type ShelfCategory = (typeof shelfCategories)[number];
const shelfOrder = [
  "atomic-habits",
  "the-daily-stoic",
  "eat-that-frog",
  "who-moved-my-cheese",
  "animal-farm",
  "principles-of-state-and-government-in-islam",
  "the-courage-to-be-disliked",
  "the-psychology-of-money",
  "the-productive-muslim",
  "the-art-of-thinking-clearly",
  "dopamine-nation",
  "digital-minimalism",
  "deep-work",
  "essentialism",
];
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/** True when the visitor has asked their device for less motion. */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(reducedMotionQuery);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}

/** Glide speed of the shelf, in pixels per second: gentle, but clearly moving. */
const GLIDE_SPEED = 32;
/** Speed of the one-book slide when previous / next is pressed. */
const NUDGE_SPEED = 260;
/** Space between spines (matches .shelf-run gap in the CSS). */
const SPINE_GAP = 3;

// Spines vary a little in width and height, like a real shelf.
const spineWidths = [40, 46, 38, 44, 42, 36, 48];
const spineHeights = [0.9, 0.97, 0.86, 1, 0.93, 0.88, 0.95];

/** First author's surname, as printed on a spine. */
function surname(author: string) {
  const first = author.split(/\s+(?:and|&)\s+/)[0] ?? author;
  return first.trim().split(/\s+/).pop() ?? first;
}

export type ShelfProgress = {
  week: number;
  total: number;
  percent: number;
  /** This week's step title, e.g. "Consultation: deciding together". */
  thisWeek?: string;
};

export type ShelfCircleStats = { readers: number; circles: number };

function colorsFor(book: MockBook) {
  return bookSpines[book.slug] ?? spineColors[book.coverTone];
}

function inCategory(book: MockBook, category: ShelfCategory) {
  if (category === "All books") return true;
  return (
    book.category.toLowerCase() === category.toLowerCase() ||
    book.themes.some((theme) => theme.toLowerCase() === category.toLowerCase())
  );
}

function matchesQuery(book: MockBook, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [book.title, book.author, book.category, ...book.themes].some(
    (value) => value.toLowerCase().includes(needle),
  );
}

function CoverFallback({ book }: { book: MockBook }) {
  return (
    <span className="book-showcase-cover-fallback">
      <strong>{book.title}</strong>
      <span>{book.author}</span>
    </span>
  );
}

/** A potted plant on the table, drawn in code. */
function TablePlant() {
  return (
    <svg
      className="book-room-plant"
      viewBox="0 0 90 150"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M45 98C44 76 40 58 30 40"
        stroke="#5a7049"
        strokeWidth="2.5"
        fill="none"
      />
      <path
        d="M46 98c1-22 6-44 18-60"
        stroke="#5a7049"
        strokeWidth="2.5"
        fill="none"
      />
      <path
        d="M45 98c0-18-1-30 0-50"
        stroke="#5a7049"
        strokeWidth="2.5"
        fill="none"
      />
      <path d="M30 40c-14-4-24 4-26 16 12 3 22-3 26-16Z" fill="#6f8a5a" />
      <path d="M64 38c12-8 24-4 26 8-12 5-22 2-26-8Z" fill="#7d9866" />
      <path d="M45 48c-8-12-6-26 4-34 7 10 5 24-4 34Z" fill="#647f52" />
      <path d="M38 66c-14 0-22 9-21 20 12-1 20-8 21-20Z" fill="#7d9866" />
      <path d="M54 62c13-4 24 3 25 14-12 2-21-3-25-14Z" fill="#6f8a5a" />
      <path
        d="M22 98h46l-5 44a6 6 0 0 1-6 5H33a6 6 0 0 1-6-5l-5-44Z"
        fill="#c9b49a"
      />
      <path d="M20 94h50v8H20z" fill="#b89f82" />
      <path d="M27 104h36" stroke="#a88f72" strokeWidth="1.5" opacity=".6" />
    </svg>
  );
}

/** Ring showing how far the circle is through the current book. */
function ProgressRing({ percent }: { percent: number }) {
  const radius = 15;
  const length = 2 * Math.PI * radius;
  return (
    <svg className="book-room-ring" viewBox="0 0 40 40" aria-hidden="true">
      <circle
        cx="20"
        cy="20"
        r={radius}
        fill="none"
        stroke="rgb(17 17 17 / 10%)"
        strokeWidth="4"
      />
      <circle
        cx="20"
        cy="20"
        r={radius}
        fill="none"
        stroke="var(--color-brand-orange)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={length}
        strokeDashoffset={length * (1 - percent / 100)}
        transform="rotate(-90 20 20)"
      />
      <text
        x="20"
        y="23.5"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill="currentColor"
      >
        {percent}%
      </text>
    </svg>
  );
}

/**
 * Books hero, set like a calm reading room: a search bar with a shelf / grid
 * switch, genres in a glass panel, the books standing on a table (click one to
 * open it), the circle's progress in a glass card, and a "reading now" pill for
 * the selected book.
 */
export function BookShowcase({
  books,
  currentBook,
  cycleSlug,
  progress,
  circleStats,
}: {
  books: readonly MockBook[];
  currentBook: MockBook;
  cycleSlug: string;
  progress: ShelfProgress | null;
  circleStats?: ShelfCircleStats | null;
}) {
  const searchId = useId();
  const [category, setCategory] = useState<ShelfCategory>("All books");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"shelf" | "grid">("shelf");
  const [selectedSlug, setSelectedSlug] = useState(currentBook.slug);
  // null until the visitor presses play / stop; then their choice wins.
  const [playChoice, setPlayChoice] = useState<boolean | null>(null);
  const reduceMotion = usePrefersReducedMotion();
  const playing = playChoice ?? !reduceMotion;
  const setPlaying = (value: boolean) => setPlayChoice(value);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const bookButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const shelfViewport = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstRunRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef(0);
  const nudgeRef = useRef(0);
  const pausedRef = useRef(false);

  const matching = books.filter(
    (book) => inCategory(book, category) && matchesQuery(book, query),
  );
  const others = matching
    .filter((book) => book.slug !== currentBook.slug)
    .sort((a, b) => {
      const aIndex = shelfOrder.indexOf(a.slug);
      const bIndex = shelfOrder.indexOf(b.slug);
      return (
        (aIndex < 0 ? shelfOrder.length : aIndex) -
        (bIndex < 0 ? shelfOrder.length : bIndex)
      );
    });
  const middle = Math.ceil(others.length / 2);
  const shelfBooks = matching.some((book) => book.slug === currentBook.slug)
    ? [...others.slice(0, middle), currentBook, ...others.slice(middle)]
    : others;
  const selectedBook =
    shelfBooks.find((book) => book.slug === selectedSlug) ?? shelfBooks[0];
  const genres = shelfCategories.filter((item) =>
    books.some((book) => inCategory(book, item)),
  );

  function chooseCategory(next: ShelfCategory) {
    setCategory(next);
    const filtered = books.filter(
      (book) => inCategory(book, next) && matchesQuery(book, query),
    );
    const nextBook =
      filtered.find((book) => book.slug === currentBook.slug) ?? filtered[0];
    if (nextBook) setSelectedSlug(nextBook.slug);
  }

  function navigateShelf(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const length = shelfBooks.length;
    let next: number;
    if (event.key === "ArrowRight") next = (index + 1) % length;
    else if (event.key === "ArrowLeft") next = (index - 1 + length) % length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = length - 1;
    else return;
    event.preventDefault();
    if (event.key === "ArrowRight") step(1, next);
    else if (event.key === "ArrowLeft") step(-1, next);
    else setSelectedSlug(shelfBooks[next].slug);
    bookButtons.current[next]?.focus();
  }

  const isCurrent = selectedBook?.slug === currentBook.slug;
  const selectedIndex = shelfBooks.findIndex(
    (book) => book.slug === selectedBook?.slug,
  );

  /**
   * Move to the previous (-1) or next (1) book: it is highlighted and the shelf
   * slides by one book in that direction.
   */
  function step(direction: 1 | -1, target?: number) {
    if (shelfBooks.length === 0) return;
    const next =
      target ??
      (Math.max(selectedIndex, 0) + direction + shelfBooks.length) %
        shelfBooks.length;
    setSelectedSlug(shelfBooks[next].slug);
    const width = (bookButtons.current[next]?.offsetWidth ?? 44) + SPINE_GAP;
    nudgeRef.current += direction * width;
  }

  // Keep the latest "should it glide?" answer where the animation loop can read it.
  useEffect(() => {
    pausedRef.current = !playing || held || !onScreen;
  });

  // The glide: the row of spines slides left at a gentle, steady speed and
  // loops around (the row is drawn three times). Previous / next add a quick slide
  // of one book. Nothing opens; the books stay as spines.
  useEffect(() => {
    if (view !== "shelf") return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const seconds = Math.min(120, now - last) / 1000;
      last = now;
      const viewport = shelfViewport.current;
      const track = trackRef.current;
      const run = firstRunRef.current;
      if (viewport && track && run) {
        const loop = run.offsetWidth;
        // Too few books to fill the shelf even twice over: just centre them.
        const fits = loop * 2 < viewport.clientWidth;
        track.toggleAttribute("data-static", fits);
        if (fits) {
          positionRef.current = 0;
          nudgeRef.current = 0;
          track.style.transform = "";
        } else {
          let delta = 0;
          if (nudgeRef.current !== 0) {
            const reduce = window.matchMedia(reducedMotionQuery).matches;
            const amount = reduce
              ? Math.abs(nudgeRef.current)
              : Math.min(Math.abs(nudgeRef.current), NUDGE_SPEED * seconds);
            delta = Math.sign(nudgeRef.current) * amount;
            nudgeRef.current -= delta;
            if (Math.abs(nudgeRef.current) < 0.5) nudgeRef.current = 0;
          } else if (!pausedRef.current) {
            delta = GLIDE_SPEED * seconds;
          }
          if (delta) {
            let position = positionRef.current + delta;
            if (position >= loop) position -= loop;
            if (position < 0) position += loop;
            positionRef.current = position;
            track.style.transform = `translate3d(${-position}px, 0, 0)`;
          }
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [view]);

  // Only glide while the shelf is on screen.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(Boolean(entry?.isIntersecting)),
      { threshold: 0.4 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [view]);

  return (
    <div
      className="book-showcase book-room"
      style={
        {
          "--books-oak": `url(${assets.textures.oakBookshelf})`,
        } as CSSProperties
      }
    >
      {/* Search and view switch */}
      <div className="book-glass book-room-search" role="search">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="book-room-search-icon"
        >
          <circle
            cx="11"
            cy="11"
            r="6.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="m16 16 4.5 4.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <label htmlFor={searchId} className="sr-only">
          Search books
        </label>
        <input
          id={searchId}
          type="search"
          value={query}
          placeholder="Search books, authors, themes"
          autoComplete="off"
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="book-room-toggle" role="group" aria-label="View">
          {(["shelf", "grid"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={view === item}
              onClick={() => setView(item)}
            >
              {item === "shelf" ? "Shelf" : "Grid"}
            </button>
          ))}
        </div>
      </div>
      {view === "shelf" ? (
        <p className="book-room-hint">
          <span className="book-showcase-hint-desktop">
            Hover to discover. Click to open a book.
          </span>
          <span className="book-showcase-hint-touch">
            Swipe the table. Tap a book to open it.
          </span>
        </p>
      ) : (
        <p className="book-room-hint">
          Every book on the shelf. Choose one to see its page.
        </p>
      )}

      <div className="book-room-stage">
        {/* Genres */}
        <nav
          className="book-glass book-room-genres"
          aria-label="Filter books by genre"
        >
          <p className="book-room-label">Genres</p>
          <div className="book-room-genre-list">
            {genres.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => chooseCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </nav>

        {/* The table with the books */}
        <div className="book-room-table">
          {shelfBooks.length === 0 ? (
            <div className="book-glass book-room-empty">
              <p className="font-display">No book matches “{query}”.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("All books");
                }}
              >
                Show all books
              </button>
            </div>
          ) : view === "grid" ? (
            <ul className="book-glass book-room-grid" aria-label="Books">
              {shelfBooks.map((book) => {
                const colors = colorsFor(book);
                return (
                  <li key={book.slug}>
                    <Link
                      href={`/books/${book.slug}`}
                      className="book-room-grid-item"
                    >
                      <span
                        className="book-room-grid-cover"
                        style={
                          {
                            "--spine-color": colors.background,
                            "--spine-ink": colors.color,
                          } as CSSProperties
                        }
                      >
                        {book.coverImage ? (
                          <BookCoverImage
                            src={book.coverImage.src}
                            alt=""
                            sizes="140px"
                            className="object-cover"
                            fallback={<CoverFallback book={book} />}
                          />
                        ) : (
                          <CoverFallback book={book} />
                        )}
                        {book.slug === currentBook.slug ? (
                          <span className="book-room-grid-badge">
                            Reading now
                          </span>
                        ) : null}
                      </span>
                      <span className="book-room-grid-title">{book.title}</span>
                      <span className="book-room-grid-author">
                        {book.author}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div
              className="book-showcase-stage"
              ref={stageRef}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setHeld(true);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") setHeld(false);
              }}
              onFocus={() => setHeld(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget))
                  setHeld(false);
              }}
            >
              <TablePlant />
              <div className="book-showcase-viewport" ref={shelfViewport}>
                <div
                  className="shelf-track"
                  ref={trackRef}
                  role="group"
                  aria-label="Choose a book to explore"
                >
                  {/* The row is drawn three times so the glide can loop seamlessly; the copies are hidden from assistive tech. */}
                  {[0, 1, 2].map((copy) => (
                    <div
                      key={copy}
                      ref={copy === 0 ? firstRunRef : undefined}
                      className="shelf-run"
                      aria-hidden={copy > 0 ? true : undefined}
                    >
                      {shelfBooks.map((book, index) => {
                        const isSelected = selectedBook?.slug === book.slug;
                        const colors = colorsFor(book);
                        return (
                          <button
                            key={book.slug}
                            ref={
                              copy === 0
                                ? (node) => {
                                    bookButtons.current[index] = node;
                                  }
                                : undefined
                            }
                            type="button"
                            tabIndex={copy > 0 ? -1 : undefined}
                            className="shelf-book"
                            data-selected={isSelected}
                            data-current={book.slug === currentBook.slug}
                            style={
                              {
                                "--spine-color": colors.background,
                                "--spine-ink": colors.color,
                                "--book-order": index,
                                "--spine-w": `${spineWidths[index % spineWidths.length]}px`,
                                "--spine-h":
                                  spineHeights[index % spineHeights.length],
                              } as CSSProperties
                            }
                            aria-label={`Select ${book.title} by ${book.author}${book.slug === currentBook.slug ? ", current reading cycle" : ""}`}
                            aria-pressed={isSelected}
                            onKeyDown={(event) => navigateShelf(event, index)}
                            onClick={() => setSelectedSlug(book.slug)}
                          >
                            <span
                              className="shelf-spine"
                              data-style={index % 3}
                              data-long={book.title.length > 22}
                              aria-hidden="true"
                            >
                              <span className="shelf-spine-title">
                                {book.title}
                              </span>
                              <span className="shelf-spine-author">
                                {surname(book.author)}
                              </span>
                            </span>
                            {book.slug === currentBook.slug ? (
                              <span
                                className="book-showcase-current"
                                aria-hidden="true"
                              >
                                Reading now
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
              <div className="book-showcase-shelf" aria-hidden="true" />
              <div className="book-room-legs" aria-hidden="true">
                <span />
                <span />
              </div>
            </div>
          )}

          {/* Shelf controls and the selected book */}
          {selectedBook && view === "shelf" ? (
            <div className="book-room-now-row">
              <div
                className="book-glass book-room-controls"
                role="group"
                aria-label="Move through the books"
              >
                <button
                  type="button"
                  aria-label="Previous book"
                  onClick={() => step(-1)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m14.5 6-6 6 6 6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="book-room-play"
                  aria-label={
                    playing ? "Pause the moving shelf" : "Play the moving shelf"
                  }
                  aria-pressed={!playing}
                  onClick={() => setPlaying(!playing)}
                >
                  {playing ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M9 6.5v11M15 6.5v11" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M8.5 6.2v11.6L18 12 8.5 6.2Z" className="fill" />
                    </svg>
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Next book"
                  onClick={() => step(1)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m9.5 6 6 6-6 6" />
                  </svg>
                </button>
              </div>
              <div className="book-glass book-room-now" key={selectedBook.slug}>
                <span
                  className="book-room-now-cover"
                  aria-hidden="true"
                  style={
                    {
                      "--spine-color": colorsFor(selectedBook).background,
                      "--spine-ink": colorsFor(selectedBook).color,
                    } as CSSProperties
                  }
                >
                  {selectedBook.coverImage ? (
                    <BookCoverImage
                      src={selectedBook.coverImage.src}
                      alt=""
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : null}
                </span>
                <span className="book-room-now-copy">
                  <span className="book-room-now-label">
                    {isCurrent ? "Reading now" : selectedBook.category}
                  </span>
                  <span className="book-room-now-title">
                    {selectedBook.title}
                  </span>
                  <span className="book-room-now-author">
                    by {selectedBook.author}
                  </span>
                </span>
                {isCurrent && progress ? (
                  <ProgressRing percent={progress.percent} />
                ) : null}
                <Link
                  href={`/books/${selectedBook.slug}`}
                  className="book-room-now-link"
                >
                  Explore <ArrowIcon />
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        {/* The circle's progress */}
        {progress ? (
          <aside
            className="book-glass book-room-progress"
            aria-label="Circle progress"
          >
            <p className="book-room-label">Circle progress</p>
            <p className="book-room-progress-week font-display">
              Week {progress.week} <span>of {progress.total}</span>
            </p>
            <div
              className="book-room-bar"
              role="progressbar"
              aria-label="Current cycle progress"
              aria-valuemin={0}
              aria-valuemax={progress.total}
              aria-valuenow={progress.week}
            >
              <span style={{ width: `${progress.percent}%` }} />
            </div>
            {progress.thisWeek ? (
              <p className="book-room-progress-row">
                <strong>This week</strong>
                {progress.thisWeek}
              </p>
            ) : null}
            {circleStats && circleStats.circles > 0 ? (
              <dl className="book-room-stats">
                <div>
                  <dt>readers</dt>
                  <dd className="font-display">{circleStats.readers}</dd>
                </div>
                <div>
                  <dt>circles</dt>
                  <dd className="font-display">{circleStats.circles}</dd>
                </div>
              </dl>
            ) : null}
            <Link
              href={`/cycles/${cycleSlug}`}
              className={cn("book-room-progress-link")}
            >
              View the cycle <ArrowIcon />
            </Link>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
