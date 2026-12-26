import { serviceFetch } from "@/lib/reader/session";

/** The private storage space for reading cycle books. */
export const BOOK_BUCKET = "cycle-books";
export const MAX_BOOK_BYTES = 50 * 1024 * 1024;

export type BookFile = {
  slug: string;
  path: string;
  file_name: string;
  size_bytes: number;
  pdf_pages: number;
  first_page: number;
  updated_at: string;
};

/** What the app is told about the book: absent, needs a login, or ready. */
export type BookAccess =
  | { status: "none" }
  | { status: "login" }
  | {
      status: "ready";
      url: string;
      version: string;
      size: number;
      firstPage: number;
    };

export function isBookSlug(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 120 &&
    /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)
  );
}

/** A private link that stops working after an hour. */
export async function signedBookUrl(path: string, token: string) {
  const response = await serviceFetch(
    `/storage/v1/object/sign/${BOOK_BUCKET}/${path}`,
    token,
    { method: "POST", body: JSON.stringify({ expiresIn: 3600 }) },
  );
  if (!response.ok) return null;
  const { signedURL } = (await response.json()) as { signedURL?: string };
  const service = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(
    /\/$/,
    "",
  );
  return signedURL ? `${service}/storage/v1${signedURL}` : null;
}
