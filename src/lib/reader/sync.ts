"use client";

import { forgetBooks } from "@/lib/reader/cycle-book";
import { useSyncExternalStore } from "react";

import {
  SESSION_HINT_COOKIE,
  readerAccountsEnabled,
} from "@/lib/reader/account-config";
import { mergeReaderStates } from "@/lib/reader/merge";
import type { SyncedChoices } from "@/lib/reader/merge";
import {
  emptyState,
  normalizeState,
  onLocalChange,
  readState,
  replaceState,
} from "@/lib/reader/store";

/**
 * Keeps this device and the reader's account in step. The device copy is always
 * written first, so reading works offline; the account copy follows.
 */

type SyncMeta = {
  userId: string;
  revision: number;
  dirty: boolean;
  base: SyncedChoices;
};
type Account = { name: string; email: string };
export type SyncStatus = "idle" | "saving" | "saved" | "waiting" | "expired";
type Snapshot = { status: SyncStatus; account: Account | null };

const META_KEY = "anbabi:reader:sync";
const SAVE_DELAY = 4000;
/** Browsers refuse larger requests while a page is closing. */
const KEEPALIVE_LIMIT = 60_000;

const signedOut: Snapshot = { status: "idle", account: null };
let snapshot = signedOut;
const listeners = new Set<() => void>();
let timer: number | undefined;
let running: Promise<boolean> | null = null;

function publish(next: Partial<Snapshot>) {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((listener) => listener());
}

function readMeta(): SyncMeta | null {
  try {
    return JSON.parse(
      window.localStorage.getItem(META_KEY) ?? "null",
    ) as SyncMeta | null;
  } catch {
    return null;
  }
}

function writeMeta(meta: SyncMeta | null) {
  try {
    if (meta) window.localStorage.setItem(META_KEY, JSON.stringify(meta));
    else window.localStorage.removeItem(META_KEY);
  } catch {
    // Storage is blocked: progress lasts for this visit only.
  }
}

export function hasSession() {
  return (
    readerAccountsEnabled &&
    document.cookie.split("; ").includes(`${SESSION_HINT_COOKIE}=1`)
  );
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useHasSession() {
  return useSyncExternalStore(subscribe, hasSession, () => false);
}

export function useSyncState() {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => signedOut,
  );
}

async function pull(): Promise<boolean> {
  const response = await fetch("/api/reader/state", { cache: "no-store" });
  if (response.status === 401) {
    publish({ status: "expired", account: null });
    return false;
  }
  if (!response.ok) throw new Error("unavailable");
  const remote = (await response.json()) as Account & {
    userId: string;
    revision: number;
    state: unknown;
  };
  // Read after waiting, so changes made during the request are included.
  const meta = readMeta();
  const saved = remote.state ? normalizeState(remote.state) : null;
  const local = readState();
  let next = saved ?? emptyState;
  let dirty = !saved;

  if (!meta) {
    // Reading done before logging in joins the account.
    next = saved ? mergeReaderStates(saved, local) : local;
    dirty = true;
  } else if (meta.userId === remote.userId && meta.dirty) {
    next =
      saved && meta.revision !== remote.revision
        ? mergeReaderStates(saved, local, meta.base)
        : local;
    dirty = true;
  }
  // Otherwise this device has nothing new, or holds another reader's copy.
  if (!saved && meta?.userId !== remote.userId && remote.name)
    next = { ...next, profile: { ...next.profile, name: remote.name } };

  const { profile, settings } = saved ?? next;
  writeMeta({
    userId: remote.userId,
    revision: remote.revision,
    dirty,
    base: { profile, settings },
  });
  replaceState(next);
  publish({ account: { name: remote.name, email: remote.email } });
  return true;
}

/** Returns false when the account copy moved on and must be pulled first. */
async function push(closing: boolean): Promise<boolean> {
  const meta = readMeta();
  if (!meta?.dirty) return true;
  const state = readState();
  const sent = JSON.stringify(state);
  const body = `{"userId":${JSON.stringify(meta.userId)},"revision":${meta.revision},"state":${sent}}`;
  const response = await fetch("/api/reader/state", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: closing && body.length < KEEPALIVE_LIMIT,
  });
  if (response.status === 409) return false;
  if (response.status === 401) {
    publish({ status: "expired", account: null });
    return true;
  }
  if (!response.ok) throw new Error("unavailable");
  const { revision } = (await response.json()) as { revision: number };
  writeMeta({
    userId: meta.userId,
    revision,
    dirty: JSON.stringify(readState()) !== sent,
    base: { profile: state.profile, settings: state.settings },
  });
  return true;
}

async function run(refresh: boolean, closing: boolean): Promise<boolean> {
  publish({ status: "saving" });
  try {
    if (refresh && !(await pull())) return false;
    for (let attempt = 0; attempt < 3; attempt++) {
      if (await push(closing)) break;
      if (!(await pull())) return false;
    }
  } catch {
    publish({ status: "waiting" });
    return false;
  }
  if (!hasSession()) {
    publish({ status: "expired", account: null });
    return false;
  }
  const clean = !readMeta()?.dirty;
  publish({ status: clean ? "saved" : "waiting" });
  if (!clean) schedule();
  return clean;
}

export async function syncNow({
  refresh = true,
  closing = false,
} = {}): Promise<boolean> {
  if (!hasSession()) {
    if (readerAccountsEnabled && readMeta())
      publish({ status: "expired", account: null });
    return false;
  }
  window.clearTimeout(timer);
  timer = undefined;
  while (running) await running;
  running = run(refresh, closing).finally(() => {
    running = null;
  });
  return running;
}

function schedule() {
  timer ??= window.setTimeout(() => {
    timer = undefined;
    void syncNow({ refresh: false });
  }, SAVE_DELAY);
}

/** Starts syncing for the reading space; returns the clean-up. */
export function startSync() {
  if (!readerAccountsEnabled) return () => {};
  const stopListening = onLocalChange(() => {
    const meta = readMeta();
    if (meta && !meta.dirty) writeMeta({ ...meta, dirty: true });
    if (hasSession()) schedule();
  });
  const onOnline = () => void syncNow();
  const onVisibility = () => {
    if (document.visibilityState === "visible") void syncNow();
    else if (readMeta()?.dirty) void syncNow({ refresh: false, closing: true });
  };
  window.addEventListener("online", onOnline);
  document.addEventListener("visibilitychange", onVisibility);
  void syncNow();
  return () => {
    stopListening();
    window.clearTimeout(timer);
    timer = undefined;
    window.removeEventListener("online", onOnline);
    document.removeEventListener("visibilitychange", onVisibility);
    // Leaving the reading space for another page of the site: save right away.
    if (readMeta()?.dirty) void syncNow({ refresh: false });
  };
}

/** Removes the reader's copy from this device after logging out or deleting. */
export function forgetReader() {
  window.clearTimeout(timer);
  timer = undefined;
  writeMeta(null);
  replaceState(emptyState);
  void forgetBooks();
  publish(signedOut);
}
