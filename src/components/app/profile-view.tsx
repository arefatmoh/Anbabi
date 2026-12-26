"use client";

import Link from "next/link";
import { useId } from "react";

import { AccountSection } from "@/components/account/account-section";
import { AppIcon } from "@/components/app/app-icons";
import { PanelTitle } from "@/components/app/app-ui";
import { InstallAppButton } from "@/components/pwa/install-app-button";
import { readerAccountsEnabled } from "@/lib/reader/account-config";
import { useHasSession } from "@/lib/reader/sync";
import { siteConfig } from "@/lib/site";
import { totalPoints } from "@/lib/reader/counting";
import { readerActions, useReaderState } from "@/lib/reader/store";
import type { ReaderTheme, TextSize } from "@/lib/reader/store";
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
  render?: (option: { id: T; label: string }) => React.ReactNode;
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
              value === option.id ? "border-ink bg-ink text-cream" : "border-ink/15 hover:border-ink/40 bg-white",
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

export function ProfileView() {
  const state = useReaderState();
  const signedIn = useHasSession();
  const nameId = useId();
  const initial = state.profile.name.trim().charAt(0).toUpperCase() || "R";

  function exportData() {
    const blob = new Blob([readerActions.exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "anbabi-reading-data.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function resetData() {
    const where = signedIn ? "in your account and on this device" : "on this device";
    if (window.confirm(`Clear your progress, points, and settings ${where}? Uploaded books are kept. This cannot be undone.`)) {
      readerActions.reset();
    }
  }

  return (
    <div className="app-page-enter mx-auto grid max-w-3xl gap-5">
      <header className="app-card flex items-center gap-4 p-5 sm:p-6">
        <span className="bg-brand-orange font-display inline-flex size-16 shrink-0 items-center justify-center rounded-full text-3xl text-white" aria-hidden="true">
          {initial}
        </span>
        <div className="min-w-0">
          <h1 className="font-display truncate text-3xl leading-tight">{state.profile.name.trim() || "Reader"}</h1>
          <p className="text-ink/60 text-sm">{totalPoints(state)} points · saved {signedIn ? "to your account" : "on this device"}</p>
        </div>
      </header>

      {readerAccountsEnabled ? <AccountSection /> : null}

      <section className="app-card grid gap-4 p-5 sm:p-6">
        <PanelTitle title="Your name" />
        <div className="grid gap-1.5">
          <label htmlFor={nameId} className="text-ink/70 text-sm">
            {signedIn ? "Shown in your greeting. Only you can see it here." : "Shown in your greeting. It never leaves this device."}
          </label>
          <input
            id={nameId}
            value={state.profile.name}
            onChange={(event) => readerActions.setName(event.target.value)}
            maxLength={40}
            autoComplete="given-name"
            placeholder="Your first name"
            className="border-ink/20 focus:border-brand-orange h-12 rounded-xl border bg-white px-4 outline-none"
          />
        </div>
      </section>

      <section className="app-card grid gap-5 p-5 sm:p-6">
        <PanelTitle title="Reading preferences" />
        <ChoiceGroup
          legend="Text size"
          options={sizes}
          value={state.settings.textSize}
          onChange={(textSize) => readerActions.setSettings({ textSize })}
        />
        <ChoiceGroup
          legend="Reader theme"
          options={themes}
          value={state.settings.readerTheme}
          onChange={(readerTheme) => readerActions.setSettings({ readerTheme })}
          render={(option) => (
            <>
              <span className={cn("border-ink/20 size-4 rounded-full border", themes.find((t) => t.id === option.id)?.swatch)} aria-hidden="true" />
              {option.label}
            </>
          )}
        />
      </section>

      <section className="app-card grid gap-3 p-5 sm:p-6">
        <PanelTitle title="App and data" />
        <p className="text-ink/70 text-sm leading-6">
          {readerAccountsEnabled
            ? "Books you upload stay on this device and are not sent to your account."
            : "Reader accounts are not open yet, so your progress is stored in this browser. Export it to keep a copy, and join the circle on Telegram to take part in discussions."}
        </p>
        <div className="flex flex-wrap gap-2">
          <InstallAppButton className="bg-ink text-cream hover:bg-charcoal inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold" />
          <button type="button" onClick={exportData} className="border-ink/20 hover:border-ink inline-flex min-h-11 items-center gap-2 rounded-full border bg-white px-5 text-sm font-bold">
            <AppIcon name="install" className="size-4" />
            Export my data
          </button>
          <a href={siteConfig.telegramUrl} target="_blank" rel="noreferrer" className="border-ink/20 hover:border-ink inline-flex min-h-11 items-center rounded-full border bg-white px-5 text-sm font-bold">
            Telegram community
          </a>
          <button type="button" onClick={resetData} className="text-danger inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold hover:underline">
            <AppIcon name="trash" className="size-4" />
            Clear progress
          </button>
        </div>
        <p className="text-ink/55 text-xs leading-5">
          On iPhone or iPad, install from Safari: Share → Add to Home Screen.
        </p>
      </section>

      <Link href="/" className="text-brand-orange-deep text-center text-sm font-bold hover:underline md:hidden">
        Back to the Anbabi website
      </Link>
    </div>
  );
}
