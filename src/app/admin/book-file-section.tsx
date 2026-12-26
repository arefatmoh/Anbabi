import { readerAccountsEnabled } from "@/lib/reader/account-config";
import type { BookFile } from "@/lib/reader/book-file";
import { getAppContent } from "@/lib/content/repository";
import { serviceFetch } from "@/lib/reader/session";
import { BookUploader } from "./book-uploader";

/** Upload, replace or remove the PDF readers open for the current cycle. */
export async function BookFileSection({
  token,
  chosen,
}: {
  token: string;
  /** Another cycle's link name, to get its book ready before it starts. */
  chosen?: string;
}) {
  const { currentCycle } = await getAppContent();
  const isCurrent = !chosen || chosen === currentCycle.slug;
  let { slug, title, author } = currentCycle.book;
  let pages = currentCycle.pageCount;
  if (!isCurrent) {
    const response = await serviceFetch(
      `/rest/v1/reading_cycles?select=slug,page_count,books(title,author)&slug=eq.${encodeURIComponent(chosen)}`,
      token,
    ).catch(() => null);
    const [row] = response?.ok
      ? ((await response.json()) as {
          slug: string;
          page_count: number | null;
          books: { title: string; author: string } | null;
        }[])
      : [];
    if (!row?.books)
      return <p role="alert">This cycle is no longer available.</p>;
    slug = row.slug;
    ({ title, author } = row.books);
    pages = row.page_count ?? undefined;
  }

  let file: BookFile | null = null;
  let ready = false;
  try {
    const response = await serviceFetch(
      `/rest/v1/book_files?select=*&slug=eq.${encodeURIComponent(slug)}`,
      token,
    );
    ready = response.ok;
    if (ready) file = ((await response.json()) as BookFile[])[0] ?? null;
  } catch {
    ready = false;
  }

  return (
    <section className="border-ink/15 bg-paper max-w-3xl rounded-2xl border p-5 sm:p-7">
      <p className="text-ink/70 text-sm font-bold">
        {isCurrent ? "Current cycle’s book" : "Book of another cycle"}
      </p>
      <h3 className="font-display mt-1 text-3xl">{title}</h3>
      {author ? <p className="text-ink/70 mt-1">{author}</p> : null}
      {!ready ? (
        <p role="alert" className="bg-peach mt-5 rounded-xl p-4">
          Book storage isn’t ready yet. Run the book files setup (migration 006)
          in Supabase, then refresh this page.
        </p>
      ) : (
        <>
          {!readerAccountsEnabled ? (
            <p className="bg-peach mt-5 rounded-xl p-4">
              Reader accounts are switched off, so readers can’t open the book.
            </p>
          ) : null}
          <BookUploader
            key={`${slug}-${file?.path ?? "none"}`}
            slug={slug}
            bookPages={pages}
            file={file}
          />
        </>
      )}
    </section>
  );
}
