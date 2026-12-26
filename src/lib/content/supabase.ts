export function contentConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return url && key ? { url, key } : null;
}

/**
 * Where page content and the staff dashboard connect. A production site keeps
 * its built-in pages unless CONTENT_SOURCE=database, so reader accounts can use
 * the project before its content is ready to replace them.
 */
export function contentSource() {
  return process.env.CONTENT_SOURCE === "database" ||
    process.env.NODE_ENV === "development"
    ? contentConfig()
    : null;
}

export async function contentRequest<T>(
  path: string,
  token?: string,
  init?: RequestInit,
): Promise<T> {
  const config = contentSource();
  if (!config) throw new Error("Connect Supabase to manage content.");
  const response = await fetch(config.url + path, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: {
      apikey: config.key,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  if (!response.ok)
    throw new Error(`Content service request failed (${response.status}).`);
  return response.status === 204
    ? (undefined as T)
    : ((await response.json()) as T);
}
