import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { assets } from "@/lib/assets";
import {
  contentConfig,
  contentRequest,
  contentSource,
} from "@/lib/content/supabase";
import { BookFileSection } from "./book-file-section";
import { changeBookArchive, signOut, saveContent } from "./actions";
import { AdminSignIn } from "./sign-in";
import { CycleEditor, type CycleBook, type CycleFields } from "./cycle-editor";
import { editorToken } from "./session";

export const metadata: Metadata = {
  title: "Content dashboard",
  robots: { index: false, follow: false },
};
const sections = {
  reader: "Book file",
  cycle: "Current Cycle",
  books: "Books",
  blog: "Blog",
  programs: "Programs",
  shop: "Shop",
  learn: "Learn",
} as const;
const publicPages = {
  reader: "/app/book",
  cycle: "/current-cycle",
  books: "/books",
  blog: "/voices",
  programs: "/programs",
  shop: "/shop",
  learn: "/learn",
} as const;
const setup = {
  shop: "The storefront uses the Supabase catalog. Product editing here requires a form for categories, variants, prices, and stock.",
  learn:
    "The site currently reads courses and lessons from the project’s content files. A course editor requires a Supabase schema and a connection to the Learn pages.",
} as const;
const notices: Record<string, string> = {
  "cycle-image-invalid":
    "Choose a JPG, PNG, or WebP image up to 4 MB, or enter an HTTPS image URL.",
  "cycle-image-upload":
    "The picture could not be uploaded. Try again or paste an HTTPS image URL.",
  "cycle-image-setup":
    "The cycle picture field is unavailable. Apply the reading cycle images migration in Supabase, then try again.",
  signin: "Sign in with your staff account to continue.",
  role: "This account needs an editor or administrator role.",
  invalid: "Check the required fields, URL slug, and links.",
  save: "The entry could not be saved. Check that its slug is unique and try again.",
  published: "Published to the website.",
  draft: "Saved as a draft and hidden from public listings.",
  "book-archived": "Book archived. Find it again with the Archived filter.",
  "book-restored": "Book restored as a draft. Publish it when it’s ready.",
  "book-archive-error":
    "The book’s archive status could not be changed. Refresh and try again.",
  "book-in-use":
    "This book is linked to a published reading cycle. Change the book on that cycle or save the cycle as a draft before archiving this book.",
  "cycle-book":
    "Publish the selected book in Books before publishing this cycle.",
  "cycle-save":
    "The cycle could not be saved. Check that the slug is unique. If another cycle is current, mark it Completed before publishing a new current cycle.",
};
type Entry = CycleFields & {
  id: string;
  slug: string;
  title: string;
  status: string;
  approved_for_production: boolean;
  is_mock: boolean;
  description?: string;
  excerpt?: string;
  author?: string;
  author_display_name?: string;
  program_type?: string;
  long_description?: string;
  body?: { paragraphs?: string[] }[];
  category?: string;
  cover_url?: string;
  registration_link?: string;
};
function isPublished(entry: Entry) {
  return (
    !entry.is_mock &&
    entry.approved_for_production &&
    entry.status !== "draft" &&
    entry.status !== "archived"
  );
}
const field =
  "border-ink/20 bg-white min-h-11 w-full rounded-lg border px-3 py-2";
const button =
  "bg-brand-orange hover:bg-peach min-h-11 rounded-lg border border-ink px-4 py-2 text-sm font-bold";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{
    section?: string;
    id?: string;
    notice?: string;
    q?: string;
    status?: string;
  }>;
}) {
  const query = await searchParams;
  // While the website uses its built-in pages, editing them here would change nothing.
  const editsPages = Boolean(contentSource());
  const section = !editsPages
    ? "reader"
    : typeof query.section === "string" &&
        Object.hasOwn(sections, query.section)
      ? (query.section as keyof typeof sections)
      : "books";
  const setupMessage =
    section === "shop" || section === "learn" ? setup[section] : null;
  const token = await editorToken();
  let entries: Entry[] = [];
  let cycleBooks: CycleBook[] = [];
  let failed = false;
  if (token && !setupMessage && section !== "reader") {
    const table =
      section === "blog"
        ? "blog_posts"
        : section === "cycle"
          ? "reading_cycles"
          : section;
    try {
      [entries, cycleBooks] = await Promise.all([
        contentRequest<Entry[]>(
          `/rest/v1/${table}?select=*&order=updated_at.desc`,
          token,
        ),
        section === "cycle"
          ? contentRequest<CycleBook[]>(
              "/rest/v1/books?select=id,title,author,status,is_mock,approved_for_production&order=title,slug",
              token,
            )
          : Promise.resolve([]),
      ]);
    } catch {
      failed = true;
    }
  }
  const entry = entries.find((item) => item.id === query.id);
  const search =
    typeof query.q === "string" ? query.q.trim().slice(0, 120) : "";
  const status =
    query.status === "draft" ||
    query.status === "published" ||
    (section === "books" && query.status === "archived")
      ? query.status
      : "";
  const visibleEntries = entries.filter((item) => {
    if (
      section === "books" &&
      (item.status === "archived") !== (status === "archived")
    )
      return false;
    const matchesSearch = `${item.title} ${item.slug}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return (
      matchesSearch &&
      (!status ||
        status === "archived" ||
        isPublished(item) === (status === "published"))
    );
  });
  const resultsQuery = `${search ? `&q=${encodeURIComponent(search)}` : ""}${status ? `&status=${status}` : ""}`;
  const missingEntry = typeof query.id === "string" && !entry;
  const published = entries.filter(isPublished).length;
  const archived =
    section === "books"
      ? entries.filter((item) => item.status === "archived").length
      : 0;
  const current =
    section === "cycle" &&
    entries.find(
      (item) =>
        isPublished(item) &&
        (item.status === "active" || item.status === "closing"),
    );
  const notice =
    typeof query.notice === "string" && Object.hasOwn(notices, query.notice)
      ? notices[query.notice]
      : null;
  const configured = Boolean(contentConfig());
  if (configured && !token) return <AdminSignIn notice={notice} />;

  return (
    <main
      id="main-content"
      className="bg-cream min-h-screen px-4 py-5 sm:px-7 sm:py-8"
    >
      <div className="mx-auto max-w-[93rem]">
        <header className="border-ink/15 mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-5">
          <div>
            <Link
              href="/"
              className="text-brand-orange-deep text-sm font-bold underline underline-offset-4"
            >
              Anbabi website
            </Link>
            <h1 className="font-display mt-2 text-3xl sm:text-4xl">
              Anbabi Editorial
            </h1>
          </div>
          {token && (
            <form action={signOut}>
              <button className="border-ink/15 bg-paper hover:bg-peach min-h-11 rounded-full border px-5 text-sm font-bold">
                Sign out
              </button>
            </form>
          )}
        </header>
        {notice && (
          <p role="status" className="bg-peach mb-5 rounded-lg p-3">
            {notice}
          </p>
        )}
        {!configured ? (
          <section
            className="border-ink/15 bg-paper max-w-xl rounded-xl border p-5"
            aria-labelledby="setup-heading"
          >
            <h2 id="setup-heading" className="font-display text-3xl">
              Connect Supabase
            </h2>
            <p className="mt-2">
              Set the project URL and public API key to enable staff sign-in and
              content editing.
            </p>
          </section>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
            <nav
              aria-label="Content sections"
              className="bg-ink flex flex-wrap content-start gap-1 self-start rounded-2xl p-3 text-white lg:sticky lg:top-6 lg:grid lg:p-4"
            >
              <div className="mb-3 hidden items-center gap-3 border-b border-white/15 px-3 pb-4 lg:flex">
                <Image
                  src={assets.brand.markInverse}
                  alt=""
                  width={34}
                  height={34}
                  className="size-9 object-contain"
                />
                <span className="font-display text-2xl">Workspace</span>
              </div>
              {Object.entries(sections)
                .filter(([key]) => editsPages || key === "reader")
                .map(([key, label]) => (
                  <Link
                    key={key}
                    href={`/admin?section=${key}`}
                    aria-current={section === key ? "page" : undefined}
                    className="aria-[current=page]:bg-peach aria-[current=page]:text-ink flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-bold hover:bg-white/10"
                  >
                    {label}
                  </Link>
                ))}
            </nav>
            <div className="min-w-0">
              <div className="bg-peach mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 sm:p-7">
                <div>
                  <h2 className="font-display text-4xl sm:text-5xl">
                    {sections[section]}
                  </h2>
                  {section === "cycle" && !failed && (
                    <p className="text-ink/75 mt-2">
                      {current
                        ? `Current on the website · ${current.title}`
                        : "Choose a published book and set its cycle to Current."}
                    </p>
                  )}
                </div>
                <Link
                  href={publicPages[section]}
                  className="text-brand-orange-deep text-sm font-bold underline underline-offset-4"
                >
                  View on website
                </Link>
              </div>
              {!setupMessage && !failed && section !== "reader" && (
                <dl
                  className={
                    section === "books"
                      ? "mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4"
                      : "mb-5 grid grid-cols-3 gap-2 sm:gap-4"
                  }
                >
                  {[
                    [
                      section === "books" ? "Active library" : "Total entries",
                      entries.length - archived,
                      "",
                    ],
                    ["Published", published, "&status=published"],
                    [
                      "Unpublished",
                      entries.length - published - archived,
                      "&status=draft",
                    ],
                    ...(section === "books"
                      ? [["Archived", archived, "&status=archived"]]
                      : []),
                  ].map(([label, count, filter]) => (
                    <div
                      key={label}
                      className="border-ink/10 bg-paper rounded-xl border shadow-sm"
                    >
                      <Link
                        href={`/admin?section=${section}${filter}`}
                        className="hover:bg-peach/30 block rounded-xl p-3 sm:p-5"
                      >
                        <dt className="text-ink/70 text-xs font-bold sm:text-sm">
                          {label}
                        </dt>
                        <dd className="font-display mt-1 text-3xl tabular-nums sm:text-4xl">
                          {count}
                        </dd>
                      </Link>
                    </div>
                  ))}
                </dl>
              )}
              {section === "reader" && token ? (
                <BookFileSection token={token} />
              ) : setupMessage ? (
                <section className="border-ink/15 bg-paper rounded-2xl border p-6">
                  <h3 className="font-display text-2xl">Editing setup</h3>
                  <p className="text-ink/75 mt-2 max-w-xl">{setupMessage}</p>
                </section>
              ) : failed ? (
                <p role="alert">
                  The content list couldn’t load. Refresh to try again.
                </p>
              ) : (
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                  <section className="border-ink/15 bg-paper rounded-2xl border p-5">
                    <h3 className="font-display text-2xl">Content library</h3>
                    <Link
                      href={`/admin?section=${section}`}
                      className="text-brand-orange-deep inline-flex min-h-11 items-center font-bold underline"
                    >
                      New entry
                    </Link>
                    <form
                      method="get"
                      action="/admin"
                      role="search"
                      className="mb-3 grid gap-2"
                    >
                      <input type="hidden" name="section" value={section} />
                      <label>
                        Search {sections[section].toLowerCase()}
                        <input
                          name="q"
                          type="search"
                          maxLength={120}
                          defaultValue={search}
                          className={field}
                        />
                      </label>
                      <label>
                        Publishing status
                        <select
                          name="status"
                          defaultValue={status}
                          className={field}
                        >
                          <option value="">
                            {section === "books"
                              ? "Active library"
                              : "All entries"}
                          </option>
                          <option value="draft">Unpublished</option>
                          <option value="published">Published</option>
                          {section === "books" && (
                            <option value="archived">Archived</option>
                          )}
                        </select>
                      </label>
                      <div className="flex items-center gap-3">
                        <button className="border-ink/20 min-h-11 rounded-lg border px-3 font-bold">
                          Apply filters
                        </button>
                        {(search || status) && (
                          <Link
                            href={`/admin?section=${section}`}
                            className="underline"
                          >
                            Clear
                          </Link>
                        )}
                      </div>
                    </form>
                    {!visibleEntries.length && (
                      <p>
                        {entries.length
                          ? "No entries match your search."
                          : "No entries yet."}
                      </p>
                    )}
                    <ul className="divide-ink/10 max-h-[55vh] divide-y overflow-y-auto">
                      {visibleEntries.map((item) => (
                        <li key={item.id}>
                          <Link
                            className="block py-3 underline-offset-4 hover:underline"
                            href={`/admin?section=${section}&id=${item.id}${resultsQuery}`}
                            aria-current={
                              entry?.id === item.id ? "page" : undefined
                            }
                          >
                            <span className="block font-bold">
                              {item.title}
                            </span>
                            <span className="text-ink/70 text-sm">
                              {item.is_mock ? "Sample · " : ""}
                              {isPublished(item)
                                ? "Published"
                                : item.status === "archived"
                                  ? "Archived"
                                  : "Draft"}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                  {missingEntry ? (
                    <p role="alert">
                      This entry is no longer available. Select another entry or
                      create a new one.
                    </p>
                  ) : section === "cycle" ? (
                    <CycleEditor entry={entry} books={cycleBooks} />
                  ) : section === "books" && entry?.status === "archived" ? (
                    <form
                      action={changeBookArchive}
                      className="border-ink/15 bg-paper grid gap-4 rounded-xl border p-5"
                    >
                      <input type="hidden" name="id" value={entry.id} />
                      <h3 className="font-display text-3xl">{entry.title}</h3>
                      <p className="text-ink/75">
                        This book is archived. Restore it to edit its details or
                        publish it again.
                      </p>
                      <button
                        name="intent"
                        value="restore"
                        className={`${button} justify-self-start`}
                      >
                        Restore as draft
                      </button>
                    </form>
                  ) : (
                    <form
                      key={`${section}-${entry?.id ?? "new"}`}
                      action={saveContent}
                      className="border-ink/15 bg-paper grid gap-4 rounded-xl border p-5"
                    >
                      <h3 className="font-display text-3xl">
                        {entry ? "Edit entry" : "New entry"}
                      </h3>
                      <input type="hidden" name="section" value={section} />
                      <input type="hidden" name="id" value={entry?.id ?? ""} />
                      <label>
                        Title
                        <input
                          name="title"
                          required
                          maxLength={180}
                          defaultValue={entry?.title}
                          className={field}
                        />
                      </label>
                      <label>
                        URL slug
                        <input
                          name="slug"
                          required
                          pattern="[a-z0-9]+(-[a-z0-9]+)*"
                          placeholder="example-title"
                          maxLength={120}
                          defaultValue={entry?.slug}
                          className={field}
                        />
                      </label>
                      <label>
                        {section === "programs" ? "Program type" : "Author"}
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
                          className={field}
                        />
                      </label>
                      {section === "books" && (
                        <label>
                          Category
                          <input
                            name="category"
                            defaultValue={entry?.category}
                            className={field}
                          />
                        </label>
                      )}
                      <label>
                        {section === "blog" ? "Excerpt" : "Description"}
                        <textarea
                          name="description"
                          rows={3}
                          required
                          maxLength={4000}
                          defaultValue={entry?.excerpt ?? entry?.description}
                          className={field}
                        />
                      </label>
                      {section !== "programs" && (
                        <label>
                          {section === "blog"
                            ? "Article body"
                            : "Extended description"}
                          <textarea
                            name="body"
                            rows={8}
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
                            className={field}
                          />
                        </label>
                      )}
                      <label>
                        Cover image URL
                        <input
                          name="cover"
                          defaultValue={entry?.cover_url}
                          placeholder="https://…"
                          className={field}
                        />
                      </label>
                      {section === "programs" && (
                        <label>
                          Registration URL
                          <input
                            name="link"
                            type="url"
                            defaultValue={entry?.registration_link}
                            className={field}
                          />
                        </label>
                      )}
                      <div className="flex flex-wrap gap-3">
                        <button
                          name="intent"
                          value="draft"
                          className="border-ink/20 min-h-11 rounded-lg border px-4 font-bold"
                        >
                          {entry?.approved_for_production
                            ? "Unpublish and save draft"
                            : "Save draft"}
                        </button>
                        <button
                          name="intent"
                          value="publish"
                          className={button}
                        >
                          Publish
                        </button>
                        {section === "books" && entry && (
                          <button
                            formAction={changeBookArchive}
                            formNoValidate
                            name="intent"
                            value="archive"
                            className="border-ink/20 hover:bg-cream min-h-11 rounded-lg border px-4 text-sm font-bold"
                          >
                            Archive book
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
