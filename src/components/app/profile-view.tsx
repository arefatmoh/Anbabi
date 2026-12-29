"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import type { ReactNode } from "react";

import { AccountSection } from "@/components/account/account-section";
import { AppIcon } from "@/components/app/app-icons";
import type { AppIconName } from "@/components/app/app-icons";
import {
  AppBookCover,
  PanelTitle,
  ProgressBar,
  StatTile,
} from "@/components/app/app-ui";
import { BadgeArt } from "@/components/app/badge-art";
import { ReadBookLink } from "@/components/app/read-book-link";
import {
  Avatar,
  ReaderAvatar,
  drawnAvatars,
} from "@/components/app/reader-avatar";
import { InstallAppButton } from "@/components/pwa/install-app-button";
import type { ReadingCycle } from "@/lib/content-types";
import { readerAccountsEnabled } from "@/lib/reader/account-config";
import {
  achievements,
  bestStreak,
  currentPage,
  readingDays,
  totalPages,
  totalPoints,
} from "@/lib/reader/counting";
import { makeAvatar } from "@/lib/reader/photo";
import { readerActions, useReaderState } from "@/lib/reader/store";
import type { ReaderTheme, TextSize } from "@/lib/reader/store";
import { useHasSession } from "@/lib/reader/sync";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const sizes: readonly { id: TextSize; label: string }[] = [
  { id: "sm", label: "Small" },
  { id: "md", label: "Medium" },
  { id: "lg", label: "Large" },
  { id: "xl", label: "Extra large" },
];

const themes: readonly { id: ReaderTheme; label: string; swatch: string }[] = [
  { id: "paper", label: "Paper", swatch: "bg-[#fffdf9]" },
  { id: "sepia", label: "Sepia", swatch: "bg-[#f6ecd9]" },
  { id: "night", label: "Night", swatch: "bg-[#161412]" },
];

function ChoiceGroup<T extends string>({
  legend,
  options,
  value,
  onChange,
  render,
}: {
  legend: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  render?: (option: { id: T; label: string }) => ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.id}
            className={cn(
              "has-[:focus-visible]:outline-brand-orange inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition has-[:focus-visible]:outline-3",
              value === option.id
                ? "border-ink bg-ink text-cream"
                : "border-ink/15 hover:border-ink/40 bg-white",
            )}
          >
            <input
              type="radio"
              name={legend}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="sr-only"
            />
            {render ? render(option) : option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const outline =
  "border-ink/20 hover:border-ink inline-flex min-h-11 items-center gap-2 rounded-full border bg-white px-5 text-sm font-bold";

function showDate(day: string, options: Intl.DateTimeFormatOptions) {
  const [year, month, date] = day.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, date).toLocaleDateString(undefined, options);
}

function EditProfile({ onDone }: { onDone: () => void }) {
  const { profile } = useReaderState();
  const signedIn = useHasSession();
  const nameId = useId();
  const file = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");
  const photo = profile.avatar?.startsWith("data:") ? profile.avatar : null;

  async function choosePhoto(picked?: File) {
    if (!picked) return;
    setProblem("");
    try {
      readerActions.setAvatar(await makeAvatar(picked));
    } catch {
      setProblem("That picture couldn’t be opened. Try a JPG or PNG photo.");
    }
  }

  const choices = [
    ...(photo ? [{ id: photo, label: "My photo" }] : []),
    { id: "", label: "First letter of my name" },
    ...drawnAvatars,
  ];

  return (
    <div className="border-ink/10 mt-5 grid gap-5 border-t pt-5">
      <div className="grid gap-1.5">
        <label htmlFor={nameId} className="text-sm font-semibold">
          Your name
        </label>
        <input
          id={nameId}
          value={profile.name}
          onChange={(event) => readerActions.setName(event.target.value)}
          maxLength={40}
          autoComplete="given-name"
          placeholder="Your first name"
          className="border-ink/20 focus:border-brand-orange h-12 rounded-xl border bg-white px-4 outline-none"
        />
      </div>

      <fieldset>
        <legend className="text-sm font-semibold">Your picture</legend>
        <div className="mt-2 flex flex-wrap gap-2.5">
          {choices.map(({ id, label }) => (
            <label
              key={label}
              title={label}
              className="has-checked:border-brand-orange has-[:focus-visible]:outline-brand-orange cursor-pointer rounded-full border-3 border-transparent p-0.5 transition has-[:focus-visible]:outline-3"
            >
              <input
                type="radio"
                name="avatar"
                aria-label={label}
                checked={(profile.avatar ?? "") === id}
                onChange={() => readerActions.setAvatar(id)}
                className="sr-only"
              />
              <Avatar
                avatar={id}
                name={profile.name}
                className="size-12 text-2xl"
              />
            </label>
          ))}
        </div>
      </fieldset>

      <input
        ref={file}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label="Choose a photo"
        onChange={(event) => {
          void choosePhoto(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <p
        role="alert"
        className="text-danger text-sm font-semibold empty:hidden"
      >
        {problem}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => file.current?.click()}
          className={outline}
        >
          <AppIcon name="upload" className="size-4" />
          {photo ? "Change photo" : "Add a photo"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="bg-ink text-cream hover:bg-charcoal inline-flex min-h-11 items-center rounded-full px-6 text-sm font-bold"
        >
          Done
        </button>
      </div>
      <p className="text-ink/60 text-xs leading-5">
        Other readers see your name and drawing only if you join Top readers in
        Activities. They never see your photo. Both are saved{" "}
        {signedIn ? "to your account" : "on this device only"}.
      </p>
    </div>
  );
}

function SettingsRow({
  icon,
  title,
  children,
}: {
  icon: AppIconName;
  title: string;
  children: ReactNode;
}) {
  return (
    <details className="group">
      <summary className="focus-visible:outline-brand-orange flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-xl font-semibold focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
        <AppIcon name={icon} className="text-brand-orange-deep size-5" />
        <span className="flex-1">{title}</span>
        <AppIcon
          name="back"
          className="text-ink/45 size-4 -rotate-90 transition group-open:rotate-90"
        />
      </summary>
      <div className="grid gap-4 pt-1 pb-5">{children}</div>
    </details>
  );
}

export function ProfileView({ cycle }: { cycle: ReadingCycle }) {
  const state = useReaderState();
  const signedIn = useHasSession();
  const [editing, setEditing] = useState(false);

  const { slug } = cycle.book;
  const book = state.books[slug];
  const pages = cycle.pageCount ?? 0;
  const page = Math.min(pages, currentPage(book));
  const pledge = state.pledges[slug];
  const place = state.places[slug];
  const bookmarks = Object.values(place?.marks ?? {}).filter(
    (mark) => !mark.removed,
  ).length;
  const highlights = Object.values(place?.highlights ?? {}).filter(
    Boolean,
  ).length;
  const kept = [
    bookmarks
      ? `${bookmarks} ${bookmarks === 1 ? "bookmark" : "bookmarks"}`
      : "",
    highlights
      ? `${highlights} ${highlights === 1 ? "highlight" : "highlights"}`
      : "",
  ].filter(Boolean);

  const days = [...readingDays(state)].sort();
  const badges = achievements(state, {
    slug,
    pages: cycle.pageCount,
    stepIds: cycle.schedule.map((step) => step.id),
  });
  const earned = badges.filter((badge) => badge.earned).length;

  function exportData() {
    const blob = new Blob([readerActions.exportJson()], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "anbabi-reading-data.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function resetData() {
    const where = signedIn
      ? "in your account and on this device"
      : "on this device";
    if (
      window.confirm(
        `Clear your progress, points, name, picture and settings ${where}? Uploaded books are kept. This cannot be undone.`,
      )
    )
      readerActions.reset();
  }

  return (
    <div className="app-page-enter mx-auto grid max-w-3xl gap-5">
      <header className="app-card p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <ReaderAvatar className="size-18 text-4xl sm:size-22" />
          <div className="min-w-0 flex-1">
            <h1 className="font-display truncate text-3xl leading-tight">
              {state.profile.name.trim() || "Reader"}
            </h1>
            <p className="text-ink/65 text-sm">
              {days.length
                ? `Reading here since ${showDate(days[0], { month: "long", year: "numeric" })}`
                : "Your reading starts here"}
            </p>
          </div>
          {editing ? null : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              aria-label="Edit name and picture"
              className={cn(outline, "shrink-0 px-4")}
            >
              Edit
            </button>
          )}
        </div>
        {editing ? <EditProfile onDone={() => setEditing(false)} /> : null}
      </header>

      {readerAccountsEnabled && !signedIn ? <AccountSection /> : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile
          icon="book"
          value={totalPages(state)}
          label="Pages read"
          className="bg-white"
        />
        <StatTile
          icon="cycle"
          value={days.length}
          label="Days read"
          className="bg-white"
        />
        <StatTile
          icon="flame"
          value={bestStreak(state)}
          label="Best streak"
          className="bg-white"
        />
        <StatTile
          icon="star"
          value={totalPoints(state)}
          label="Points"
          className="bg-white"
        />
      </div>

      <section className="app-card p-5 sm:p-6">
        <PanelTitle title="Reading now" />
        <div className="mt-4 flex gap-4">
          <AppBookCover book={cycle.book} className="w-20 self-start" />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-xl leading-snug">
              {cycle.book.title}
            </h3>
            <p className="text-ink/65 text-sm">{cycle.book.author}</p>
            {pages > 0 ? (
              <>
                <p className="mt-2 text-sm font-semibold tabular-nums">
                  {book?.finishedAt ? "Finished" : `${page} of ${pages} pages`}
                </p>
                <ProgressBar value={page / pages} className="mt-1.5" />
              </>
            ) : null}
            {kept.length ? (
              <p className="text-ink/65 mt-2 text-sm">{kept.join(" · ")}</p>
            ) : null}
          </div>
        </div>
        {pledge ? (
          <p className="bg-paper text-ink/75 mt-4 flex items-start gap-2 rounded-xl px-3.5 py-3 text-sm leading-5">
            <AppIcon
              name="check"
              className="text-brand-orange-deep size-5 shrink-0"
            />
            You promised to read it seriously on{" "}
            {showDate(pledge.at, { day: "numeric", month: "long" })}.{" "}
            {pledge.copy === "soft" ? "Soft copy." : "Hard copy."}
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2">
          {pledge?.copy === "hard" ? null : <ReadBookLink slug={slug} />}
          <Link href="/app/cycle" className={outline}>
            {pledge?.copy === "hard" ? "Add my page" : "Open the cycle"}
          </Link>
        </div>
      </section>

      <section className="app-card p-5 sm:p-6">
        <PanelTitle
          title={`Badges · ${earned} of ${badges.length}`}
          action={{ label: "See all", href: "/app/activities" }}
        />
        <ul className="mt-4 grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-5">
          {badges.map((badge) => (
            <li
              key={badge.id}
              title={badge.description}
              className="grid justify-items-center gap-1.5 text-center"
            >
              <BadgeArt
                id={badge.id}
                earned={badge.earned}
                className="size-16"
              />
              <span
                className={cn(
                  "text-xs leading-4 font-semibold",
                  !badge.earned && "text-ink/60",
                )}
              >
                {badge.title}
                <span className="sr-only">
                  {badge.earned ? ", earned" : ", not earned yet"}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="app-card p-5 sm:px-6">
        <PanelTitle title="Settings" className="mb-2" />
        <div className="divide-ink/10 divide-y">
          <SettingsRow icon="text" title="Text size and colour">
            <ChoiceGroup
              legend="Text size"
              options={sizes}
              value={state.settings.textSize}
              onChange={(textSize) => readerActions.setSettings({ textSize })}
            />
            <ChoiceGroup
              legend="Page colour"
              options={themes}
              value={state.settings.readerTheme}
              onChange={(readerTheme) =>
                readerActions.setSettings({ readerTheme })
              }
              render={(option) => (
                <>
                  <span
                    className={cn(
                      "border-ink/20 size-4 rounded-full border",
                      themes.find((theme) => theme.id === option.id)?.swatch,
                    )}
                    aria-hidden="true"
                  />
                  {option.label}
                </>
              )}
            />
          </SettingsRow>
          <SettingsRow icon="install" title="App and community">
            <div className="flex flex-wrap gap-2">
              <InstallAppButton className="bg-ink text-cream hover:bg-charcoal inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold" />
              <a
                href={siteConfig.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className={outline}
              >
                Telegram community
              </a>
            </div>
            <p className="text-ink/60 text-xs leading-5">
              On iPhone or iPad, install from Safari: Share → Add to Home
              Screen.
            </p>
          </SettingsRow>
          <SettingsRow icon="list" title="My data">
            <p className="text-ink/70 text-sm leading-6">
              {readerAccountsEnabled
                ? "Books you upload stay on this device and are not sent to your account."
                : "Your progress is stored in this browser. Export it to keep a copy."}
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={exportData} className={outline}>
                Export my data
              </button>
              <button
                type="button"
                onClick={resetData}
                className="text-danger inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold hover:underline"
              >
                <AppIcon name="trash" className="size-4" />
                Clear progress
              </button>
            </div>
          </SettingsRow>
        </div>
      </section>

      {readerAccountsEnabled && signedIn ? <AccountSection /> : null}

      <Link
        href="/"
        className="text-brand-orange-deep text-center text-sm font-bold hover:underline md:hidden"
      >
        Back to the Anbabi website
      </Link>
    </div>
  );
}
