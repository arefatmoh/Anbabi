"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { CircleBook } from "@/components/cycle/circle-book";
import { ArrowIcon } from "@/components/ui/button";
import { LineIcon } from "@/components/ui/line-icon";
import type { LineIconName } from "@/components/ui/line-icon";
import type { ReadingCircle } from "@/lib/content-types";
import { readerBenefits } from "@/lib/reader-perks";
import { readerAccountsEnabled } from "@/lib/reader/account-config";
import { useHasSession } from "@/lib/reader/sync";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "about", label: "The book" },
  { id: "rules", label: "Rules" },
  { id: "expect", label: "Expectations" },
] as const;

type TabId = (typeof tabs)[number]["id"];

function drawDelay(index: number): CSSProperties {
  return { "--draw-delay": `${index * 120}ms` } as CSSProperties;
}

/** One column of the key-facts strip: icon, value, small label. */
function FactColumn({
  icon,
  value,
  label,
  index,
  className,
  children,
}: {
  icon: LineIconName;
  value: string;
  label: string;
  index: number;
  className: string;
  children?: ReactNode;
}) {
  return (
    <div
      style={drawDelay(index)}
      className={cn("min-w-0 p-3 sm:p-3.5", className)}
    >
      <LineIcon name={icon} className="text-brand-orange-deep size-6" />
      <p className="font-display mt-1.5 truncate text-lg leading-tight font-semibold">
        {value}
      </p>
      {children}
      <p className="text-ink/60 mt-0.5 truncate text-xs">{label}</p>
    </div>
  );
}

/**
 * "Join" button for a circle. It opens the circle card: the real book cover
 * sitting on top of the card, the book's details, four key facts, the book /
 * rules / expectations in tabs, a log-in prompt, and the perks every reader
 * earns. While reader accounts are off, log in and sign up open My reading.
 */
export function CircleJoinButton({
  circle,
  className,
}: {
  circle: ReadingCircle;
  className?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const tabsId = useId();
  const [tab, setTab] = useState<TabId>("about");
  const signedIn = useHasSession();

  const running = circle.status === "running" && Boolean(circle.currentWeek);
  const progress = running
    ? Math.round(((circle.currentWeek ?? 0) / circle.totalWeeks) * 100)
    : 0;
  const [rhythmDay, rhythmPlace] = circle.rhythmLabel.split(" · ");
  const startDate = circle.startLabel?.replace(/^Starts\s*/i, "");

  function open() {
    setTab("about");
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Join the ${circle.name}`}
        onClick={open}
        className={cn(
          "border-ink hover:bg-ink focus-visible:outline-brand-orange inline-flex min-h-9 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2",
          className,
        )}
      >
        Join
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="circle-dialog"
        onClick={(event) => {
          // Clicking the backdrop or the clear space above the card closes it.
          if (
            event.target === dialogRef.current ||
            event.target === bodyRef.current
          ) {
            close();
          }
        }}
      >
        <div ref={bodyRef} className="circle-dialog-body">
          <div className="circle-dialog-card">
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="bg-paper/80 hover:bg-paper focus-visible:outline-brand-orange absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-full focus-visible:outline-2"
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

            {/* The real book sits on top of the card, with the book's details beside it */}
            <div className="bg-peach grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-t-[1.35rem] px-5 sm:gap-6 sm:px-7">
              <div className="-mt-12 pb-5">
                <CircleBook circle={circle} className="w-[5.75rem] sm:w-28" />
              </div>
              <div className="min-w-0 py-5 pr-8">
                <div className="flex flex-wrap items-center gap-1.5 text-[0.7rem] font-semibold">
                  <span className="bg-ink rounded-full px-2.5 py-1 text-white">
                    {circle.genre}
                  </span>
                  <span className="bg-paper inline-flex items-center gap-1.5 rounded-full px-2.5 py-1">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        running
                          ? "bg-success animate-pulse"
                          : "bg-brand-orange",
                      )}
                    />
                    {running
                      ? "Reading now"
                      : (circle.startLabel ?? "Starting soon")}
                  </span>
                </div>
                <h2
                  id={titleId}
                  className="font-display mt-2.5 text-2xl leading-[1.1] font-semibold sm:text-3xl"
                >
                  {circle.bookTitle}
                </h2>
                {circle.bookSubtitle ? (
                  <p className="text-ink/65 mt-1 text-sm leading-snug">
                    {circle.bookSubtitle}
                  </p>
                ) : null}
                <p className="mt-1.5 text-sm">by {circle.bookAuthor}</p>
                <p className="text-brand-orange-deep mt-2 text-xs font-bold tracking-[0.12em] uppercase">
                  {circle.name}
                </p>
              </div>
            </div>

            <div className="px-5 pt-5 pb-5 sm:px-7">
              <p className="font-display text-ink/85 text-lg leading-snug italic">
                “{circle.tagline}”
              </p>

              {/* Key facts in one strip of columns */}
              <div className="border-ink/10 mt-4 grid grid-cols-2 overflow-hidden rounded-2xl border sm:grid-cols-4">
                <FactColumn
                  index={0}
                  icon="people"
                  value={`${circle.members}`}
                  label={
                    circle.spotsLeft
                      ? `${circle.spotsLeft} spots left`
                      : "readers"
                  }
                  className="bg-peach/60"
                />
                <FactColumn
                  index={1}
                  icon="checkIn"
                  value={
                    running
                      ? `Week ${circle.currentWeek}`
                      : (startDate ?? "Soon")
                  }
                  label={
                    running
                      ? `of ${circle.totalWeeks} weeks`
                      : `starts · ${circle.totalWeeks} weeks`
                  }
                  className="bg-warm-yellow/25 border-ink/10 border-l"
                >
                  {running ? (
                    <div
                      className="bg-ink/10 mt-1.5 h-1.5 overflow-hidden rounded-full"
                      role="progressbar"
                      aria-label="Circle progress"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress}
                    >
                      <div
                        className="bg-brand-orange h-full rounded-full"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  ) : null}
                </FactColumn>
                <FactColumn
                  index={2}
                  icon="calendar"
                  value={rhythmDay ?? circle.rhythmLabel}
                  label={rhythmPlace ?? "weekly"}
                  className="bg-info/15 border-ink/10 border-t sm:border-t-0 sm:border-l"
                />
                <FactColumn
                  index={3}
                  icon="flag"
                  value={circle.leader}
                  label={circle.ledBy === "team" ? "team-led" : "reader-led"}
                  className="bg-ink/[0.04] border-ink/10 border-t border-l sm:border-t-0"
                />
              </div>

              {/* The book, rules and expectations, one at a time */}
              <div
                role="tablist"
                aria-label="Circle details"
                className="bg-ink/[0.05] mt-5 grid grid-cols-3 gap-1 rounded-full p-1"
              >
                {tabs.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`${tabsId}-${item.id}`}
                    aria-selected={tab === item.id}
                    aria-controls={`${tabsId}-panel`}
                    onClick={() => setTab(item.id)}
                    className={cn(
                      "focus-visible:outline-brand-orange min-h-9 rounded-full px-2 text-xs font-semibold transition-colors focus-visible:outline-2 sm:text-sm",
                      tab === item.id
                        ? "bg-ink text-white shadow-sm"
                        : "text-ink/65 hover:text-ink",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div
                key={tab}
                id={`${tabsId}-panel`}
                role="tabpanel"
                aria-labelledby={`${tabsId}-${tab}`}
                className="circle-tab-panel mt-4 min-h-[7.5rem]"
              >
                {tab === "about" ? (
                  <p className="text-ink/75 text-sm leading-6">
                    {circle.about}
                  </p>
                ) : null}

                {tab === "rules" ? (
                  <ol className="grid gap-2">
                    {circle.rules.map((rule, index) => (
                      <li
                        key={rule}
                        className="bg-cream border-ink/10 flex items-center gap-3 rounded-xl border px-3 py-2 text-sm"
                      >
                        <span className="bg-ink font-display inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white">
                          {index + 1}
                        </span>
                        {rule}
                      </li>
                    ))}
                  </ol>
                ) : null}

                {tab === "expect" ? (
                  <ul className="grid gap-2">
                    {circle.expectations.map((item, index) => (
                      <li
                        key={item}
                        style={drawDelay(index)}
                        className="bg-peach/40 flex items-center gap-3 rounded-xl px-3 py-2 text-sm"
                      >
                        <LineIcon
                          name="check"
                          float={false}
                          className="text-brand-orange-deep size-6 shrink-0"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <Link
                href={readerAccountsEnabled && !signedIn ? "/account/login" : "/app"}
                className="bg-ink hover:bg-charcoal focus-visible:outline-brand-orange mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl text-base font-semibold text-white shadow-[5px_5px_0_var(--color-brand-orange)] transition-[background-color,transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--color-brand-orange)] focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {signedIn ? "Open my reading" : "Log in to join"} <ArrowIcon />
              </Link>
              {signedIn ? null : (
                <p className="text-ink/60 mt-3 text-center text-sm">
                  New to Anbabi?{" "}
                  <Link
                    href={readerAccountsEnabled ? "/account/signup" : "/app"}
                    className="text-brand-orange-deep font-semibold underline underline-offset-4"
                  >
                    Create a free account
                  </Link>
                </p>
              )}
            </div>

            {/* Perks every reader earns, short and visual */}
            <div className="bg-peach rounded-b-[1.35rem] px-5 py-4 sm:px-7">
              <p className="text-sm font-semibold">
                Every reader earns{" "}
                <span className="font-note text-brand-orange-deep text-xl">
                  perks
                </span>
              </p>
              <ul className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {readerBenefits.map((benefit, index) => (
                  <li
                    key={benefit.title}
                    title={benefit.description}
                    style={drawDelay(index)}
                    className="bg-paper flex flex-col items-center gap-1.5 rounded-xl px-1.5 py-2.5 text-center transition hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgb(249_115_22/22%)]"
                  >
                    <span className="bg-brand-orange inline-flex size-9 items-center justify-center rounded-full text-white">
                      <LineIcon name={benefit.icon} className="size-5" />
                    </span>
                    <span className="text-ink/80 text-[0.68rem] leading-tight font-semibold">
                      {benefit.title}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
