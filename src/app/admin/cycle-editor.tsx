import Link from "next/link";
import { BookCoverImage } from "@/components/books/book-cover-image";
import { saveCycle } from "./actions";

export type CycleFields = {
  book_id?: string;
  short_description?: string;
  date_label?: string;
  duration_label?: string;
  target_label?: string;
  why_selected?: string;
  prompts?: string[];
  image_url?: string | null;
  image_alt?: string | null;
};

export type CycleBook = {
  id: string;
  title: string;
  author: string;
  status: string;
  is_mock: boolean;
  approved_for_production: boolean;
};

const input =
  "border-ink/20 bg-white min-h-11 w-full rounded-lg border px-3 py-2";

export function CycleEditor({
  entry,
  books,
}: {
  entry?: CycleFields & {
    id: string;
    title: string;
    slug: string;
    status: string;
    approved_for_production: boolean;
  };
  books: CycleBook[];
}) {
  if (!books.length)
    return (
      <section className="border-ink/10 bg-paper rounded-2xl border p-6">
        <h3 className="font-display text-2xl">Add a book to start a cycle</h3>
        <p className="mt-2">
          Create a book in the library, then select it here. Publish the book
          before you publish its cycle.
        </p>
        <Link
          href="/admin?section=books"
          className="text-brand-orange-deep mt-4 inline-flex font-bold underline"
        >
          Open Books
        </Link>
      </section>
    );
  const metadata = [
    ["date_label", "Dates"],
    ["duration_label", "Duration"],
    ["target_label", "Reading target"],
  ] as const;
  return (
    <form
      key={entry?.id ?? "new"}
      action={saveCycle}
      className="border-ink/10 bg-paper grid gap-5 rounded-2xl border p-5 sm:p-7"
    >
      <h3 className="font-display text-3xl">
        {entry ? "Edit reading cycle" : "New reading cycle"}
      </h3>
      <input type="hidden" name="id" value={entry?.id ?? ""} />
      <label>
        Cycle title
        <input
          name="title"
          required
          maxLength={180}
          defaultValue={entry?.title}
          className={input}
        />
      </label>
      <label>
        URL slug
        <input
          name="slug"
          required
          maxLength={120}
          pattern={String.raw`[a-z0-9]+(?:\x2d[a-z0-9]+)*`}
          defaultValue={entry?.slug}
          className={input}
        />
      </label>
      <label>
        Book
        <select
          name="book_id"
          required
          defaultValue={entry?.book_id ?? ""}
          className={input}
        >
          <option value="" disabled>
            Choose a book
          </option>
          {books.map((book) => (
            <option key={book.id} value={book.id}>
              {book.title} · {book.author}
              {book.approved_for_production &&
              !book.is_mock &&
              ["recommended", "current", "upcoming", "completed"].includes(
                book.status,
              )
                ? ""
                : " (unpublished)"}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="border-ink/15 grid gap-3 rounded-xl border p-4">
        <legend className="px-1 text-sm font-bold">Cycle picture</legend>
        {entry?.image_url?.startsWith("https://") && (
          <div className="bg-cream relative aspect-[2/3] w-24 overflow-hidden rounded-lg">
            <BookCoverImage
              src={entry.image_url}
              alt={entry.image_alt ?? entry.title}
              sizes="96px"
              className="object-cover"
            />
          </div>
        )}
        <label>
          Upload a picture
          <input
            name="image_file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={input}
          />
        </label>
        <p className="text-ink/65 text-sm">
          JPG, PNG, or WebP up to 4 MB. Without a cycle picture, the website
          uses the book cover.
        </p>
        <label>
          Or paste an image URL
          <input
            name="image_url"
            type="url"
            maxLength={2000}
            defaultValue={entry?.image_url ?? ""}
            placeholder="https://…"
            className={input}
          />
        </label>
        <label>
          Image description for accessibility
          <input
            name="image_alt"
            maxLength={250}
            defaultValue={entry?.image_alt ?? ""}
            className={input}
          />
        </label>
        {entry?.image_url && (
          <label className="flex items-center gap-2 text-sm">
            <input name="remove_image" type="checkbox" value="yes" />
            Remove the current picture
          </label>
        )}
      </fieldset>
      <label>
        Introduction
        <textarea
          name="short_description"
          required
          maxLength={4000}
          rows={3}
          defaultValue={entry?.short_description}
          className={input}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        {metadata.map(([name, label]) => (
          <label key={name}>
            {label}
            <input
              name={name}
              maxLength={180}
              defaultValue={entry?.[name]}
              className={input}
            />
          </label>
        ))}
      </div>
      <label>
        Why we chose this book
        <textarea
          name="why_selected"
          rows={3}
          maxLength={4000}
          defaultValue={entry?.why_selected}
          className={input}
        />
      </label>
      <label>
        Discussion prompts, one per line
        <textarea
          name="prompts"
          rows={3}
          maxLength={6000}
          defaultValue={entry?.prompts?.join("\n")}
          className={input}
        />
      </label>
      <label>
        Publication status
        <select
          name="status"
          defaultValue={
            entry && ["active", "closing", "completed"].includes(entry.status)
              ? entry.status
              : "upcoming"
          }
          className={input}
        >
          <option value="upcoming">Upcoming</option>
          <option value="active">Current cycle</option>
          <option value="closing">Current cycle · closing</option>
          <option value="completed">Completed</option>
        </select>
      </label>
      <div className="flex flex-wrap gap-3">
        <button
          name="intent"
          value="draft"
          className="border-ink/20 min-h-11 rounded-lg border px-4 text-sm font-bold"
        >
          {entry?.approved_for_production
            ? "Unpublish and save draft"
            : "Save draft"}
        </button>
        <button
          name="intent"
          value="publish"
          className="bg-brand-orange hover:bg-peach min-h-11 rounded-lg px-5 text-sm font-bold"
        >
          Publish cycle
        </button>
      </div>
    </form>
  );
}
