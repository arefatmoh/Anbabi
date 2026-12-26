"use client";

import Link from "next/link";
import { useMemo } from "react";

import { AppIcon } from "@/components/app/app-icons";
import {
  ReaderFrame,
  minReadingSeconds,
  useSavedReadingPosition,
  useScrollProgress,
} from "@/components/app/reader-frame";
import type { MockVoice } from "@/lib/content-types";

export function ArticleReaderView({
  article,
  next,
}: {
  article: MockVoice;
  next: MockVoice | null;
}) {
  const progress = useScrollProgress();
  const minSeconds = useMemo(
    () =>
      minReadingSeconds(
        article.sections.flatMap((section) => section.paragraphs),
      ),
    [article],
  );
  const saved = useSavedReadingPosition({
    kind: "articles",
    id: article.slug,
    title: article.title,
    progress,
    minSeconds,
    ready: true,
  });

  return (
    <ReaderFrame
      title={article.title}
      backHref="/app/library?tab=articles"
      backLabel="Back to library"
      progress={progress}
    >
      <article className="mx-auto max-w-[42rem] px-5 pt-8 pb-24 sm:px-8 sm:pt-14">
        <p className="text-brand-orange-deep text-xs font-bold tracking-[0.14em] uppercase">
          {article.category} · {article.readingTime}
        </p>
        <h1 className="font-display mt-3 text-[2.1rem] leading-[1.08] sm:text-5xl">
          {article.title}
        </h1>
        <p className="mt-4 text-lg leading-8 text-[var(--reader-muted)]">
          {article.subtitle}
        </p>
        <p className="mt-6 border-b border-[var(--reader-line)] pb-6 text-sm text-[var(--reader-muted)]">
          By{" "}
          <span className="font-semibold text-[var(--reader-fg)]">
            {article.author}
          </span>{" "}
          · {article.publishedLabel}
        </p>

        <div className="reader-prose mt-8">
          {article.sections.map((section, index) => (
            <section
              key={section.heading ?? index}
              className="mt-10 first:mt-0"
            >
              {section.heading ? (
                <h2 className="font-display mb-4 text-[1.5em] leading-tight">
                  {section.heading}
                </h2>
              ) : null}
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 48)}>{paragraph}</p>
              ))}
              {section.pullQuote ? (
                <blockquote className="border-brand-orange font-display my-8 border-l-4 pl-5 text-[1.3em] leading-snug">
                  {section.pullQuote}
                </blockquote>
              ) : null}
            </section>
          ))}
        </div>

        <footer className="mt-14 rounded-2xl border border-[var(--reader-line)] p-5 sm:p-6">
          <p className="flex items-center gap-2 text-sm font-bold">
            <AppIcon name="check" className="text-brand-orange size-5" />
            {saved?.finishedAt
              ? "Finished. Added to your activity."
              : progress >= 0.97
                ? "Take your time. It counts once you have had time to read it."
                : "Reach the end to mark this article as read."}
          </p>
          <p className="mt-2 text-sm leading-6 text-[var(--reader-muted)]">
            {article.authorNote}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {next ? (
              <Link
                href={`/app/read/${next.slug}`}
                className="bg-brand-orange hover:bg-brand-orange-deep focus-visible:outline-brand-orange inline-flex min-h-11 items-center rounded-full px-5 text-sm font-bold text-white transition focus-visible:outline-3 focus-visible:outline-offset-2"
              >
                Next: {next.title}
              </Link>
            ) : null}
            <Link
              href="/app"
              className="focus-visible:outline-brand-orange inline-flex min-h-11 items-center rounded-full border border-[var(--reader-line)] px-5 text-sm font-semibold transition hover:border-current focus-visible:outline-3"
            >
              Back to my reading
            </Link>
          </div>
        </footer>
      </article>
    </ReaderFrame>
  );
}
