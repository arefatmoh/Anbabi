import { readerAccountsEnabled } from "@/lib/reader/account-config";
import { readerToken, serviceFetch, tokenReader } from "@/lib/reader/session";

const MAX_BYTES = 390_000;

function reply(status: number, body: unknown = {}) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

/** Runs a request as the reader, renewing an expired token once. */
async function asReader(
  run: (token: string, userId: string) => Promise<Response>,
) {
  let token = await readerToken();
  if (!token) return null;
  let response = await run(token, tokenReader(token).id);
  if (response.status === 401) {
    token = await readerToken(true);
    if (!token) return null;
    response = await run(token, tokenReader(token).id);
  }
  return { response, reader: tokenReader(token) };
}

export async function GET() {
  if (!readerAccountsEnabled) return reply(404);
  try {
    const result = await asReader((token, id) =>
      serviceFetch(
        `/rest/v1/reader_states?select=state,revision&user_id=eq.${id}`,
        token,
      ),
    );
    if (!result) return reply(401);
    if (!result.response.ok) return reply(503);
    const [row] = (await result.response.json()) as {
      state: unknown;
      revision: number;
    }[];
    return reply(200, {
      userId: result.reader.id,
      email: result.reader.email,
      name: result.reader.name,
      revision: row?.revision ?? 0,
      state: row?.state ?? null,
    });
  } catch {
    return reply(503);
  }
}

export async function PUT(request: Request) {
  if (!readerAccountsEnabled) return reply(404);
  const raw = await request.text();
  if (Buffer.byteLength(raw) > MAX_BYTES) return reply(413);
  let body: {
    userId?: unknown;
    revision?: unknown;
    state?: { version?: unknown };
  };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return reply(400);
  }
  const { userId, revision, state } = body ?? {};
  if (
    typeof userId !== "string" ||
    typeof revision !== "number" ||
    !Number.isInteger(revision) ||
    revision < 0 ||
    state?.version !== 1
  )
    return reply(400);

  try {
    const result = await asReader(async (token, id) => {
      // Another tab may have switched accounts: never save one reader's data to another.
      if (id !== userId) return new Response(null, { status: 409 });
      const init = { headers: { Prefer: "return=representation" } };
      return revision === 0
        ? serviceFetch("/rest/v1/reader_states?select=revision", token, {
            ...init,
            method: "POST",
            body: JSON.stringify({ user_id: id, state, revision: 1 }),
          })
        : serviceFetch(
            `/rest/v1/reader_states?select=revision&user_id=eq.${id}&revision=eq.${revision}`,
            token,
            {
              ...init,
              method: "PATCH",
              body: JSON.stringify({ state, revision: revision + 1 }),
            },
          );
    });
    if (!result) return reply(401);
    if (result.response.status === 409) return reply(409);
    if (!result.response.ok) return reply(503);
    const [row] = (await result.response.json()) as { revision: number }[];
    return row ? reply(200, { revision: row.revision }) : reply(409);
  } catch {
    return reply(503);
  }
}
