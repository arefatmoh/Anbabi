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
 * moving from an app's built-in browser to a real one. "menu" is for browsers
 * that aren't offering it now: only the install buttons use it, never the site.
 */
export type InstallWay =
  "prompt" | "iphone" | "android" | "open-safari" | "open-chrome" | "menu";

type InstallState = {
  /** Null when installing isn't possible or it is already the app. */
  way: InstallWay | null;
  /** The install card is wanted: "offered" by the site, or "asked" for by the reader. */
  card: "offered" | "asked" | null;
  installed: boolean;
};

const DONE_KEY = "anbabi:install:done";
const LATER_KEY = "anbabi:install:later";
const AGAIN_MS = 60_000;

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
    remember("localStorage", DONE_KEY, "1");
    set({ way: null, installed: true, card: "asked" });
  });
  state = {
    ...state,
    way: window.anbabiInstall
      ? "prompt"
      : (detectWay(
          navigator.userAgent,
          navigator.maxTouchPoints,
          Boolean(window.TelegramWebview ?? window.TelegramWebviewProxy),
        ) ?? (isDone() ? null : "menu")),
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

function isDone() {
  try {
    return Boolean(window.localStorage.getItem(DONE_KEY));
  } catch {
    return false;
  }
}

/** "I've added it" is kept for good; "Not now" only for a minute. */
function canOffer() {
  try {
    return (
      !isDone() &&
      Number(window.sessionStorage.getItem(LATER_KEY) ?? 0) <= Date.now()
    );
  } catch {
    return true;
  }
}

/** Never over a form being filled in or another window. */
function isBusy() {
  return Boolean(
    document.activeElement?.matches("input, textarea, select") ||
    document.querySelector("dialog[open], [aria-modal='true']"),
  );
}

function remember(
  storage: "localStorage" | "sessionStorage",
  key: string,
  value: string,
) {
  try {
    window[storage].setItem(key, value);
  } catch {
    // Private mode: the card may show again sooner.
  }
}

function askAgainSoon() {
  remember("sessionStorage", LATER_KEY, String(Date.now() + AGAIN_MS));
}

export const installActions = {
  /** The site suggests the app, unless the reader recently said no. */
  offer() {
    if (
      state.way &&
      state.way !== "menu" &&
      !state.card &&
      canOffer() &&
      !isBusy()
    )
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
      askAgainSoon();
      // Until the browser makes a new offer, Android readers can use its menu.
      const way = /Android/.test(navigator.userAgent) ? "android" : "menu";
      set({ way: window.anbabiInstall ? "prompt" : way, card: null });
    }
  },
  /** Asks again in a minute, and on every new visit. */
  later() {
    askAgainSoon();
    set({ card: null, installed: false });
  },
  done() {
    remember("localStorage", DONE_KEY, "1");
    set({ card: null, installed: false });
  },
};
