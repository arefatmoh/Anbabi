import { cache } from "react";
import type {
  CycleStatus,
  ReadingCycle,
  ScheduleStep,
} from "@/lib/content-types";
import { publishedBooks } from "./published";
import { contentSource, contentRequest } from "./supabase";

type CycleRow = {
  slug: string;
  title: string;
  status: CycleStatus;
  status_label: string | null;
  featured: boolean;
  short_description: string;
  start_date: string | null;
  end_date: string | null;
  date_label: string | null;
  duration_label: string | null;
  target_label: string | null;
  why_selected: string | null;
  reader_fit: string[];
  prompts: string[];
  image_url?: string | null;
  image_alt?: string | null;
  books: { slug: string } | null;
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

export const getPublishedCycles = cache(async () => {
  const cycles: { cycle: ReadingCycle; featured: boolean }[] = [];
  if (!contentSource()) return cycles;

  const [books, rows] = await Promise.all([
    publishedBooks(),
    contentRequest<CycleRow[]>(
      "/rest/v1/reading_cycles?select=*,books(slug),cycle_schedule(id,label,title,reading_target,prompt,display_state,sort_order)&approved_for_production=eq.true&is_mock=eq.false&status=in.(upcoming,active,closing,completed)&cycle_schedule.is_mock=eq.false&order=updated_at.desc,slug",
    ),
  ]);
  const bySlug = new Map(books?.map((book) => [book.slug, book]));

  for (const row of rows) {
    const book = row.books && bySlug.get(row.books.slug);
    if (!book) continue;
    cycles.push({
      featured: row.featured,
      cycle: {
        isMock: false,
        slug: row.slug,
        title: row.title,
        status: row.status,
        statusLabel: row.status_label || row.status,
        shortDescription: row.short_description,
        startDate: row.start_date ?? undefined,
        endDate: row.end_date ?? undefined,
        dateLabel: row.date_label ?? "",
        durationLabel: row.duration_label ?? "",
        targetLabel: row.target_label ?? "",
        whySelected: row.why_selected ?? "",
        readerFit: row.reader_fit,
        prompts: row.prompts,
        book,
        image: row.image_url?.startsWith("https://")
          ? { src: row.image_url, alt: row.image_alt ?? row.title }
          : undefined,
        schedule: row.cycle_schedule
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((step) => ({
            id: step.id,
            label: step.label || "",
            title: step.title,
            readingTarget: step.reading_target,
            prompt: step.prompt || "",
            state: step.display_state,
          })),
      },
    });
  }
  return cycles;
});
