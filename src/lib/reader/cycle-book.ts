"use client";

import { useEffect, useState } from "react";

import { readerAccountsEnabled } from "@/lib/reader/account-config";
import type { BookAccess } from "@/lib/reader/book-file";

/**
 * The cycle's book is downloaded once and kept on the device, so it opens
 * quickly, works offline and doesn't use the reader's data twice.
 */
const STORE = "reader-books";

const keyFor = (slug: string) => `/reader-books/${slug}`;

async function askAccess(slug: string): Promise<BookAccess> {
  const response = await fetch(`/api/reader/book?slug=${slug}`);
  if (!response.ok) throw new Error(`book ${response.status}`);
  return (await response.json()) as BookAccess;
}

async function savedCopy(slug: string) {
  try {
    return await (await caches.open(STORE)).match(keyFor(slug));
  } catch {
    return undefined;
  }
}

/** Removes saved books, for example when the reader logs out. */
export async function forgetBooks() {
  try {
    await caches.delete(STORE);
  } catch {
    // No device storage, so nothing was saved.
  }
}

export type OpenedBook = { data: Blob; firstPage: number };

export async function loadCycleBook(
  slug: string,
  onProgress: (share: number) => void,
): Promise<OpenedBook | "login" | "none"> {
  const saved = await savedCopy(slug);
  const open = async (copy: Response) => ({
    data: await copy.blob(),
    firstPage: Number(copy.headers.get("x-first-page")) || 1,
  });

  let access: BookAccess;
  try {
    access = await askAccess(slug);
  } catch (error) {
    // Offline or the service is down: the saved copy still opens.
    if (saved) return open(saved);
    throw error;
  }
  if (access.status !== "ready") {
    await forgetBooks();
    return access.status;
  }
  const { url, version, size, firstPage } = access;
  if (saved?.headers.get("x-version") === version)
    return { ...(await open(saved)), firstPage };

  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error("download");
  const parts: BlobPart[] = [];
  let received = 0;
  const stream = response.body.getReader();
  for (;;) {
    const { done, value } = await stream.read();
    if (done) break;
    parts.push(value);
    received += value.length;
    onProgress(Math.min(1, received / size));
  }
  const data = new Blob(parts, { type: "application/pdf" });
  try {
    await (
      await caches.open(STORE)
    ).put(
      keyFor(slug),
      new Response(data, {
        headers: { "x-version": version, "x-first-page": String(firstPage) },
      }),
    );
  } catch {
    // Storage is full or blocked: read it from memory this time.
  }
  return { data, firstPage };
}

/** Whether the cycle's book can be opened in the app; null until that is known. */
export function useCanReadBook(slug: string) {
  const [canRead, setCanRead] = useState<boolean | null>(
    readerAccountsEnabled ? null : false,
  );

  useEffect(() => {
    if (!readerAccountsEnabled) return;
    let left = false;
    askAccess(slug)
      .then((access) => access.status !== "none")
      .catch(async () => Boolean(await savedCopy(slug)))
      .then((value) => {
        if (!left) setCanRead(value);
      });
    return () => {
      left = true;
    };
  }, [slug]);

  return canRead;
}
