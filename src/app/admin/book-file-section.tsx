import { readerAccountsEnabled } from "@/lib/reader/account-config";
import type { BookFile } from "@/lib/reader/book-file";
import { getAppContent } from "@/lib/content/repository";
import { serviceFetch } from "@/lib/reader/session";
import { BookUploader } from "./book-uploader";

/** Upload, replace or remove the PDF readers open for the current cycle. */
export async function BookFileSection({ token }: { token: string }) {
  const { currentCycle } = await getAppContent();
  const { slug, title, author } = currentCycle.book;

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
      <p className="text-ink/70 text-sm font-bold">Current cycle’s book</p>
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
            key={file?.path ?? "none"}
            slug={slug}
            bookPages={currentCycle.pageCount}
            file={file}
          />
        </>
      )}
    </section>
  );
}
