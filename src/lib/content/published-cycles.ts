import { cache } from "react";

import type {
  BookChapter,
  CycleStatus,
  MockBook,
  ReadingCycle,
  ScheduleStep,
} from "@/lib/content-types";
import { readingCircleBooks } from "@/lib/reading-circle-books";
import { publicImage } from "./published";
import { contentConfig } from "./supabase";

/** Expired by the admin form, so a saved change shows straight away. */
export const CYCLES_TAG = "reading-cycles";
/** Otherwise pages look for changes every five minutes. */
const REFRESH_SECONDS = 300;

export type CycleRow = {
  slug: string;
  status: CycleStatus;
  featured: boolean;
  short_description: string;
  start_date: string | null;
  end_date: string | null;
  duration_label: string | null;
  page_count: number | null;
  genre: string | null;
  why_selected: string | null;
  reader_fit: string[];
  prompts: string[];
  books: {
    title: string;
    author: string;
    language: string;
    category: string;
    cover_url: string | null;
    cover_alt: string | null;
    author_bio: string[];
    author_photo_url: string | null;
    chapters: string[];
  } | null;
  cycle_schedule: {
    id: string;
    label: string | null;
    title: string;
    reading_target: string;
    prompt: string | null;
    display_state: ScheduleStep["state"];
    sort_order: number;
  }[];
};

export const cycleColumns =
  "slug,status,featured,short_description,start_date,end_date,duration_label,page_count,genre,why_selected,reader_fit,prompts,books(title,author,language,category,cover_url,cover_alt,author_bio,author_photo_url,chapters),cycle_schedule(id,label,title,reading_target,prompt,display_state,sort_order)";

/** "Ends 15 Jan 2027 (ጥር 7)", in both calendars. */
export function endLabel(endDate: string, ended = false) {
  const date = new Date(`${endDate}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  const show = (locale: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(
      date,
    );
  const here = show("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const ethiopian = show("am-ET-u-ca-ethiopic", {
    month: "long",
    day: "numeric",
  });
  return `${ended ? "Ended" : "Ends"} ${here} (${ethiopian})`;
}

/** "Chapter 1: Its title" from one line of the form. */
export function parseChapter(line: string): BookChapter {
  const [, label, title] = /^([^:፡፦]{1,40})[:፡፦]\s*(.+)$/.exec(line) ?? [];
  return title ? { label: label.trim(), title } : { label: "", title: line };
}

export function toCycle(row: CycleRow): ReadingCycle | null {
  const { books: saved, page_count: pages } = row;
  if (!saved || !pages) return null;
  const past = row.status === "completed";
  const photo = publicImage(row.books?.author_photo_url, saved.author);
  // The built-in introduction may use the author's title, such as "Dr".
  const known = readingCircleBooks.find(
    (item) => item.slug === row.slug && item.author === saved.author,
  )?.authorProfile?.name;
  const book: MockBook = {
    isMock: false,
    slug: row.slug,
    title: saved.title,
    author: saved.author,
    category: saved.category,
    language: saved.language,
    description: row.short_description,
    longDescription: row.short_description,
    status: past ? "completed-cycle" : "current",
    statusLabel: past ? "Completed cycle" : "Current cycle",
    coverTone: "charcoal",
    coverLabel: past ? "Past Reading Cycle" : "Current Reading Cycle",
    coverImage: publicImage(
      saved.cover_url,
      `${saved.title} by ${saved.author} book cover`,
    ),
    themes: [],
    readerFit: [],
    discussionPrompts: [],
    readingTime: `${pages} pages`,
    whyFeatured: row.why_selected ?? "",
    authorProfile:
      photo || saved.author_bio.length
        ? { name: known ?? saved.author, photo, bio: saved.author_bio }
        : undefined,
    chapters: saved.chapters.map(parseChapter),
  };
  return {
    isMock: false,
    slug: row.slug,
    title: `${saved.title} Reading Circle`,
    status: row.status,
    statusLabel: past ? "Completed" : "Current cycle",
    genre: row.genre ?? undefined,
    shortDescription: row.short_description,
    book,
    startDate: row.start_date ?? undefined,
    // The countdown belongs to the cycle being read.
    endDate: past ? undefined : (row.end_date ?? undefined),
    dateLabel: row.end_date ? endLabel(row.end_date, past) : "",
    durationLabel: row.duration_label ?? "",
    targetLabel: `Finish all ${pages} pages`,
    pageCount: pages,
    whySelected: row.why_selected ?? "",
    readerFit: row.reader_fit,
    prompts: row.prompts,
    schedule: [...row.cycle_schedule]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((step) => ({
        id: step.id,
        label: step.label || "",
        title: step.title,
        readingTarget: step.reading_target,
        prompt: step.prompt || "",
        state: step.display_state,
      })),
  };
}

/**
 * Cycles saved with the admin form. When there are none, or the service can't
 * be reached, the website keeps showing its built-in cycle.
 */
export const getPublishedCycles = cache(async () => {
  const cycles: { cycle: ReadingCycle; featured: boolean }[] = [];
  const config = contentConfig();
  if (!config) return cycles;
  try {
    const response = await fetch(
      `${config.url}/rest/v1/reading_cycles?select=${cycleColumns}&page_count=not.is.null&approved_for_production=eq.true&is_mock=eq.false&status=in.(active,closing,completed)&order=updated_at.desc,slug`,
      {
        headers: { apikey: config.key },
        next: { revalidate: REFRESH_SECONDS, tags: [CYCLES_TAG] },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!response.ok) throw new Error(`status ${response.status}`);
    for (const row of (await response.json()) as CycleRow[]) {
      const cycle = toCycle(row);
      if (cycle) cycles.push({ featured: row.featured, cycle });
    }
  } catch (error) {
    console.error("Showing the built-in reading cycle.", error);
  }
  return cycles;
});
