import { cookies } from "next/headers";

import { contentConfig } from "@/lib/content/supabase";
import { SESSION_HINT_COOKIE } from "@/lib/reader/account-config";

const ACCESS_COOKIE = "anbabi-reader-access";
const REFRESH_COOKIE = "anbabi-reader-refresh";
const SIXTY_DAYS = 60 * 60 * 24 * 60;

export type AuthSession = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
};

export class AuthError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`Account request failed (${status} ${code}).`);
  }
}

const base = {
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

/** Raw request to the database service. Throws only when it cannot be reached. */
export async function serviceFetch(
  path: string,
  token?: string,
  init?: RequestInit,
) {
  const config = contentConfig();
  if (!config) throw new AuthError(503, "not_configured");
  return fetch(config.url + path, {
    ...init,
    cache: "no-store",
    // The service sends emails before it answers, which can be slow.
    signal: AbortSignal.timeout(path.startsWith("/auth/") ? 20_000 : 8000),
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${token ?? config.key}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
}

export async function authRequest<T>(
  path: string,
  body?: unknown,
  options: { token?: string; method?: string } = {},
): Promise<T> {
  const response = await serviceFetch(`/auth/v1${path}`, options.token, {
    method: options.method ?? "POST",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    // The code is in `error_code` or `code`, depending on the service version.
    const { error_code, code } = data as {
      error_code?: unknown;
      code?: unknown;
    };
    const name = [error_code, code].find((item) => typeof item === "string");
    const { msg, message } = data as { msg?: unknown; message?: unknown };
    // For the site owner's logs: the reason only, never the reader's details.
    if (response.status >= 500)
      console.error(`Account service error ${response.status}: ${String(msg ?? message ?? name)}`);
    throw new AuthError(response.status, String(name ?? "unknown"));
  }
  return data as T;
}

/** Cookies can only be written from server actions and route handlers. */
export async function saveSession(session: AuthSession) {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, session.access_token, {
    ...base,
    httpOnly: true,
    maxAge: Math.max(30, session.expires_in - 60),
  });
  jar.set(REFRESH_COOKIE, session.refresh_token, {
    ...base,
    httpOnly: true,
    maxAge: SIXTY_DAYS,
  });
  jar.set(SESSION_HINT_COOKIE, "1", { ...base, maxAge: SIXTY_DAYS });
}

export async function clearSession() {
  const jar = await cookies();
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, SESSION_HINT_COOKIE]) {
    jar.set(name, "", { ...base, maxAge: 0 });
  }
}

/** The reader's access token, renewed when needed, or null when logged out. */
export async function readerToken(renew = false): Promise<string | null> {
  const jar = await cookies();
  const access = jar.get(ACCESS_COOKIE)?.value;
  if (access && !renew) return access;

  const refresh = jar.get(REFRESH_COOKIE)?.value;
  if (!refresh) {
    await clearSession();
    return null;
  }
  try {
    const session = await authRequest<AuthSession>(
      "/token?grant_type=refresh_token",
      {
        refresh_token: refresh,
      },
    );
    await saveSession(session);
    return session.access_token;
  } catch (error) {
    // Only a refused token ends the session; an outage must not log anyone out.
    if (error instanceof AuthError && [400, 401, 403].includes(error.status)) {
      await clearSession();
      return null;
    }
    throw error;
  }
}

/**
 * Reads the token without checking its signature. Use only for display and to
 * address the reader's own row: the database verifies the token itself.
 */
export function tokenReader(token: string) {
  const claims = JSON.parse(
    Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8"),
  ) as { sub: string; email?: string; user_metadata?: { name?: unknown } };
  const name = claims.user_metadata?.name;
  return {
    id: claims.sub,
    email: claims.email ?? "",
    name: typeof name === "string" ? name.slice(0, 40) : "",
  };
}

/** Runs a request as the reader, renewing an expired token once. */
export async function asReader(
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
  return { response, token, reader: tokenReader(token) };
}
