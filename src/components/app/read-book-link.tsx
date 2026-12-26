"use client";

import Link from "next/link";

import { AppIcon } from "@/components/app/app-icons";
import { useCanReadBook } from "@/lib/reader/cycle-book";
import { useReaderState } from "@/lib/reader/store";

/** Opens the cycle's book. Shows only when staff have uploaded it. */
export function ReadBookLink({ slug }: { slug: string }) {
  const started = Boolean(useReaderState().places[slug]);
  if (!useCanReadBook(slug)) return null;
  return (
    <Link
      href="/app/book"
      className="bg-brand-orange hover:bg-brand-orange-deep focus-visible:outline-brand-orange inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-white transition focus-visible:outline-3 focus-visible:outline-offset-2"
    >
      <AppIcon name="book" className="size-4" />
      {started ? "Continue reading" : "Read the book"}
    </Link>
  );
}
