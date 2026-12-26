"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { AppIcon } from "@/components/app/app-icons";
import { PdfBook } from "@/components/app/pdf-book";
import {
  ReaderFrame,
  minReadingSeconds,
  useSavedReadingPosition,
  useScrollProgress,
} from "@/components/app/reader-frame";
import { PAGE_SECONDS } from "@/lib/reader/pdf-pages";
import type { PageMap } from "@/lib/reader/pdf-pages";
import { readerActions } from "@/lib/reader/store";
import { getUpload } from "@/lib/reader/uploads";
import type { UploadRecord } from "@/lib/reader/uploads";

type Loaded =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error"; message: string }
  | { status: "ready"; record: UploadRecord; text: string | null };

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
          style={
            groupIndex > 1
              ? {
                  contentVisibility: "auto",
                  containIntrinsicSize: "auto 1600px",
                }
              : undefined
          }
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
    <ReaderFrame
      title={record.title}
      backHref="/app/library?tab=uploads"
      backLabel="Back to my uploads"
      progress={progress}
    >
      <article className="mx-auto max-w-[42rem] px-5 pt-8 pb-24 sm:px-8 sm:pt-14">
        <h1 className="font-display text-[2rem] leading-tight sm:text-5xl">
          {record.title}
        </h1>
        <p className="mt-3 border-b border-[var(--reader-line)] pb-6 text-sm text-[var(--reader-muted)]">
          From your device · {record.fileName}
        </p>
        <div className="mt-8">
          <TextBook text={text} />
        </div>
        <p className="mt-14 flex items-center gap-2 rounded-2xl border border-[var(--reader-line)] p-5 text-sm font-bold">
          <AppIcon name="check" className="text-brand-orange size-5" />
          {saved?.finishedAt
            ? "Finished. Added to your activity."
            : progress >= 0.97
              ? "Take your time. It counts once you have had time to read it."
              : "Reach the end to mark this book as finished."}
        </p>
      </article>
    </ReaderFrame>
  );
}

/** Reading a page faster than this is flicking through. */
const SECONDS_PER_PAGE = 5;

function PdfReader({ record }: { record: UploadRecord }) {
  const { id, title } = record;
  const spent = useRef({ page: 0, onPage: 0, unsaved: 0 });

  const onRead = useCallback(
    (
      page: number,
      { pdfPages }: PageMap,
      seconds: number,
      leaving: boolean,
    ) => {
      const now = spent.current;
      now.unsaved += seconds;
      if (now.page !== page) {
        now.page = page;
        now.onPage = 0;
      }
      const before = now.onPage;
      now.onPage += seconds;
      const settled = before < PAGE_SECONDS && now.onPage >= PAGE_SECONDS;
      const whole = Math.floor(now.unsaved);
      if (!settled && whole < 15 && !(leaving && whole > 0)) return;
      now.unsaved -= whole;
      readerActions.recordReading("uploads", id, {
        title,
        progress: now.onPage >= PAGE_SECONDS ? page / pdfPages : 0,
        seconds: whole,
        minSeconds: pdfPages * SECONDS_PER_PAGE,
      });
    },
    [id, title],
  );

  return (
    <PdfBook
      id={id}
      title={title}
      data={record.data}
      backHref="/app/library?tab=uploads"
      backLabel="Back to my uploads"
      onRead={onRead}
    />
  );
}

export function UploadReaderView({ id }: { id: string }) {
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    getUpload(id)
      .then(async (record) => {
        if (!record) {
          if (!cancelled) setLoaded({ status: "missing" });
          return;
        }
        if (record.kind === "text") {
          const text = await record.data.text();
          if (!cancelled) setLoaded({ status: "ready", record, text });
          return;
        }
        if (!cancelled) setLoaded({ status: "ready", record, text: null });
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setLoaded({
            status: "error",
            message:
              reason instanceof Error
                ? reason.message
                : "Could not open this book.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loaded.status === "ready") {
    return loaded.text !== null ? (
      <TextReader record={loaded.record} text={loaded.text} />
    ) : (
      <PdfReader record={loaded.record} />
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
            {loaded.status === "missing"
              ? "This book isn’t on this device"
              : "Couldn’t open this book"}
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
