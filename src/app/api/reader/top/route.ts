import { readerAccountsEnabled } from "@/lib/reader/account-config";
import { isBookSlug } from "@/lib/reader/book-file";
import { asReader, serviceFetch } from "@/lib/reader/session";
import type { TopReadersList } from "@/lib/reader/top-readers";

function reply(status: number, body: unknown = {}) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

function call(name: string, body: unknown) {
  return asReader((token) =>
    serviceFetch(`/rest/v1/rpc/${name}`, token, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
}

/** The top readers of one book. 404 until migration 008 is applied. */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("book");
  if (!readerAccountsEnabled) return reply(404);
  if (!isBookSlug(slug)) return reply(400);
  try {
    const result = await call("get_top_readers", { book: slug });
    if (!result) return reply(401);
    if (result.response.status === 404) return reply(404);
    if (!result.response.ok) return reply(503);
    return reply(200, (await result.response.json()) as TopReadersList);
  } catch {
    return reply(503);
  }
}

/** Puts the reader on the list, or takes them off it. */
export async function POST(request: Request) {
  if (!readerAccountsEnabled) return reply(404);
  const body = (await request.json().catch(() => null)) as {
    joining?: unknown;
  } | null;
  if (typeof body?.joining !== "boolean") return reply(400);
  try {
    const result = await call("join_top_readers", { joining: body.joining });
    if (!result) return reply(401);
    if (result.response.ok) return reply(200);
    const { code } = (await result.response.json().catch(() => ({}))) as {
      code?: unknown;
    };
    return reply(code === "22023" ? 422 : 503);
  } catch {
    return reply(503);
  }
}
