import Link from "next/link";

import type { ReadingCycle } from "@/lib/content-types";
import { cycleColumns } from "@/lib/content/published-cycles";
import type { CycleRow } from "@/lib/content/published-cycles";
import { getAppContent, getCycleBySlug } from "@/lib/content/repository";
import { serviceFetch } from "@/lib/reader/session";
import { CycleForm } from "./cycle-form";
import { emptyCycle } from "./cycle-fields";
import type { CycleFields } from "./cycle-fields";

type SavedCycle = CycleRow & { updated_at: string };

function fromRow(row: SavedCycle): CycleFields {
  return {
    slug: row.slug,
    title: row.books?.title ?? "",
    author: row.books?.author ?? "",
    description: row.short_description,
    genre: row.genre ?? "",
    language: row.books?.language ?? emptyCycle.language,
    pageCount: row.page_count ?? undefined,
    startDate: row.start_date ?? "",
    endDate: row.end_date ?? "",
    cover: row.books?.cover_url ?? "",
    authorPhoto: row.books?.author_photo_url ?? "",
    authorBio: row.books?.author_bio.join("\n") ?? "",
    chapters: row.books?.chapters.join("\n") ?? "",
    whySelected: row.why_selected ?? "",
    prompts: row.prompts.join("\n"),
  };
}

/** The website's built-in cycle, until it is saved here for the first time. */
function fromWebsite(cycle: ReadingCycle): CycleFields {
  const { book } = cycle;
  return {
    slug: cycle.slug,
    title: book.title,
    author: book.author,
    description: cycle.shortDescription,
    genre: cycle.genre ?? "",
    language: book.language,
    pageCount: cycle.pageCount,
    startDate: cycle.startDate ?? "",
    endDate: cycle.endDate ?? "",
    cover: book.coverImage?.src ?? "",
    authorPhoto: book.authorProfile?.photo?.src ?? "",
    authorBio: book.authorProfile?.bio.join("\n") ?? "",
    chapters: (book.chapters ?? [])
      .map(({ label, title }) => (label ? `${label}: ${title}` : title))
      .join("\n"),
    whySelected: cycle.whySelected,
    prompts: cycle.prompts.join("\n"),
  };
}

const tab =
  "aria-[current=page]:bg-ink aria-[current=page]:text-cream border-ink/15 hover:border-ink bg-white inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border px-4 text-sm font-bold";

/** One form for the current cycle, with drafts and past cycles beside it. */
export async function CycleSection({
  token,
  chosen,
}: {
  token: string;
  /** A cycle's link name, or "new". Nothing means the current cycle. */
  chosen?: string;
}) {
  const { currentCycle } = await getAppContent();
  let rows: SavedCycle[] | null = null;
  let missingSetup = false;
  try {
    const response = await serviceFetch(
      `/rest/v1/reading_cycles?select=${cycleColumns},updated_at&page_count=not.is.null&is_mock=eq.false&status=neq.archived&order=updated_at.desc`,
      token,
    );
    if (response.ok) rows = (await response.json()) as SavedCycle[];
    // The new columns are not there yet.
    else missingSetup = response.status === 400;
  } catch {
    rows = null;
  }
  if (!rows)
    return (
      <p role="alert" className="bg-peach max-w-3xl rounded-xl p-4">
        {missingSetup
          ? "One setup step is left. In Supabase, open SQL Editor, run migration 007 (current cycle form), then refresh this page. The website keeps working as it is."
          : "The cycles couldn’t load. Refresh to try again."}
      </p>
    );

  const isNew = chosen === "new";
  const slug = isNew || !chosen ? currentCycle.slug : chosen;
  const row = rows.find((item) => item.slug === slug);
  const builtIn = row ? null : await getCycleBySlug(slug);
  const others = rows.filter((item) => item.slug !== currentCycle.slug);
  const drafts = others.filter((item) => item.status === "draft");
  const past = others.filter((item) => item.status !== "draft");
  const mode = isNew
    ? "new"
    : slug === currentCycle.slug
      ? "current"
      : row?.status === "draft"
        ? "draft"
        : "past";
  const fields = isNew
    ? emptyCycle
    : row
      ? fromRow(row)
      : builtIn
        ? fromWebsite(builtIn)
        : null;
  const link = (name: string) => `/admin?section=cycle&cycle=${name}`;

  return (
    <div className="grid gap-5">
      <nav aria-label="Cycles" className="flex flex-wrap gap-2">
        <Link
          href={link(currentCycle.slug)}
          aria-current={mode === "current" ? "page" : undefined}
          className={tab}
        >
          <span className="truncate">Now: {currentCycle.book.title}</span>
        </Link>
        {[...drafts, ...past].map((item) => (
          <Link
            key={item.slug}
            href={link(item.slug)}
            aria-current={!isNew && item.slug === slug ? "page" : undefined}
            className={tab}
          >
            <span className="truncate">
              {item.status === "draft" ? "Next" : "Past"}: {item.books?.title}
            </span>
          </Link>
        ))}
        <Link
          href={link("new")}
          aria-current={isNew ? "page" : undefined}
          className={tab}
        >
          + New cycle
        </Link>
      </nav>
      {fields ? (
        <CycleForm
          key={`${isNew ? "new" : slug}-${row?.updated_at ?? ""}`}
          fields={fields}
          mode={mode}
          currentTitle={currentCycle.book.title}
        />
      ) : (
        <p role="alert">This cycle is no longer available.</p>
      )}
      {fields && !isNew ? (
        <p className="text-ink/70 max-w-3xl text-sm leading-6">
          Readers open the book itself from its PDF.{" "}
          <Link
            href={`/admin?section=reader&cycle=${slug}`}
            className="text-brand-orange-deep font-bold underline"
          >
            Add or change the book file
          </Link>
        </p>
      ) : null}
    </div>
  );
}
