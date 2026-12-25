/**
 * Reader accounts stay hidden until the database migration, the email service
 * and the redirect addresses are ready. See supabase/README.md.
 */
export const readerAccountsEnabled =
  process.env.NEXT_PUBLIC_READER_ACCOUNTS === "on" &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const MIN_READER_AGE = 13;
export const MIN_PASSWORD_LENGTH = 8;

/** Readable by the page, holds no secret: it only says "someone is logged in". */
export const SESSION_HINT_COOKIE = "anbabi-reader";
