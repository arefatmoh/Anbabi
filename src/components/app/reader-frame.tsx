"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { AppIcon } from "@/components/app/app-icons";
import { readState, readerActions, useReaderState } from "@/lib/reader/store";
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

function ReaderSettings({ onClose }: { onClose: () => void }) {
  const { settings } = useReaderState();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current
      ?.querySelector<HTMLButtonElement>("button[aria-pressed='true']")
      ?.focus();
    function close(event: MouseEvent | KeyboardEvent) {
      if (event instanceof KeyboardEvent) {
        if (event.key === "Escape") onClose();
        return;
      }
      const target = event.target as Element;
      if (
        !panelRef.current?.contains(target) &&
        !target.closest("[data-reader-settings-toggle]")
      )
        onClose();
    }
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [onClose]);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Reading settings"
      className="absolute top-full right-3 z-50 mt-2 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-[var(--reader-line)] bg-[var(--reader-bg)] p-4 shadow-[0_18px_40px_rgb(0_0_0/18%)]"
    >
      <p className="text-xs font-bold tracking-[0.12em] text-[var(--reader-muted)] uppercase">
        Text size
      </p>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {sizes.map((size, index) => (
          <button
            key={size.id}
            type="button"
            aria-pressed={settings.textSize === size.id}
            aria-label={size.label}
            onClick={() => readerActions.setSettings({ textSize: size.id })}
            className={cn(
              "font-display flex h-11 items-center justify-center rounded-xl border border-[var(--reader-line)] transition",
              settings.textSize === size.id &&
                "border-brand-orange bg-brand-orange text-white",
            )}
            style={{ fontSize: `${0.9 + index * 0.18}rem` }}
          >
            A
          </button>
        ))}
      </div>

      <p className="mt-4 text-xs font-bold tracking-[0.12em] text-[var(--reader-muted)] uppercase">
        Page colour
      </p>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {themes.map((theme) => (
          <button
            key={theme.id}
            type="button"
            aria-pressed={settings.readerTheme === theme.id}
            onClick={() => readerActions.setSettings({ readerTheme: theme.id })}
            className={cn(
              "flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--reader-line)] text-sm font-semibold transition",
              settings.readerTheme === theme.id &&
                "border-brand-orange ring-brand-orange ring-1",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-4 rounded-full border border-black/20",
                theme.swatch,
              )}
            />
            {theme.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Distraction-free reading frame shared by articles and uploaded books.
 * The top bar slides away while scrolling down and returns on scroll up,
 * so phones get the full screen for text.
 */
export function ReaderFrame({
  title,
  backHref,
  backLabel,
  progress,
  actions,
  children,
  fill = false,
}: {
  title: string;
  backHref: string;
  backLabel: string;
  progress: number;
  actions?: ReactNode;
  children: ReactNode;
  /** Let the content fill the remaining viewport (used for PDFs). */
  fill?: boolean;
}) {
  const { settings } = useReaderState();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);

  useEffect(() => {
    if (fill) return;
    let last = window.scrollY;
    function onScroll() {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setChromeHidden(y > last && y > 120);
      last = y;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [fill]);

  const hidden = chromeHidden && !settingsOpen;

  return (
    <div
      className={cn("reader", fill && "flex h-dvh flex-col")}
      data-theme={settings.readerTheme}
      data-size={settings.textSize}
    >
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-[var(--reader-line)] bg-[var(--reader-bg)]/95 backdrop-blur-md transition-transform duration-200 motion-reduce:transition-none",
          hidden && "-translate-y-full",
        )}
        onFocusCapture={() => setChromeHidden(false)}
      >
        <div className="relative mx-auto flex h-14 max-w-5xl items-center gap-2 px-2 sm:h-16 sm:px-4">
          <Link
            href={backHref}
            aria-label={backLabel}
            className="focus-visible:outline-brand-orange inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-[var(--reader-line)] focus-visible:outline-3"
          >
            <AppIcon name="back" className="size-6" />
          </Link>
          <p className="min-w-0 flex-1 truncate text-sm font-semibold sm:text-base">
            {title}
          </p>
          {actions}
          <button
            type="button"
            data-reader-settings-toggle
            aria-expanded={settingsOpen}
            aria-label="Reading settings"
            onClick={() => setSettingsOpen((open) => !open)}
            className="focus-visible:outline-brand-orange inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-[var(--reader-line)] focus-visible:outline-3"
          >
            <AppIcon name="text" className="size-6" />
          </button>
          {settingsOpen ? (
            <ReaderSettings onClose={() => setSettingsOpen(false)} />
          ) : null}
        </div>
        <div
          className="h-[3px] bg-[var(--reader-line)]"
          role="progressbar"
          aria-label="Reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <div
            className="bg-brand-orange h-full transition-[width] duration-200"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </header>

      {children}
    </div>
  );
}

/** Tracks how far down the page the reader is (0–1), throttled to animation frames. */
export function useScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    function measure() {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1);
    }
    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(measure);
    }
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return progress;
}

/** The timer pauses after this long without a scroll, tap or key press. */
const IDLE_MS = 120_000;
const TICK_MS = 1500;
/** Reading time is saved this often, so little is lost if the phone closes the app. */
const SAVE_SECONDS = 15;

/** The least time a real reading takes, at a very fast 500 words a minute. */
export function minReadingSeconds(texts: readonly string[]) {
  const words = texts.reduce(
    (sum, text) => sum + text.split(/\s+/).filter(Boolean).length,
    0,
  );
  return Math.round((words / 500) * 60);
}

/**
 * Saves the place and the time really spent reading (at most every 1.5 s, and
 * on leaving), and restores the place once when the text first renders.
 */
export function useSavedReadingPosition({
  kind,
  id,
  title,
  progress,
  minSeconds,
  ready,
}: {
  kind: "articles" | "uploads";
  id: string;
  title: string;
  progress: number;
  minSeconds: number;
  ready: boolean;
}) {
  const state = useReaderState();
  const saved = state[kind][id];
  const restored = useRef(false);
  const latest = useRef(progress);
  const lastSaved = useRef(-1);

  useEffect(() => {
    latest.current = progress;
  }, [progress]);

  useEffect(() => {
    if (!ready || restored.current) return;
    restored.current = true;
    if (!saved || saved.finishedAt || saved.progress < 0.03) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: max * saved.progress, behavior: "instant" });
  }, [ready, saved]);

  useEffect(() => {
    if (!ready) return;
    let pending = 0;
    let lastTick = performance.now();
    let lastMove = lastTick;
    const moved = () => {
      lastMove = performance.now();
    };

    function save(leaving = false) {
      const now = performance.now();
      // A long gap means the device slept, so it does not count.
      if (document.visibilityState === "visible" && now - lastMove < IDLE_MS)
        pending += Math.min(now - lastTick, TICK_MS * 2) / 1000;
      lastTick = now;

      const value = Math.round(latest.current * 100) / 100;
      const seconds = Math.floor(pending);
      const record = readState()[kind][id];
      const canFinish =
        !record?.finishedAt &&
        Math.max(value, record?.progress ?? 0) >= 0.97 &&
        (record?.seconds ?? 0) + seconds >= minSeconds;
      const due = leaving ? seconds > 0 : seconds >= SAVE_SECONDS;
      if (
        !restored.current ||
        (value === lastSaved.current && !due && !canFinish)
      )
        return;
      lastSaved.current = value;
      pending -= seconds;
      readerActions.recordReading(kind, id, {
        title,
        progress: value,
        seconds,
        minSeconds,
      });
    }

    const onHide = () => {
      if (document.visibilityState === "hidden") {
        // Count up to this moment, then stop until the reader is back.
        pending += Math.min(performance.now() - lastTick, TICK_MS * 2) / 1000;
        lastTick = performance.now();
        save(true);
      } else {
        lastTick = performance.now();
        moved();
      }
    };
    const events = [
      "scroll",
      "pointerdown",
      "pointermove",
      "keydown",
      "touchmove",
    ];
    events.forEach((name) =>
      window.addEventListener(name, moved, { passive: true }),
    );
    document.addEventListener("visibilitychange", onHide);
    const timer = window.setInterval(() => save(), TICK_MS);
    return () => {
      window.clearInterval(timer);
      events.forEach((name) => window.removeEventListener(name, moved));
      document.removeEventListener("visibilitychange", onHide);
      save(true);
    };
  }, [ready, kind, id, title, minSeconds]);

  return saved;
}
