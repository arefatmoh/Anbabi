import { archiveBook, changeBookArchive, saveContent } from "./actions";
import {
  Cover,
  EditorHeading,
  Field,
  PublishPanel,
  inputClass,
  panelClass,
  primaryButton,
  quietButton,
  type Entry,
} from "./ui";

export function ArchivedBook({ entry }: { entry: Entry }) {
  return (
    <>
      <EditorHeading section="books" entry={entry} />
      <form action={changeBookArchive} className={`${panelClass} max-w-xl`}>
        <input type="hidden" name="id" value={entry.id} />
        <p>
          This book is archived. Restore it to edit its details or publish it
          again.
        </p>
        <button
          name="intent"
          value="restore"
          className={`${primaryButton} mt-4`}
        >
          Restore as draft
        </button>
      </form>
    </>
  );
}

export function EntryEditor({
  section,
  entry,
}: {
  section: "books" | "blog" | "programs";
  entry?: Entry;
}) {
  return (
    <>
      <EditorHeading section={section} entry={entry} />
      <form
        key={`${section}-${entry?.id ?? "new"}`}
        action={saveContent}
        className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]"
      >
        <input type="hidden" name="section" value={section} />
        <input type="hidden" name="id" value={entry?.id ?? ""} />
        <div className={`${panelClass} grid gap-5 sm:p-7`}>
          <Field label="Title">
            <input
              name="title"
              required
              maxLength={180}
              defaultValue={entry?.title}
              className={inputClass}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={section === "programs" ? "Program type" : "Author"}>
              <input
                name="byline"
                required
                maxLength={180}
                defaultValue={
                  entry?.author ??
                  entry?.author_display_name ??
                  entry?.program_type ??
                  ""
                }
                className={inputClass}
              />
            </Field>
            {section === "books" && (
              <Field label="Category">
                <input
                  name="category"
                  defaultValue={entry?.category}
                  className={inputClass}
                />
              </Field>
            )}
            {section === "programs" && (
              <Field label="Registration link">
                <input
                  name="link"
                  type="url"
                  placeholder="https://…"
                  defaultValue={entry?.registration_link}
                  className={inputClass}
                />
              </Field>
            )}
          </div>
          <Field label={section === "blog" ? "Short summary" : "Description"}>
            <textarea
              name="description"
              rows={3}
              required
              maxLength={4000}
              defaultValue={entry?.excerpt ?? entry?.description}
              className={inputClass}
            />
          </Field>
          {section !== "programs" && (
            <Field
              label={section === "blog" ? "Article" : "Longer description"}
              hint="Leave an empty line between paragraphs."
            >
              <textarea
                name="body"
                rows={section === "blog" ? 18 : 8}
                maxLength={60000}
                required={section === "blog"}
                defaultValue={
                  entry?.long_description ??
                  (Array.isArray(entry?.body)
                    ? entry.body
                        .flatMap((part) => part.paragraphs ?? [])
                        .join("\n\n")
                    : "")
                }
                className={`${inputClass} leading-7`}
              />
            </Field>
          )}
        </div>
        <div className="grid gap-5 lg:sticky lg:top-6">
          <PublishPanel entry={entry} />
          <section className={`${panelClass} grid gap-4`}>
            <h2 className="text-base font-bold">Cover and web address</h2>
            {entry?.cover_url && (
              <Cover
                src={entry.cover_url}
                title={entry.title}
                className="aspect-[2/3] w-28"
              />
            )}
            <Field label="Cover image link">
              <input
                name="cover"
                defaultValue={entry?.cover_url ?? ""}
                placeholder="https://…"
                className={inputClass}
              />
            </Field>
            <Field
              label="Web address name"
              hint="Lowercase letters, numbers and hyphens."
            >
              <input
                name="slug"
                required
                pattern={String.raw`[a-z0-9]+(?:\x2d[a-z0-9]+)*`}
                placeholder="example-title"
                maxLength={120}
                defaultValue={entry?.slug}
                className={inputClass}
              />
            </Field>
          </section>
          {section === "books" && entry && (
            <button
              formAction={archiveBook}
              formNoValidate
              className={quietButton}
            >
              Archive book
            </button>
          )}
        </div>
      </form>
    </>
  );
}
