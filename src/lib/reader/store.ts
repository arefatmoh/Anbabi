"use client";

import { useSyncExternalStore } from "react";

/**
 * Reader data saved on this device (localStorage). With an account, sync.ts
 * keeps the account copy in step.
 * Everything starts empty: points and achievements are only ever derived from
 * what the reader actually does here.
 */

export type TextSize = "sm" | "md" | "lg" | "xl";
export type ReaderTheme = "paper" | "sepia" | "night";

export type ActivityType =
  | "check-in"
  | "article-finished"
  | "upload-added"
  | "upload-finished";

export type ActivityEntry = {
  id: string;
  type: ActivityType;
  label: string;
  href?: string;
  at: string;
  points: number;
};

export type ReadingProgress = {
  title: string;
  progress: number;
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
  activity: ActivityEntry[];
};

export const POINTS: Record<ActivityType, number> = {
  "check-in": 10,
  "article-finished": 5,
  "upload-added": 2,
  "upload-finished": 15,
};

const STORAGE_KEY = "anbabi:reader:v1";
const MAX_ACTIVITY = 200;

export const emptyState: ReaderState = {
  version: 1,
  profile: { name: "" },
  settings: { textSize: "md", readerTheme: "paper" },
  checkIns: {},
  articles: {},
  uploads: {},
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

function makeEntry(
  type: ActivityType,
  label: string,
  href?: string,
): ActivityEntry {
  return {
    id: `${type}:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`,
    type,
    label,
    href,
    at: new Date().toISOString(),
    points: POINTS[type],
  };
}

function withActivity(state: ReaderState, entry: ActivityEntry): ReaderState {
  return { ...state, activity: [entry, ...state.activity].slice(0, MAX_ACTIVITY) };
}

export const readerActions = {
  setName(name: string) {
    update((state) => ({ ...state, profile: { ...state.profile, name: name.slice(0, 40) } }));
  },
  setSettings(settings: Partial<ReaderState["settings"]>) {
    update((state) => ({ ...state, settings: { ...state.settings, ...settings } }));
  },
  toggleCheckIn(stepId: string, label: string, href?: string) {
    update((state) => {
      const checkIns = { ...state.checkIns };
      if (checkIns[stepId]) {
        delete checkIns[stepId];
        return { ...state, checkIns };
      }
      checkIns[stepId] = new Date().toISOString();
      return withActivity({ ...state, checkIns }, makeEntry("check-in", label, href));
    });
  },
  saveProgress(
    kind: "articles" | "uploads",
    id: string,
    title: string,
    progress: number,
    href?: string,
  ) {
    update((state) => {
      const previous = state[kind][id];
      const clamped = Math.max(previous?.progress ?? 0, Math.min(1, Math.max(0, progress)));
      const justFinished = clamped >= 0.97 && !previous?.finishedAt;
      const now = new Date().toISOString();
      const next: ReaderState = {
        ...state,
        [kind]: {
          ...state[kind],
          [id]: {
            title,
            progress: justFinished ? 1 : clamped,
            updatedAt: now,
            finishedAt: previous?.finishedAt ?? (justFinished ? now : undefined),
          },
        },
      };
      if (!justFinished) return next;
      return withActivity(
        next,
        makeEntry(kind === "articles" ? "article-finished" : "upload-finished", title, href),
      );
    });
  },
  recordUploadAdded(title: string) {
    update((state) => withActivity(state, makeEntry("upload-added", title)));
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

/* ---------- Derived values ---------- */

export function totalPoints(state: ReaderState) {
  return state.activity.reduce((sum, entry) => sum + entry.points, 0);
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/** Consecutive days with at least one reading action, ending today or yesterday. */
export function readingStreak(state: ReaderState) {
  const days = new Set(state.activity.map((entry) => dayKey(new Date(entry.at))));
  const cursor = new Date();
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export type Achievement = {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  progress: number;
};

export function achievements(state: ReaderState, cycleSteps: number): Achievement[] {
  const checkIns = Object.keys(state.checkIns).length;
  const finishedArticles = Object.values(state.articles).filter((a) => a.finishedAt).length;
  const finishedUploads = Object.values(state.uploads).filter((u) => u.finishedAt).length;
  const streak = readingStreak(state);
  const ratio = (value: number, goal: number) => Math.min(1, value / goal);

  return [
    {
      id: "first-check-in",
      title: "First step",
      description: "Check in to one week of the reading cycle.",
      earned: checkIns >= 1,
      progress: ratio(checkIns, 1),
    },
    {
      id: "halfway",
      title: "Halfway there",
      description: "Check in to half of the current cycle.",
      earned: cycleSteps > 0 && checkIns >= Math.ceil(cycleSteps / 2),
      progress: cycleSteps > 0 ? ratio(checkIns, Math.ceil(cycleSteps / 2)) : 0,
    },
    {
      id: "cycle-complete",
      title: "Cycle complete",
      description: "Check in to every week of the current cycle.",
      earned: cycleSteps > 0 && checkIns >= cycleSteps,
      progress: cycleSteps > 0 ? ratio(checkIns, cycleSteps) : 0,
    },
    {
      id: "first-voice",
      title: "Listener",
      description: "Finish reading one article from the blog.",
      earned: finishedArticles >= 1,
      progress: ratio(finishedArticles, 1),
    },
    {
      id: "three-voices",
      title: "Circle regular",
      description: "Finish three blog articles.",
      earned: finishedArticles >= 3,
      progress: ratio(finishedArticles, 3),
    },
    {
      id: "streak-3",
      title: "Three-day rhythm",
      description: "Read on three days in a row.",
      earned: streak >= 3,
      progress: ratio(streak, 3),
    },
    {
      id: "own-shelf",
      title: "My own shelf",
      description: "Finish a book you uploaded to your library.",
      earned: finishedUploads >= 1,
      progress: ratio(finishedUploads, 1),
    },
  ];
}

export function formatRelative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
