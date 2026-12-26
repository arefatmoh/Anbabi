"use client";

import { useSyncExternalStore } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    /** Set by INSTALL_CAPTURE_SCRIPT if the browser offers before the page is ready. */
    anbabiInstall?: Event | null;
    TelegramWebview?: unknown;
    TelegramWebviewProxy?: unknown;
  }
}

/**
 * How this visitor can get the app: a one-tap prompt, steps to follow, or by
 * moving from an app's built-in browser to a real one.
 */
export type InstallWay =
  "prompt" | "iphone" | "android" | "open-safari" | "open-chrome";

type InstallState = {
  /** Null when installing isn't possible or it is already the app. */
  way: InstallWay | null;
  /** The install card is wanted: "offered" by the site, or "asked" for by the reader. */
  card: "offered" | "asked" | null;
  installed: boolean;
};

const SNOOZE_KEY = "anbabi:install";
const DAY = 86_400_000;

const nothing: InstallState = { way: null, card: null, installed: false };
let state = nothing;
let started = false;
const listeners = new Set<() => void>();

function set(change: Partial<InstallState>) {
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
}

export function isInstalledApp() {
  return (
    window.matchMedia(
      "(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)",
    ).matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function detectWay(
  agent: string,
  touchPoints: number,
  inTelegram: boolean,
): InstallWay | null {
  // iPads present themselves as a Mac with a touch screen.
  const apple =
    /iPhone|iPad|iPod/.test(agent) ||
    (/Macintosh/.test(agent) && touchPoints > 1);
  const social =
    inTelegram ||
    /Telegram|FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|Snapchat|Twitter/i.test(
      agent,
    );
  if (apple)
    return social || !/Safari\//.test(agent) ? "open-safari" : "iphone";
  if (/Android/.test(agent)) {
    if (social || /; wv\)/.test(agent)) return "open-chrome";
    if (/Firefox\//.test(agent)) return "android";
  }
  // Chrome, Edge and Samsung say so themselves when the app can be installed.
  return null;
}

function start() {
  if (started) return;
  started = true;
  if (isInstalledApp()) return;
  const offer = () => {
    if (window.anbabiInstall) set({ way: "prompt" });
  };
  window.addEventListener("anbabi:install", offer);
  window.addEventListener("appinstalled", () => {
    window.anbabiInstall = null;
    set({ way: null, installed: true, card: "asked" });
  });
  state = {
    ...state,
    way: window.anbabiInstall
      ? "prompt"
      : detectWay(
          navigator.userAgent,
          navigator.maxTouchPoints,
          Boolean(window.TelegramWebview ?? window.TelegramWebviewProxy),
        ),
  };
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useInstall(): InstallState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => nothing,
  );
}

function readSnooze(): { until: number; times: number } {
  try {
    const saved = JSON.parse(
      window.localStorage.getItem(SNOOZE_KEY) ?? "null",
    ) as { until?: number; times?: number } | null;
    return { until: saved?.until ?? 0, times: saved?.times ?? 0 };
  } catch {
    return { until: 0, times: 0 };
  }
}

function snooze(days: number) {
  try {
    window.localStorage.setItem(
      SNOOZE_KEY,
      JSON.stringify({
        until: Date.now() + days * DAY,
        times: readSnooze().times + 1,
      }),
    );
  } catch {
    // Private mode: the card may show again on the next visit.
  }
}

export const installActions = {
  /** The site suggests the app, unless the reader recently said no. */
  offer() {
    if (!state.card && readSnooze().until <= Date.now())
      set({ card: "offered" });
  },
  /** Opens the browser's own install window, or our card with the steps. */
  async start() {
    const event = window.anbabiInstall as InstallPromptEvent | null | undefined;
    if (state.way !== "prompt" || !event) {
      set({ card: "asked" });
      return;
    }
    // The browser allows each offer to be used once.
    window.anbabiInstall = null;
    const outcome = await event
      .prompt()
      .then(() => event.userChoice)
      .then(
        (choice) => choice.outcome,
        () => "dismissed" as const,
      );
    if (outcome === "accepted") {
      set({ way: null, installed: true, card: "asked" });
    } else {
      snooze(7);
      set({ way: null, card: null });
    }
  },
  /** Asks again after a week, then only once a month. */
  later() {
    snooze(readSnooze().times === 0 ? 7 : 30);
    set({ card: null, installed: false });
  },
  done() {
    snooze(365);
    set({ card: null, installed: false });
  },
};
