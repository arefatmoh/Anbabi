"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";

import {
  BookDrawing,
  FriendsDrawing,
  StarDrawing,
  TalkDrawing,
} from "@/components/app/welcome-drawings";
import { WELCOME_KEY } from "@/lib/pwa/welcome";
import { readerAccountsEnabled } from "@/lib/reader/account-config";
import { cn } from "@/lib/utils";

const slides = [
  {
    Drawing: BookDrawing,
    title: "Read good books, together",
    text: "Every page is a step toward growth.",
  },
  {
    Drawing: TalkDrawing,
    title: "Keep talking after the last page",
    text: "Share reflections, quotes and ideas.",
  },
  {
    Drawing: FriendsDrawing,
    title: "Meet other readers",
    text: "Ideas thrive and friendships grow.",
  },
  {
    Drawing: StarDrawing,
    title: "Every book opens a new door",
    text: "Find your next story and idea.",
  },
];
const last = slides.length - 1;

const solid =
  "bg-brand-orange-deep hover:bg-ink focus-visible:outline-brand-orange inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 text-[0.95rem] font-bold text-white transition focus-visible:outline-3 focus-visible:outline-offset-2";
const outline =
  "border-ink/25 hover:border-ink focus-visible:outline-brand-orange inline-flex min-h-12 w-full items-center justify-center rounded-full border px-5 text-[0.95rem] font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2";
const quiet =
  "focus-visible:outline-brand-orange inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-bold hover:underline focus-visible:outline-3";

function finish() {
  try {
    window.localStorage.setItem(WELCOME_KEY, "1");
  } catch {
    // Private mode: the screens may show again next time.
  }
  document.documentElement.removeAttribute("data-welcome");
}

/**
 * First screens of the installed app. Always in the page but hidden; the
 * script in the root layout decides whether they show (see lib/pwa/welcome).
 */
export function Welcome() {
  const [index, setIndex] = useState(0);
  /** Tapping a drawing plays it again. */
  const [replay, setReplay] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  // Leaving by any route, such as the back button, brings the site back.
  useEffect(
    () => () => document.documentElement.removeAttribute("data-welcome"),
    [],
  );

  function goTo(next: number) {
    const element = track.current;
    if (!element) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({
      left: next * element.clientWidth,
      behavior: still ? "auto" : "smooth",
    });
  }

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Anbabi"
      className="welcome bg-paper text-ink"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") goTo(Math.min(index + 1, last));
        if (event.key === "ArrowLeft") goTo(Math.max(index - 1, 0));
      }}
    >
      <div className="welcome-top flex min-h-14 items-center justify-end px-3">
        <button
          type="button"
          onClick={() => goTo(last)}
          className={cn(quiet, index === last && "invisible")}
        >
          Skip
        </button>
      </div>

      <div
        ref={track}
        className="welcome-track"
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          if (clientWidth) setIndex(Math.round(scrollLeft / clientWidth));
        }}
      >
        {slides.map(({ Drawing, title, text }, slide) => (
          <div
            key={title}
            data-active={slide === index || undefined}
            aria-hidden={slide !== index}
            className="welcome-slide"
          >
            <div
              key={slide === index ? replay : "idle"}
              onClick={() => setReplay((count) => count + 1)}
            >
              <Drawing />
            </div>
            <div className="welcome-words">
              <h2 className="font-display welcome-title text-balance">
                {title.split(" ").map((word, order) => (
                  <Fragment key={word}>
                    <span
                      className="welcome-word"
                      style={{ animationDelay: `${250 + order * 80}ms` }}
                    >
                      {word}
                    </span>{" "}
                  </Fragment>
                ))}
              </h2>
              <p className="text-ink/75 welcome-text mt-2 text-base leading-6 text-balance">
                {text}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mx-auto w-full max-w-[19rem] pb-3">
        <div className="welcome-dots mb-4 flex justify-center">
          {slides.map(({ title }, slide) => (
            <button
              key={title}
              type="button"
              aria-label={`Screen ${slide + 1} of ${slides.length}`}
              aria-current={slide === index ? "step" : undefined}
              onClick={() => goTo(slide)}
              className="focus-visible:outline-brand-orange inline-flex h-11 items-center px-1.5 focus-visible:outline-3"
            >
              <span
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  slide === index ? "bg-brand-orange w-7" : "bg-ink/20 w-2",
                )}
              />
            </button>
          ))}
        </div>
        {/* A fixed height keeps the words still between screens. */}
        <div className="flex min-h-[6.5rem] flex-col items-center gap-2.5">
          {index < last ? (
            <button
              type="button"
              className={solid}
              onClick={() => goTo(index + 1)}
            >
              Next
            </button>
          ) : readerAccountsEnabled ? (
            <>
              <div className="grid w-full grid-cols-2 gap-2.5">
                <Link
                  href="/account/login"
                  className={outline}
                  onClick={finish}
                >
                  Log in
                </Link>
                <Link href="/account/signup" className={solid} onClick={finish}>
                  Sign up
                </Link>
              </div>
              <button type="button" className={quiet} onClick={finish}>
                Look around first
              </button>
            </>
          ) : (
            <button type="button" className={solid} onClick={finish}>
              Start reading
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
