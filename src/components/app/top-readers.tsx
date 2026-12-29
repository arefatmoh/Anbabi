"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { EmptyNote, PanelTitle } from "@/components/app/app-ui";
import { Avatar } from "@/components/app/reader-avatar";
import { readerAccountsEnabled } from "@/lib/reader/account-config";
import { useReaderState } from "@/lib/reader/store";
import { syncNow, useHasSession, useSyncState } from "@/lib/reader/sync";
import type {
  ListedReader,
  TopReadersBook,
  TopReadersList,
} from "@/lib/reader/top-readers";
import { cn } from "@/lib/utils";

const link = "text-brand-orange-deep font-bold underline";
const TROUBLE = "That didn’t work. Check your internet and try again.";

async function load(slug: string): Promise<TopReadersList | null> {
  const response = await fetch(
    `/api/reader/top?book=${encodeURIComponent(slug)}`,
    { cache: "no-store" },
  );
  return response.ok ? ((await response.json()) as TopReadersList) : null;
}

function Row({ reader }: { reader: ListedReader }) {
  const first = reader.place === 1;
  return (
    <li
      className={cn(
        "flex min-h-14 items-center gap-3 rounded-2xl px-3 py-2",
        reader.you && "bg-[#fff3c4]",
      )}
    >
      <span
        className={cn(
          "inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full px-1.5 text-sm font-bold tabular-nums",
          first ? "bg-warm-yellow" : reader.place <= 3 && "bg-peach",
        )}
      >
        <span className="sr-only">Place </span>
        {reader.place}
      </span>
      <Avatar
        avatar={reader.avatar ?? ""}
        name={reader.name}
        className="size-10 text-lg"
      />
      <span className="min-w-0 flex-1 truncate font-semibold" dir="auto">
        {reader.name}
        {reader.you ? <span className="text-ink/65"> (you)</span> : null}
      </span>
      <span className="text-ink/65 shrink-0 text-xs">
        <span className="font-display text-ink text-xl tabular-nums">
          {reader.points}
        </span>{" "}
        {reader.points === 1 ? "point" : "points"}
      </span>
    </li>
  );
}

function List({ list }: { list: TopReadersList }) {
  const { readers, me, joined, total } = list;
  if (!readers.length)
    return (
      <div className="mt-4">
        <EmptyNote>
          {joined
            ? "Read your first page of this book to appear here."
            : "No one is on the list yet. You can be the first."}
        </EmptyNote>
      </div>
    );
  return (
    <>
      <ol className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-1">
        {readers.map((reader, index) => (
          <Row key={index} reader={reader} />
        ))}
      </ol>
      {me && !readers.some((reader) => reader.you) ? (
        <p className="border-ink/10 mt-3 border-t pt-3 text-sm font-semibold">
          You are number {me.place} of {total}, with {me.points} points.
        </p>
      ) : joined && !me ? (
        <p className="border-ink/10 text-ink/70 mt-3 border-t pt-3 text-sm">
          Read your first page of this book to appear here.
        </p>
      ) : null}
    </>
  );
}

/** Who has the most points for the current book, among readers who joined. */
export function TopReaders({ book }: { book: TopReadersBook }) {
  const signedIn = useHasSession();
  const { status } = useSyncState();
  const named = Boolean(useReaderState().profile.name.trim());
  const [list, setList] = useState<TopReadersList | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  // Points are worked out when progress is saved, so look again after a save.
  useEffect(() => {
    if (!signedIn || status === "saving") return;
    let current = true;
    load(book.slug)
      .then((next) => {
        if (current && next) setList(next);
      })
      .catch(() => {
        // Offline: keep what is already shown.
      });
    return () => {
      current = false;
    };
  }, [book.slug, signedIn, status]);

  async function change(joining: boolean) {
    setBusy(true);
    setProblem("");
    try {
      // The list uses the saved copy, so save the newest pages and name first.
      if (joining && !(await syncNow({ refresh: false }))) throw new Error();
      const response = await fetch("/api/reader/top", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ joining }),
      });
      if (response.status === 422) {
        setProblem("Add your name in Profile first.");
        return;
      }
      if (!response.ok) throw new Error();
      const next = await load(book.slug);
      if (!next) throw new Error();
      setList(next);
    } catch {
      setProblem(TROUBLE);
    } finally {
      setBusy(false);
    }
  }

  if (!readerAccountsEnabled || (signedIn && !list)) return null;

  return (
    <section className="app-card min-w-0 p-5 sm:p-6">
      <PanelTitle title="Top readers" />
      <p className="text-ink/70 mt-1 text-sm leading-6">
        Points from <span dir="auto">{book.title}</span>. The list starts again
        with each new book.
      </p>

      {!signedIn || !list ? (
        <p className="mt-3 text-sm leading-6">
          <Link href="/account/login" className={link}>
            Log in
          </Link>{" "}
          to see who is reading the most.
        </p>
      ) : (
        <>
          <List list={list} />
          <div className="border-ink/10 mt-4 border-t pt-4">
            {list.joined ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void change(false)}
                className="text-ink/70 hover:text-ink focus-visible:outline-brand-orange inline-flex min-h-11 items-center rounded text-sm font-semibold underline focus-visible:outline-2 disabled:opacity-50"
              >
                Take my name off the list
              </button>
            ) : (
              <>
                <p className="text-ink/70 text-sm leading-6">
                  Joining is your choice. Logged-in readers will see your name,
                  drawing and points. A photo is never shown, only the first
                  letter of your name.
                </p>
                {named ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void change(true)}
                    className="bg-brand-orange-deep hover:bg-ink focus-visible:outline-brand-orange mt-3 inline-flex min-h-11 items-center rounded-full px-6 text-sm font-bold text-white transition focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-50"
                  >
                    {busy ? "Joining…" : "Join the list"}
                  </button>
                ) : (
                  <p className="mt-2 text-sm leading-6">
                    <Link href="/app/profile" className={link}>
                      Add your name in Profile
                    </Link>{" "}
                    to join.
                  </p>
                )}
              </>
            )}
            <p
              role="alert"
              className="text-danger mt-2 text-sm font-semibold empty:hidden"
            >
              {problem}
            </p>
          </div>
        </>
      )}
    </section>
  );
}
