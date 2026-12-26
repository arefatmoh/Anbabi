"use client";

import { useSyncExternalStore } from "react";

import { currentPage, dayKey } from "@/lib/reader/counting";

/**
 * Reader data saved on this device (localStorage). With an account, sync.ts
 * keeps the account copy in step.
 * Only what the reader did is stored; counting.ts works out points, streaks and
 * badges from it.
 */

export type TextSize = "sm" | "md" | "lg" | "xl";
export type ReaderTheme = "paper" | "sepia" | "night";

/** Names for check-ins, kept so the history can say what was read. */
export type ActivityEntry = { id: string; label: string };

export type ReadingProgress = {
  title: string;
  progress: number;
  updatedAt: string;
  finishedAt?: string;
  /** Time really spent reading it. */
  seconds?: number;
};

/** A book read on paper or elsewhere: the page reached by the end of each day. */
export type BookLog = {
  title: string;
  pages: number;
  log: Record<string, number>;
  updatedAt: string;
  finishedAt?: string;
};

export type ReaderState = {
  version: 1;
  profile: { name: string };
  settings: { textSize: TextSize; readerTheme: ReaderTheme };
  checkIns: Record<string, string>;
  articles: Record<string, ReadingProgress>;
  uploads: Record<string, ReadingProgress>;
  books: Record<string, BookLog>;
  /** Seconds read per day, kept per device so two devices add up correctly. */
  days: Record<string, Record<string, number>>;
  activity: ActivityEntry[];
};

const STORAGE_KEY = "anbabi:reader:v1";
const DEVICE_KEY = "anbabi:reader:device";

export const emptyState: ReaderState = {
  version: 1,
  profile: { name: "" },
  settings: { textSize: "md", readerTheme: "paper" },
  checkIns: {},
  articles: {},
  uploads: {},
  books: {},
  days: {},
  activity: [],
};

let cached: ReaderState | null = null;
const listeners = new Set<() => void>();

export function normalizeState(value: unknown): ReaderState {
  const parsed = value as Partial<ReaderState> | null;
  return parsed?.version === 1
    ? {
        ...emptyState,
        ...parsed,
        profile: { ...emptyState.profile, ...parsed.profile },
        settings: { ...emptyState.settings, ...parsed.settings },
      }
    : emptyState;
}

function read(): ReaderState {
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    cached = normalizeState(raw ? JSON.parse(raw) : null);
  } catch {
    cached = emptyState;
  }
  return cached;
}

function write(next: ReaderState) {
  cached = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: keep the in-memory copy for this visit.
  }
  listeners.forEach((listener) => listener());
}

const changeListeners = new Set<() => void>();

/** Called after the reader changes something, not after a sync. */
export function onLocalChange(listener: () => void) {
  changeListeners.add(listener);
  return () => {
    changeListeners.delete(listener);
  };
}

export { read as readState, write as replaceState };

function update(change: (state: ReaderState) => ReaderState) {
  write(change(read()));
  changeListeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cached = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useReaderState(): ReaderState {
  return useSyncExternalStore(subscribe, read, () => emptyState);
}

let device: string | undefined;

function deviceId() {
  if (device) return device;
  try {
    device = window.localStorage.getItem(DEVICE_KEY) ?? undefined;
    if (!device) {
      device = Math.random().toString(36).slice(2, 10);
      window.localStorage.setItem(DEVICE_KEY, device);
    }
  } catch {
    device = "visit";
  }
  return device;
}

export const readerActions = {
  setName(name: string) {
    update((state) => ({
      ...state,
      profile: { ...state.profile, name: name.slice(0, 40) },
    }));
  },
  setSettings(settings: Partial<ReaderState["settings"]>) {
    update((state) => ({
      ...state,
      settings: { ...state.settings, ...settings },
    }));
  },
  toggleCheckIn(stepId: string, label: string) {
    update((state) => {
      const id = `check-in:${stepId}`;
      const checkIns = { ...state.checkIns };
      const activity = state.activity.filter((entry) => entry.id !== id);
      if (checkIns[stepId]) {
        delete checkIns[stepId];
        return { ...state, checkIns, activity };
      }
      checkIns[stepId] = new Date().toISOString();
      return { ...state, checkIns, activity: [{ id, label }, ...activity] };
    });
  },
  /** Saves the page reached today. A lower page corrects an earlier mistake. */
  logPage(slug: string, title: string, pages: number, page: number) {
    update((state) => {
      const previous = state.books[slug];
      const reached = Math.min(pages, Math.max(0, Math.round(page)));
      if (previous && reached === currentPage(previous)) return state;
      const now = new Date();
      const log = Object.fromEntries(
        Object.entries(previous?.log ?? {}).map(([day, value]) => [
          day,
          Math.min(value, reached),
        ]),
      );
      log[dayKey(now)] = reached;
      return {
        ...state,
        books: {
          ...state.books,
          [slug]: {
            title,
            pages,
            log,
            updatedAt: now.toISOString(),
            finishedAt:
              reached >= pages
                ? (previous?.finishedAt ?? now.toISOString())
                : undefined,
          },
        },
      };
    });
  },
  /**
   * Saves how far the reader is and the time they really spent. Reaching the
   * end only counts as finished after `minSeconds` of reading.
   */
  recordReading(
    kind: "articles" | "uploads",
    id: string,
    reading: {
      title: string;
      progress: number;
      seconds?: number;
      minSeconds?: number;
    },
  ) {
    const { title, progress, seconds = 0, minSeconds = 0 } = reading;
    update((state) => {
      const previous = state[kind][id];
      const clamped = Math.max(
        previous?.progress ?? 0,
        Math.min(1, Math.max(0, progress)),
      );
      const spent = (previous?.seconds ?? 0) + seconds;
      const now = new Date();
      const finished = clamped >= 0.97 && spent >= minSeconds;
      const day = dayKey(now);
      const today = state.days[day] ?? {};
      return {
        ...state,
        days:
          seconds > 0
            ? {
                ...state.days,
                [day]: {
                  ...today,
                  [deviceId()]: (today[deviceId()] ?? 0) + seconds,
                },
              }
            : state.days,
        [kind]: {
          ...state[kind],
          [id]: {
            title,
            progress: finished ? 1 : clamped,
            updatedAt: now.toISOString(),
            finishedAt:
              previous?.finishedAt ??
              (finished ? now.toISOString() : undefined),
            seconds: spent,
          },
        },
      };
    });
  },
  forgetUpload(id: string) {
    update((state) => {
      const uploads = { ...state.uploads };
      delete uploads[id];
      return { ...state, uploads };
    });
  },
  reset() {
    update(() => emptyState);
  },
  exportJson(): string {
    return JSON.stringify(read(), null, 2);
  },
};
