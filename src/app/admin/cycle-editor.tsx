import Link from "next/link";
import { saveCycle } from "./actions";
import {
  Cover,
  EditorHeading,
  Field,
  PublishPanel,
  inputClass,
  panelClass,
  primaryButton,
  type Entry,
} from "./ui";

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
  cover_url?: string | null;
};

const metadata = [
  ["date_label", "Dates"],
  ["duration_label", "Duration"],
  ["target_label", "Reading target"],
] as const;

export function CycleEditor({
  entry,
  books,
}: {
  entry?: Entry;
  books: CycleBook[];
}) {
  if (!books.length)
    return (
      <section className={`${panelClass} max-w-xl`}>
        <h1 className="font-display text-3xl">Add a book first</h1>
        <p className="mt-2 mb-4">
          A reading cycle needs a book. Add and publish the book, then come back
          to create its cycle.
        </p>
        <Link href="/admin?section=books&new=1" className={primaryButton}>
          Add book
        </Link>
      </section>
    );
  const picture =
    entry?.image_url ||
    books.find((book) => book.id === entry?.book_id)?.cover_url;
  return (
    <>
      <EditorHeading section="cycle" entry={entry} />
      <form
        key={entry?.id ?? "new"}
        action={saveCycle}
        className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]"
      >
        <input type="hidden" name="id" value={entry?.id ?? ""} />
        <div className={`${panelClass} grid gap-5 sm:p-7`}>
          <Field label="Cycle title">
            <input
              name="title"
              required
              maxLength={180}
              defaultValue={entry?.title}
              className={inputClass}
            />
          </Field>
          <Field label="Book">
            <select
              name="book_id"
              required
              defaultValue={entry?.book_id ?? ""}
              className={inputClass}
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
          </Field>
          <Field label="Introduction">
            <textarea
              name="short_description"
              required
              maxLength={4000}
              rows={3}
              defaultValue={entry?.short_description}
              className={inputClass}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            {metadata.map(([name, label]) => (
              <Field key={name} label={label}>
                <input
                  name={name}
                  maxLength={180}
                  defaultValue={entry?.[name]}
                  className={inputClass}
                />
              </Field>
            ))}
          </div>
          <Field label="Why we chose this book">
            <textarea
              name="why_selected"
              rows={3}
              maxLength={4000}
              defaultValue={entry?.why_selected}
              className={inputClass}
            />
          </Field>
          <Field label="Discussion questions, one per line">
            <textarea
              name="prompts"
              rows={3}
              maxLength={6000}
              defaultValue={entry?.prompts?.join("\n")}
              className={inputClass}
            />
          </Field>
        </div>
        <div className="grid gap-5">
          <PublishPanel entry={entry}>
            <Field label="When it runs">
              <select
                name="status"
                defaultValue={
                  entry &&
                  ["active", "closing", "completed"].includes(entry.status)
                    ? entry.status
                    : "upcoming"
                }
                className={inputClass}
              >
                <option value="upcoming">Upcoming</option>
                <option value="active">Current cycle</option>
                <option value="closing">Current cycle · closing</option>
                <option value="completed">Completed</option>
              </select>
            </Field>
          </PublishPanel>
          <section className={`${panelClass} grid gap-4`}>
            <h2 className="text-base font-bold">Picture and web address</h2>
            {picture && (
              <Cover
                src={picture}
                title={entry?.title ?? ""}
                className="aspect-[2/3] w-28"
              />
            )}
            <Field
              label="Upload a picture"
              hint="JPG, PNG or WebP, up to 4 MB. Without one, the website uses the book cover."
            >
              <input
                name="image_file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="file:border-ink/20 file:bg-cream w-full text-sm font-normal file:mr-3 file:min-h-11 file:rounded-lg file:border file:px-3 file:font-bold"
              />
            </Field>
            <Field label="Or paste an image link">
              <input
                name="image_url"
                type="url"
                maxLength={2000}
                defaultValue={entry?.image_url ?? ""}
                placeholder="https://…"
                className={inputClass}
              />
            </Field>
            <Field
              label="Picture description"
              hint="Read aloud to people who can’t see the picture."
            >
              <input
                name="image_alt"
                maxLength={250}
                defaultValue={entry?.image_alt ?? ""}
                className={inputClass}
              />
            </Field>
            {entry?.image_url && (
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input
                  name="remove_image"
                  type="checkbox"
                  value="yes"
                  className="size-5"
                />
                Remove the current picture
              </label>
            )}
            <Field label="Web address name">
              <input
                name="slug"
                required
                maxLength={120}
                pattern={String.raw`[a-z0-9]+(?:\x2d[a-z0-9]+)*`}
                defaultValue={entry?.slug}
                className={inputClass}
              />
            </Field>
          </section>
        </div>
      </form>
    </>
  );
}
