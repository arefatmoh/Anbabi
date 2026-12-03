"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";

import { AppIcon } from "@/components/app/app-icons";
import { AppBookCover, EmptyNote, ProgressBar } from "@/components/app/app-ui";
import type { MockBook, MockVoice } from "@/lib/content-types";
import { readerActions, useReaderState } from "@/lib/reader/store";
import {
  ACCEPTED_UPLOADS,
  addUpload,
  deleteUpload,
  formatBytes,
  listUploads,
} from "@/lib/reader/uploads";
import type { UploadSummary } from "@/lib/reader/uploads";
import { cn } from "@/lib/utils";

type Tab = "books" | "articles" | "uploads";

const tabs: readonly { id: Tab; label: string }[] = [
  { id: "books", label: "Books" },
  { id: "articles", label: "Articles" },
  { id: "uploads", label: "My uploads" },
];

function matches(query: string, ...fields: string[]) {
  const needle = query.trim().toLowerCase();
  return !needle || fields.some((field) => field.toLowerCase().includes(needle));
}

function UploadsPanel({ query }: { query: string }) {
  const state = useReaderState();
  const [uploads, setUploads] = useState<UploadSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const fileId = useId();

  const refresh = useCallback(() => {
    listUploads()
      .then(setUploads)
      .catch((reason: unknown) => {
        setUploads([]);
        setError(reason instanceof Error ? reason.message : "Could not read device storage.");
      });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Choose a PDF or .txt file first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const title = (new FormData(form).get("title") as string | null) ?? "";
      const saved = await addUpload(file, title);
      readerActions.recordUploadAdded(saved.title);
      form.reset();
      refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(upload: UploadSummary) {
    if (!window.confirm(`Remove "${upload.title}" from this device? This cannot be undone.`)) return;
    await deleteUpload(upload.id);
    readerActions.forgetUpload(upload.id);
    refresh();
  }

  const visible = (uploads ?? []).filter((upload) => matches(query, upload.title, upload.fileName));

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,22rem)_1fr] lg:items-start">
      <form onSubmit={onSubmit} className="app-card grid gap-4 p-5">
        <div>
          <h3 className="font-display text-2xl">Add a book</h3>
          <p className="text-ink/65 mt-1 text-sm leading-6">
            PDF or plain-text files you own or that are public domain. They stay on this device and
            are never uploaded to a server.
          </p>
        </div>
        <label htmlFor={fileId} className="border-ink/20 hover:border-brand-orange flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-4 py-6 text-center text-sm transition">
          <AppIcon name="upload" className="text-brand-orange size-7" />
          <span className="font-semibold">Choose a file</span>
          <span className="text-ink/55 text-xs">PDF or .txt · up to 50 MB</span>
          <input
            ref={fileRef}
            id={fileId}
            name="file"
            type="file"
            accept={ACCEPTED_UPLOADS}
            className="text-ink/70 w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-peach file:px-3 file:py-1.5 file:font-semibold"
          />
        </label>
        <div className="grid gap-1.5">
          <label htmlFor={titleId} className="text-sm font-semibold">
            Title <span className="text-ink/50 font-normal">(optional)</span>
          </label>
          <input
            id={titleId}
            name="title"
            maxLength={80}
            className="border-ink/20 focus:border-brand-orange h-11 rounded-xl border bg-white px-3 text-sm outline-none"
          />
        </div>
        {error ? (
          <p role="alert" className="text-danger text-sm font-semibold">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={busy}
          className="bg-brand-orange hover:bg-brand-orange-deep focus-visible:outline-brand-orange inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 font-bold text-white transition focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-60"
        >
          {busy ? "Saving…" : "Add to my library"}
        </button>
      </form>

      <div>
        {uploads === null ? (
          <p className="text-ink/60 text-sm">Loading your books…</p>
        ) : visible.length === 0 ? (
          <EmptyNote>
            {uploads.length === 0 ? "No uploaded books yet. Add one to read it here, even offline." : "No uploads match your search."}
          </EmptyNote>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {visible.map((upload) => {
              const progress = state.uploads[upload.id];
              return (
                <li key={upload.id} className="app-card flex items-center gap-4 p-4">
                  <span className="bg-peach text-brand-orange-deep inline-flex size-12 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold uppercase">
                    {upload.kind === "pdf" ? "PDF" : "TXT"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <Link href={`/app/uploads/${upload.id}`} className="block truncate font-semibold hover:underline">
                      {upload.title}
                    </Link>
                    <span className="text-ink/55 block text-xs">
                      {formatBytes(upload.size)}
                      {progress?.finishedAt ? " · Finished" : progress ? ` · ${Math.round(progress.progress * 100)}%` : ""}
                    </span>
                    {progress && !progress.finishedAt ? <ProgressBar value={progress.progress} className="mt-2" /> : null}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(upload)}
                    aria-label={`Remove ${upload.title}`}
                    className="app-icon-button text-ink/55 hover:text-danger"
                  >
                    <AppIcon name="trash" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export function LibraryView({
  books,
  voices,
  currentBookSlug,
  initialQuery,
  initialTab,
}: {
  books: readonly MockBook[];
  voices: readonly MockVoice[];
  currentBookSlug: string;
  initialQuery: string;
  initialTab: Tab;
}) {
  const state = useReaderState();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [query, setQuery] = useState(initialQuery);
  const searchId = useId();

  const visibleBooks = useMemo(
    () => books.filter((book) => matches(query, book.title, book.author, book.category, ...book.themes)),
    [books, query],
  );
  const visibleVoices = useMemo(
    () => voices.filter((voice) => matches(query, voice.title, voice.author, voice.category, voice.excerpt)),
    [voices, query],
  );

  return (
    <div className="app-page-enter grid gap-5">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">Library</h1>
          <p className="text-ink/65 mt-1 text-sm">The circle&apos;s books, blog articles, and your own uploads.</p>
        </div>
        <div id="search" className="w-full md:max-w-xs">
          <label htmlFor={searchId} className="sr-only">
            Search the library
          </label>
          <div className="border-ink/15 focus-within:border-brand-orange flex h-11 items-center gap-2 rounded-full border bg-white px-4">
            <AppIcon name="search" className="text-ink/50 size-5" />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title, author, topic"
              className="placeholder:text-ink/45 w-full bg-transparent text-sm outline-none"
            />
          </div>
        </div>
      </header>

      <div role="tablist" aria-label="Library sections" className="bg-cream border-ink/10 flex gap-1 self-start rounded-full border p-1">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-controls={`library-${item.id}`}
            id={`library-tab-${item.id}`}
            onClick={() => setTab(item.id)}
            className={cn(
              "focus-visible:outline-brand-orange min-h-10 rounded-full px-4 text-sm font-bold transition focus-visible:outline-2 sm:px-5",
              tab === item.id ? "bg-ink text-cream" : "text-ink/65 hover:text-ink",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <section id={`library-${tab}`} role="tabpanel" aria-labelledby={`library-tab-${tab}`}>
        {tab === "books" ? (
          visibleBooks.length === 0 ? (
            <EmptyNote>No books match “{query}”.</EmptyNote>
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {visibleBooks.map((book) => {
                const current = book.slug === currentBookSlug;
                return (
                  <li key={book.slug}>
                    <Link
                      href={current ? "/app/cycle" : `/books/${book.slug}`}
                      className="group focus-visible:outline-brand-orange block rounded-lg focus-visible:outline-3 focus-visible:outline-offset-4"
                    >
                      <span className="relative block">
                        <AppBookCover book={book} className="transition group-hover:-translate-y-1" />
                        {current ? (
                          <span className="bg-brand-orange absolute top-2 left-2 rounded-full px-2 py-0.5 text-[0.65rem] font-bold text-white">
                            Reading now
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-3 block text-sm leading-snug font-semibold">{book.title}</span>
                      <span className="text-ink/55 block text-xs">{book.author}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )
        ) : tab === "articles" ? (
          visibleVoices.length === 0 ? (
            <EmptyNote>No articles match “{query}”.</EmptyNote>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleVoices.map((voice) => {
                const progress = state.articles[voice.slug];
                return (
                  <li key={voice.slug}>
                    <Link href={`/app/read/${voice.slug}`} className="app-card app-card-interactive flex h-full flex-col p-5">
                      <span className="text-brand-orange-deep text-xs font-bold">{voice.category}</span>
                      <span className="font-display mt-1 text-xl leading-snug">{voice.title}</span>
                      <span className="text-ink/65 mt-2 line-clamp-2 text-sm leading-6">{voice.excerpt}</span>
                      <span className="text-ink/55 mt-auto flex justify-between pt-4 text-xs">
                        <span>{voice.author}</span>
                        <span>
                          {progress?.finishedAt ? "Finished ✓" : progress ? `${Math.round(progress.progress * 100)}% read` : voice.readingTime}
                        </span>
                      </span>
                      {progress && !progress.finishedAt ? <ProgressBar value={progress.progress} className="mt-2" /> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )
        ) : (
          <UploadsPanel query={query} />
        )}
      </section>
    </div>
  );
}
