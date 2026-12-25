import type { ReactNode } from "react";
import { BookCoverImage } from "@/components/books/book-cover-image";
import { cn } from "@/lib/utils";
import type { CycleFields } from "./cycle-editor";

export const sections = {
  cycle: { label: "Reading cycles", item: "cycle", page: "/current-cycle" },
  books: { label: "Books", item: "book", page: "/books" },
  blog: { label: "Blog", item: "post", page: "/voices" },
  programs: { label: "Programs", item: "program", page: "/programs" },
  shop: { label: "Shop", item: "product", page: "/shop" },
  learn: { label: "Learn", item: "course", page: "/learn" },
} as const;
export type SectionKey = keyof typeof sections;

export type Entry = CycleFields & {
  id: string;
  slug: string;
  title: string;
  status: string;
  approved_for_production: boolean;
  is_mock: boolean;
  updated_at?: string;
  description?: string;
  excerpt?: string;
  author?: string;
  author_display_name?: string;
  program_type?: string;
  long_description?: string;
  body?: { paragraphs?: string[] }[];
  category?: string;
  cover_url?: string | null;
  registration_link?: string;
};

export function isPublished(entry: Entry) {
  return (
    !entry.is_mock &&
    entry.approved_for_production &&
    entry.status !== "draft" &&
    entry.status !== "archived"
  );
}

export const inputClass =
  "border-ink/25 focus-visible:outline-brand-orange-deep min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-base font-normal outline-offset-1";
export const panelClass = "border-ink/10 rounded-2xl border bg-white p-5";
export const primaryButton =
  "bg-brand-orange hover:bg-peach border-ink inline-flex min-h-11 items-center justify-center rounded-lg border px-5 text-sm font-bold transition-colors";
export const quietButton =
  "border-ink/20 hover:bg-cream inline-flex min-h-11 items-center justify-center rounded-lg border bg-white px-4 text-sm font-bold transition-colors";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-bold">
      {label}
      {children}
      {hint && <span className="text-ink/65 font-normal">{hint}</span>}
    </label>
  );
}

const pill =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap";

export function StatusPill({ entry }: { entry: Entry }) {
  const live = isPublished(entry);
  const current =
    live &&
    Boolean(entry.book_id) &&
    (entry.status === "active" || entry.status === "closing");
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      <span className={cn(pill, live ? "bg-success/15" : "bg-ink/5")}>
        <span
          aria-hidden="true"
          className={cn(
            "size-2 rounded-full",
            live ? "bg-green-700" : "border-ink/50 border",
          )}
        />
        {current
          ? "Current"
          : live
            ? "Published"
            : entry.status === "archived"
              ? "Archived"
              : "Draft"}
      </span>
      {entry.is_mock && <span className={cn(pill, "bg-peach")}>Sample</span>}
    </span>
  );
}

export function Cover({
  src,
  title,
  className,
}: {
  src?: string | null;
  title: string;
  className?: string;
}) {
  const initial = (
    <span
      aria-hidden="true"
      className="font-display text-brand-orange-deep grid size-full place-items-center text-xl"
    >
      {title.charAt(0)}
    </span>
  );
  return (
    <span
      className={cn(
        "bg-peach/50 relative block shrink-0 overflow-hidden rounded-md",
        className,
      )}
    >
      {src && (src.startsWith("https://") || src.startsWith("/assets/")) ? (
        <BookCoverImage
          src={src}
          alt=""
          sizes="160px"
          className="object-cover"
          fallback={initial}
        />
      ) : (
        initial
      )}
    </span>
  );
}

export function EditorHeading({
  section,
  entry,
}: {
  section: SectionKey;
  entry?: Entry;
}) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="font-display min-w-0 text-3xl break-words sm:text-4xl">
          {entry ? entry.title : `New ${sections[section].item}`}
        </h1>
        {entry && <StatusPill entry={entry} />}
      </div>
    </div>
  );
}

/** The first submit button is also what the Enter key uses, so it always keeps the current state. */
export function PublishPanel({
  entry,
  children,
}: {
  entry?: Entry;
  children?: ReactNode;
}) {
  const live = entry ? isPublished(entry) : false;
  const draft = (
    <button
      key="draft"
      name="intent"
      value="draft"
      className={cn(quietButton, "w-full")}
    >
      {live ? "Unpublish and save as draft" : "Save draft"}
    </button>
  );
  const publish = (
    <button
      key="publish"
      name="intent"
      value="publish"
      className={cn(primaryButton, "w-full")}
    >
      {live ? "Update on website" : "Publish to website"}
    </button>
  );
  return (
    <section className={panelClass} aria-labelledby="publish-heading">
      <h2 id="publish-heading" className="text-base font-bold">
        Publishing
      </h2>
      <p className="text-ink/70 mt-1 mb-4 text-sm">
        {live
          ? "This is on the website now."
          : "Only staff can see this until you publish it."}
      </p>
      <div className="grid gap-3">
        {children}
        {live ? [publish, draft] : [draft, publish]}
      </div>
    </section>
  );
}
