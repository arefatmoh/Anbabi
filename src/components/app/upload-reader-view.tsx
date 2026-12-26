"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { AppIcon } from "@/components/app/app-icons";
import { ReaderFrame, minReadingSeconds, useSavedReadingPosition, useScrollProgress } from "@/components/app/reader-frame";
import { readerActions, useReaderState } from "@/lib/reader/store";
import { getUpload } from "@/lib/reader/uploads";
import type { UploadRecord } from "@/lib/reader/uploads";

type Loaded =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error"; message: string }
  | { status: "ready"; record: UploadRecord; text: string | null; url: string | null };

const CHUNK = 30;

/** Plain text split into paragraphs, grouped so off-screen groups can skip layout. */
function TextBook({ text }: { text: string }) {
  const chunks = useMemo(() => {
    const paragraphs = text
      .replace(/\r\n?/g, "\n")
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.replace(/\s*\n\s*/g, " ").trim())
      .filter(Boolean);
    const groups: string[][] = [];
    for (let index = 0; index < paragraphs.length; index += CHUNK) {
      groups.push(paragraphs.slice(index, index + CHUNK));
    }
    return groups;
  }, [text]);

  return (
    <div className="reader-prose">
      {chunks.map((group, groupIndex) => (
        <div
          key={groupIndex}
          className="mt-[1.15em] first:mt-0"
          style={groupIndex > 1 ? { contentVisibility: "auto", containIntrinsicSize: "auto 1600px" } : undefined}
        >
          {group.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      ))}
    </div>
  );
}

function TextReader({ record, text }: { record: UploadRecord; text: string }) {
  const progress = useScrollProgress();
  const minSeconds = useMemo(() => minReadingSeconds([text]), [text]);
  const saved = useSavedReadingPosition({
    kind: "uploads",
    id: record.id,
    title: record.title,
    progress,
    minSeconds,
    ready: true,
  });

  return (
    <ReaderFrame title={record.title} backHref="/app/library?tab=uploads" backLabel="Back to my uploads" progress={progress}>
      <article className="mx-auto max-w-[42rem] px-5 pt-8 pb-24 sm:px-8 sm:pt-14">
        <h1 className="font-display text-[2rem] leading-tight sm:text-5xl">{record.title}</h1>
        <p className="mt-3 border-b border-[var(--reader-line)] pb-6 text-sm text-[var(--reader-muted)]">
          From your device · {record.fileName}
        </p>
        <div className="mt-8">
          <TextBook text={text} />
        </div>
        <p className="mt-14 flex items-center gap-2 rounded-2xl border border-[var(--reader-line)] p-5 text-sm font-bold">
          <AppIcon name="check" className="text-brand-orange size-5" />
          {saved?.finishedAt ? "Finished. Added to your activity." : progress >= 0.97 ? "Take your time. It counts once you have had time to read it." : "Reach the end to mark this book as finished."}
        </p>
      </article>
    </ReaderFrame>
  );
}

function PdfReader({ record, url }: { record: UploadRecord; url: string }) {
  const state = useReaderState();
  const finished = Boolean(state.uploads[record.id]?.finishedAt);

  return (
    <ReaderFrame
      fill
      title={record.title}
      backHref="/app/library?tab=uploads"
      backLabel="Back to my uploads"
      progress={finished ? 1 : 0}
      actions={
        <>
          <a
            href={url}
            target="_blank"
            rel="noopener"
            className="focus-visible:outline-brand-orange hidden min-h-11 items-center rounded-full px-3 text-sm font-semibold hover:bg-[var(--reader-line)] focus-visible:outline-3 sm:inline-flex"
          >
            Open full screen
          </a>
          <button
            type="button"
            disabled={finished}
            onClick={() => readerActions.recordReading("uploads", record.id, { title: record.title, progress: 1 })}
            className="bg-brand-orange hover:bg-brand-orange-deep focus-visible:outline-brand-orange inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-bold text-white transition focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-70"
          >
            <AppIcon name="check" className="size-4" />
            <span>{finished ? "Finished" : "Mark finished"}</span>
          </button>
        </>
      }
    >
      {/* Desktop and tablet browsers show PDFs inline. */}
      <iframe src={url} title={record.title} className="hidden min-h-0 w-full flex-1 border-0 bg-white md:block" />

      {/* Phone browsers mostly can't embed PDFs, so hand the file to the device's viewer. */}
      <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center md:hidden">
        <span className="bg-peach text-brand-orange-deep inline-flex size-16 items-center justify-center rounded-2xl text-sm font-extrabold">
          PDF
        </span>
        <div>
          <p className="font-display text-2xl leading-tight">{record.title}</p>
          <p className="mt-2 text-sm leading-6 text-[var(--reader-muted)]">
            Your phone opens PDFs in its own viewer. Come back here and tap “Mark finished” when you are done.
          </p>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener"
          className="bg-ink text-cream inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-bold"
        >
          <AppIcon name="book" className="size-5" />
          Open the book
        </a>
      </div>
    </ReaderFrame>
  );
}

export function UploadReaderView({ id }: { id: string }) {
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    getUpload(id)
      .then(async (record) => {
        if (!record) {
          if (!cancelled) setLoaded({ status: "missing" });
          return;
        }
        if (record.kind === "text") {
          const text = await record.data.text();
          if (!cancelled) setLoaded({ status: "ready", record, text, url: null });
          return;
        }
        objectUrl = URL.createObjectURL(new Blob([record.data], { type: "application/pdf" }));
        if (!cancelled) setLoaded({ status: "ready", record, text: null, url: objectUrl });
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setLoaded({ status: "error", message: reason instanceof Error ? reason.message : "Could not open this book." });
        }
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  if (loaded.status === "ready") {
    return loaded.text !== null ? (
      <TextReader record={loaded.record} text={loaded.text} />
    ) : (
      <PdfReader record={loaded.record} url={loaded.url ?? ""} />
    );
  }

  return (
    <div className="bg-paper flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      {loaded.status === "loading" ? (
        <p className="text-ink/65" role="status">
          Opening your book…
        </p>
      ) : (
        <>
          <p className="font-display text-3xl">
            {loaded.status === "missing" ? "This book isn’t on this device" : "Couldn’t open this book"}
          </p>
          <p className="text-ink/65 max-w-sm text-sm leading-6">
            {loaded.status === "missing"
              ? "Uploaded books stay in the browser that added them. Add it again from your library to read it here."
              : loaded.message}
          </p>
          <Link
            href="/app/library?tab=uploads"
            className="bg-brand-orange hover:bg-brand-orange-deep inline-flex min-h-11 items-center rounded-full px-5 text-sm font-bold text-white"
          >
            Go to my uploads
          </Link>
        </>
      )}
    </div>
  );
}
