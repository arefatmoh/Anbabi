import type { Metadata } from "next";
import Link from "next/link";
import { contentConfig, contentRequest } from "@/lib/content/supabase";
import { CycleEditor, type CycleBook } from "./cycle-editor";
import { ArchivedBook, EntryEditor } from "./entry-editor";
import { EntryList, type StatusFilter } from "./entry-list";
import { editorToken } from "./session";
import { AdminShell } from "./shell";
import { AdminSignIn } from "./sign-in";
import { panelClass, sections, type Entry, type SectionKey } from "./ui";

export const metadata: Metadata = {
  title: "Content dashboard",
  robots: { index: false, follow: false },
};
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
  invalid: "Check the required fields, web address name, and links.",
  save: "The entry could not be saved. Check that no other entry uses the same web address name, then try again.",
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
    "The cycle could not be saved. Check that no other cycle uses the same web address name. If another cycle is current, mark it Completed before publishing a new current cycle.",
};
const successNotices = ["published", "draft", "book-archived", "book-restored"];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{
    section?: string;
    id?: string;
    new?: string;
    notice?: string;
    q?: string;
    status?: string;
  }>;
}) {
  const query = await searchParams;
  const section: SectionKey =
    typeof query.section === "string" && Object.hasOwn(sections, query.section)
      ? (query.section as SectionKey)
      : "books";
  const notice =
    typeof query.notice === "string" && Object.hasOwn(notices, query.notice)
      ? notices[query.notice]
      : null;
  const configured = Boolean(contentConfig());
  const token = await editorToken();
  if (configured && !token) return <AdminSignIn notice={notice} />;

  if (!token)
    return (
      <AdminShell section={section} signedIn={false}>
        <h1 className="font-display text-4xl">Connect Supabase</h1>
        <p className="mt-2 max-w-xl">
          Set the project URL and public API key to enable staff sign-in and
          content editing.
        </p>
      </AdminShell>
    );

  if (section === "shop" || section === "learn")
    return (
      <AdminShell section={section} signedIn>
        <h1 className="font-display mb-6 text-4xl">
          {sections[section].label}
        </h1>
        <section className={`${panelClass} max-w-2xl`}>
          <h2 className="font-bold">Editing isn’t set up yet</h2>
          <p className="text-ink/75 mt-2">{setup[section]}</p>
        </section>
      </AdminShell>
    );

  const table =
    section === "blog"
      ? "blog_posts"
      : section === "cycle"
        ? "reading_cycles"
        : section;
  let entries: Entry[] = [];
  let cycleBooks: CycleBook[] = [];
  let failed = false;
  try {
    [entries, cycleBooks] = await Promise.all([
      contentRequest<Entry[]>(
        `/rest/v1/${table}?select=*&order=updated_at.desc`,
        token,
      ),
      section === "cycle"
        ? contentRequest<CycleBook[]>(
            "/rest/v1/books?select=id,title,author,status,is_mock,approved_for_production,cover_url&order=title,slug",
            token,
          )
        : Promise.resolve([]),
    ]);
  } catch {
    failed = true;
  }

  const editing = typeof query.id === "string" || query.new === "1";
  const entry = entries.find((item) => item.id === query.id);
  const covers = new Map(
    entries.map((item) => [
      item.id,
      section === "cycle"
        ? item.image_url ||
          cycleBooks.find((book) => book.id === item.book_id)?.cover_url
        : item.cover_url,
    ]),
  );
  const status: StatusFilter =
    query.status === "draft" ||
    query.status === "published" ||
    query.status === "archived"
      ? query.status
      : "";
  const search =
    typeof query.q === "string" ? query.q.trim().slice(0, 120) : "";

  return (
    <AdminShell section={section} signedIn>
      {editing && (
        <Link
          href={`/admin?section=${section}`}
          className="text-brand-orange-deep mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold underline-offset-4 hover:underline"
        >
          <span aria-hidden="true">←</span> All{" "}
          {sections[section].label.toLowerCase()}
        </Link>
      )}
      {notice && (
        <p
          role="status"
          className={`mb-6 rounded-lg border px-4 py-3 ${
            successNotices.includes(query.notice ?? "")
              ? "border-success/40 bg-success/10"
              : "border-danger/40 bg-danger/10"
          }`}
        >
          {notice}
        </p>
      )}
      {failed ? (
        <p role="alert" className={panelClass}>
          The content list couldn’t load. Refresh to try again.
        </p>
      ) : !editing ? (
        <EntryList
          section={section}
          entries={entries}
          covers={covers}
          search={search}
          status={status}
        />
      ) : typeof query.id === "string" && !entry ? (
        <p role="alert" className={panelClass}>
          This entry is no longer available. Go back to the list and choose
          another one.
        </p>
      ) : section === "cycle" ? (
        <CycleEditor entry={entry} books={cycleBooks} />
      ) : section === "books" && entry?.status === "archived" ? (
        <ArchivedBook entry={entry} />
      ) : (
        <EntryEditor section={section} entry={entry} />
      )}
    </AdminShell>
  );
}
