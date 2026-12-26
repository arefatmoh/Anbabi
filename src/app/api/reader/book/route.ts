import { readerAccountsEnabled } from "@/lib/reader/account-config";
import { isBookSlug, signedBookUrl } from "@/lib/reader/book-file";
import type { BookAccess, BookFile } from "@/lib/reader/book-file";
import { asReader, serviceFetch } from "@/lib/reader/session";

function reply(body: BookAccess, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

/** Says whether the cycle's book can be read here, with a private link for readers who are logged in. */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!readerAccountsEnabled || !isBookSlug(slug))
    return reply({ status: "none" });

  try {
    const result = await asReader((token) =>
      serviceFetch(
        `/rest/v1/book_files?select=path,size_bytes,first_page,updated_at&slug=eq.${slug}`,
        token,
      ),
    );
    if (!result || result.response.status === 401) {
      const response = await serviceFetch(
        `/rest/v1/book_files?select=slug&slug=eq.${slug}`,
      );
      // No table yet means no book yet; anything else is a real outage.
      if (response.status >= 500) return reply({ status: "none" }, 503);
      const found = response.ok && ((await response.json()) as unknown[]);
      return reply({ status: found && found.length ? "login" : "none" });
    }
    if (result.response.status >= 500) return reply({ status: "none" }, 503);
    if (!result.response.ok) return reply({ status: "none" });

    const [file] = (await result.response.json()) as BookFile[];
    if (!file) return reply({ status: "none" });
    const url = await signedBookUrl(file.path, result.token);
    if (!url) return reply({ status: "none" }, 503);
    return reply({
      status: "ready",
      url,
      // A new upload gets a new path, so saved copies are replaced.
      version: file.path,
      size: file.size_bytes,
      firstPage: file.first_page,
    });
  } catch {
    return reply({ status: "none" }, 503);
  }
}
