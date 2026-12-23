import type { Metadata } from "next";
import Link from "next/link";
import { contentConfig, contentRequest } from "@/lib/content/supabase";
import { signOut, saveContent } from "./actions";
import { AdminSignIn } from "./sign-in";
import { editorToken } from "./session";

export const metadata: Metadata = {
  title: "Content dashboard",
  robots: { index: false, follow: false },
};
const sections = {
  cycle: "Current Cycle",
  books: "Books",
  blog: "Blog",
  programs: "Programs",
  shop: "Shop",
  learn: "Learn",
} as const;
const publicPages = {
  cycle: "/current-cycle",
  books: "/books",
  blog: "/voices",
  programs: "/programs",
  shop: "/shop",
  learn: "/learn",
} as const;
const setup = {
  cycle:
    "The website currently reads the cycle from the project’s content files. Publishing from here requires connecting the public cycle page to Supabase.",
  shop: "The storefront uses the Supabase catalog. Product editing here requires a form for categories, variants, prices, and stock.",
  learn:
    "The site currently reads courses and lessons from the project’s content files. A course editor requires a Supabase schema and a connection to the Learn pages.",
} as const;
const notices: Record<string, string> = {
  signin: "Sign in with your staff account to continue.",
  role: "This account needs an editor or administrator role.",
  invalid: "Check the required fields, URL slug, and links.",
  save: "The entry could not be saved. Check that its slug is unique and try again.",
  published: "Published to the website.",
  draft: "Saved as a draft and hidden from public listings.",
};
type Entry = {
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
  const section =
    typeof query.section === "string" && Object.hasOwn(sections, query.section)
      ? (query.section as keyof typeof sections)
      : "books";
  const setupMessage =
    section === "cycle" || section === "shop" || section === "learn"
      ? setup[section]
      : null;
  const token = await editorToken();
  let entries: Entry[] = [];
  let failed = false;
  if (token && !setupMessage) {
    const table = section === "blog" ? "blog_posts" : section;
    try {
      entries = await contentRequest<Entry[]>(
        `/rest/v1/${table}?select=*&order=updated_at.desc`,
        token,
      );
    } catch {
      failed = true;
    }
  }
  const entry = entries.find((item) => item.id === query.id);
  const search =
    typeof query.q === "string" ? query.q.trim().slice(0, 120) : "";
  const status =
    query.status === "draft" || query.status === "published"
      ? query.status
      : "";
  const visibleEntries = entries.filter((item) => {
    const matchesSearch = `${item.title} ${item.slug}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return (
      matchesSearch &&
      (!status || isPublished(item) === (status === "published"))
    );
  });
  const resultsQuery = `${search ? `&q=${encodeURIComponent(search)}` : ""}${status ? `&status=${status}` : ""}`;
  const missingEntry = typeof query.id === "string" && !entry;
  const notice =
    typeof query.notice === "string" && Object.hasOwn(notices, query.notice)
      ? notices[query.notice]
      : null;
  const configured = Boolean(contentConfig());
  if (configured && !token) return <AdminSignIn notice={notice} />;

  return (
    <main id="main-content" className="bg-cream min-h-screen px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="border-ink/15 mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-5">
          <div>
            <Link
              href="/"
              className="text-brand-orange-deep text-sm font-bold underline"
            >
              Anbabi website
            </Link>
            <h1 className="font-display mt-2 text-4xl sm:text-5xl">
              Anbabi Editorial
            </h1>
          </div>
          {token && (
            <form action={signOut}>
              <button className="min-h-11 underline">Sign out</button>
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
          <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
            <nav
              aria-label="Content sections"
              className="border-ink/15 bg-paper flex flex-wrap content-start gap-1 self-start rounded-2xl border p-2 lg:sticky lg:top-6 lg:grid"
            >
              {Object.entries(sections).map(([key, label]) => (
                <Link
                  key={key}
                  href={`/admin?section=${key}`}
                  aria-current={section === key ? "page" : undefined}
                  className="hover:bg-cream aria-[current=page]:bg-peach flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-bold"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <div className="min-w-0">
              <div className="border-ink/15 mb-5 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                <h2 className="font-display text-4xl">{sections[section]}</h2>
                <Link
                  href={publicPages[section]}
                  className="text-brand-orange-deep text-sm font-bold underline underline-offset-4"
                >
                  View on website
                </Link>
              </div>
              {setupMessage ? (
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
                          <option value="">All entries</option>
                          <option value="draft">Unpublished</option>
                          <option value="published">Published</option>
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
