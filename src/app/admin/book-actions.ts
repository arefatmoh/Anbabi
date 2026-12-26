"use server";

import { serviceFetch } from "@/lib/reader/session";
import {
  BOOK_BUCKET,
  MAX_BOOK_BYTES,
  isBookSlug,
  signedBookUrl,
} from "@/lib/reader/book-file";
import type { BookFile } from "@/lib/reader/book-file";
import { editorToken } from "./session";

export type BookResult<T = object> =
  ({ ok: true } & T) | { ok: false; message: string };

const signedOut = {
  ok: false,
  message: "Your staff session ended. Refresh the page and sign in again.",
} as const;
const failed = {
  ok: false,
  message: "The book service did not answer. Try again in a moment.",
} as const;

function pathFor(slug: string) {
  return `${slug}/${crypto.randomUUID()}.pdf`;
}

function ownsPath(slug: string, path: unknown): path is string {
  return (
    typeof path === "string" &&
    path.startsWith(`${slug}/`) &&
    /^[a-z0-9-]+\/[\da-f-]{36}\.pdf$/.test(path)
  );
}

function deleteFile(path: string, token: string) {
  return serviceFetch(`/storage/v1/object/${BOOK_BUCKET}`, token, {
    method: "DELETE",
    body: JSON.stringify({ prefixes: [path] }),
  });
}

async function currentFile(slug: string, token: string) {
  const response = await serviceFetch(
    `/rest/v1/book_files?select=*&slug=eq.${slug}`,
    token,
  );
  if (!response.ok) throw new Error("book_files");
  return ((await response.json()) as BookFile[])[0];
}

/** Gives the browser a one-time address, because books are too big to pass through the website. */
export async function startBookUpload(
  slug: string,
  size: number,
): Promise<BookResult<{ path: string; url: string }>> {
  const token = await editorToken();
  if (!token) return signedOut;
  if (!isBookSlug(slug) || !(size > 0 && size <= MAX_BOOK_BYTES))
    return { ok: false, message: "Choose a PDF up to 50 MB." };
  try {
    const path = pathFor(slug);
    const response = await serviceFetch(
      `/storage/v1/object/upload/sign/${BOOK_BUCKET}/${path}`,
      token,
      { method: "POST", body: "{}" },
    );
    if (!response.ok)
      return {
        ok: false,
        message:
          "Book storage isn’t ready. Run the book files setup (migration 006) in Supabase, then try again.",
      };
    const { url } = (await response.json()) as { url: string };
    const service = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(
      /\/$/,
      "",
    );
    return { ok: true, path, url: `${service}/storage/v1${url}` };
  } catch {
    return failed;
  }
}

/** Puts the uploaded file in front of readers and removes the one it replaces. */
export async function finishBookUpload(input: {
  slug: string;
  path: string;
  fileName: string;
  size: number;
  pdfPages: number;
  firstPage: number;
  allowed: boolean;
}): Promise<BookResult> {
  const token = await editorToken();
  if (!token) return signedOut;
  const { slug, path, size, pdfPages, firstPage } = input;
  if (!isBookSlug(slug) || !ownsPath(slug, path)) return failed;
  if (input.allowed !== true)
    return {
      ok: false,
      message: "Confirm that the author or publisher allows sharing this book.",
    };
  try {
    // Only replace the book once the new file has really arrived.
    if (!(await signedBookUrl(path, token)))
      return {
        ok: false,
        message: "The file didn’t arrive complete. Upload it again.",
      };
    const previous = await currentFile(slug, token);
    const response = await serviceFetch(
      "/rest/v1/book_files?on_conflict=slug",
      token,
      {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({
          slug,
          path,
          file_name: String(input.fileName).slice(0, 200) || "book.pdf",
          size_bytes: size,
          pdf_pages: pdfPages,
          first_page: firstPage,
          rights_confirmed_at: new Date().toISOString(),
        }),
      },
    );
    if (!response.ok) {
      await deleteFile(path, token);
      return failed;
    }
    if (previous && previous.path !== path)
      await deleteFile(previous.path, token);
    return { ok: true };
  } catch {
    return failed;
  }
}

export async function saveFirstPage(
  slug: string,
  firstPage: number,
): Promise<BookResult> {
  const token = await editorToken();
  if (!token) return signedOut;
  if (!isBookSlug(slug) || !Number.isInteger(firstPage) || firstPage < 1)
    return { ok: false, message: "Enter a page number from the PDF." };
  try {
    const response = await serviceFetch(
      `/rest/v1/book_files?slug=eq.${slug}`,
      token,
      { method: "PATCH", body: JSON.stringify({ first_page: firstPage }) },
    );
    return response.ok
      ? { ok: true }
      : { ok: false, message: "That page isn’t in the PDF." };
  } catch {
    return failed;
  }
}

export async function removeBook(slug: string): Promise<BookResult> {
  const token = await editorToken();
  if (!token) return signedOut;
  if (!isBookSlug(slug)) return failed;
  try {
    const file = await currentFile(slug, token);
    if (!file) return { ok: true };
    const response = await serviceFetch(
      `/rest/v1/book_files?slug=eq.${slug}`,
      token,
      { method: "DELETE" },
    );
    if (!response.ok) return failed;
    // Readers can no longer open it, even if this last step has to be repeated.
    await deleteFile(file.path, token);
    return { ok: true };
  } catch {
    return failed;
  }
}
