import type { Highlights } from "@/lib/reader/highlight";
import type { BookLog, ReaderState, ReadingProgress } from "@/lib/reader/store";

/** What the reader chose, as it was when this device last matched the account. */
export type SyncedChoices = Pick<ReaderState, "profile" | "settings">;

function mergeProgress(
  saved: Record<string, ReadingProgress>,
  local: Record<string, ReadingProgress>,
) {
  const merged = { ...saved };
  for (const [id, mine] of Object.entries(local)) {
    const theirs = merged[id];
    merged[id] = theirs
      ? {
          title: mine.title,
          progress: Math.max(theirs.progress, mine.progress),
          updatedAt:
            theirs.updatedAt > mine.updatedAt
              ? theirs.updatedAt
              : mine.updatedAt,
          finishedAt: theirs.finishedAt ?? mine.finishedAt,
          seconds: Math.max(theirs.seconds ?? 0, mine.seconds ?? 0),
        }
      : mine;
  }
  return merged;
}

/** The newest page the reader entered wins, including when it corrects a mistake. */
function mergeBook(a: BookLog, b: BookLog): BookLog {
  const [older, newer] = a.updatedAt <= b.updatedAt ? [a, b] : [b, a];
  const last = Object.keys(newer.log).sort().at(-1) ?? "";
  const page = newer.log[last] ?? 0;
  const log = Object.fromEntries(
    Object.entries({ ...older.log, ...newer.log })
      .filter(([day]) => day <= last)
      .map(([day, value]) => [day, Math.min(value, page)]),
  );
  return {
    ...newer,
    log,
    finishedAt: newer.finishedAt && (older.finishedAt ?? newer.finishedAt),
  };
}

function mergeBooks(
  saved: ReaderState["books"],
  local: ReaderState["books"],
): ReaderState["books"] {
  const merged = { ...saved };
  for (const [slug, mine] of Object.entries(local))
    merged[slug] = merged[slug] ? mergeBook(merged[slug], mine) : mine;
  return merged;
}

/** Joins two copies: every highlight from both, minus those removed in either. */
function mergeHighlights(
  a: Highlights | undefined,
  b: Highlights | undefined,
): Highlights | undefined {
  if (!a || !b) return a ?? b;
  const merged = { ...a };
  for (const [id, mine] of Object.entries(b))
    merged[id] = merged[id] === 0 ? 0 : mine;
  return merged;
}

/** The newest place wins, and the newest version of each bookmark. */
function mergePlaces(
  saved: ReaderState["places"],
  local: ReaderState["places"],
): ReaderState["places"] {
  const merged = { ...saved };
  for (const [id, mine] of Object.entries(local)) {
    const theirs = merged[id];
    if (!theirs) {
      merged[id] = mine;
      continue;
    }
    const marks = { ...theirs.marks };
    for (const [page, mark] of Object.entries(mine.marks))
      if (!marks[page] || marks[page].updatedAt < mark.updatedAt)
        marks[page] = mark;
    const { page, updatedAt } =
      theirs.updatedAt > mine.updatedAt ? theirs : mine;
    const highlights = mergeHighlights(theirs.highlights, mine.highlights);
    merged[id] = {
      page,
      updatedAt,
      marks,
      ...(highlights ? { highlights } : {}),
    };
  }
  return merged;
}

/** The newest choice of copy, with the date of the first promise. */
function mergePledges(
  saved: ReaderState["pledges"],
  local: ReaderState["pledges"],
): ReaderState["pledges"] {
  const merged = { ...saved };
  for (const [slug, mine] of Object.entries(local)) {
    const theirs = merged[slug];
    merged[slug] = theirs
      ? {
          ...(theirs.updatedAt > mine.updatedAt ? theirs : mine),
          at: theirs.at < mine.at ? theirs.at : mine.at,
        }
      : mine;
  }
  return merged;
}

/** Each device only ever raises its own count, so the larger number is newer. */
function mergeDays(
  saved: ReaderState["days"],
  local: ReaderState["days"],
): ReaderState["days"] {
  const merged = { ...saved };
  for (const [day, devices] of Object.entries(local)) {
    const joined = { ...merged[day] };
    for (const [device, seconds] of Object.entries(devices))
      joined[device] = Math.max(joined[device] ?? 0, seconds);
    merged[day] = joined;
  }
  return merged;
}

/** Joins two copies so that no finished reading is lost and nothing earns points twice. */
export function mergeReaderStates(
  saved: ReaderState,
  local: ReaderState,
  base?: SyncedChoices,
): ReaderState {
  // A choice made on this device since the last sync wins; otherwise the account's does.
  const renamed = base && local.profile.name !== base.profile.name;
  const repictured =
    base && (local.profile.avatar ?? "") !== (base.profile.avatar ?? "");
  const avatar = repictured
    ? (local.profile.avatar ?? "")
    : (saved.profile.avatar ?? (base ? undefined : local.profile.avatar));
  const { textSize, readerTheme } = local.settings;
  const known = new Set(saved.activity.map((entry) => entry.id));
  return {
    version: 1,
    profile: {
      name: renamed
        ? local.profile.name
        : saved.profile.name || local.profile.name,
      ...(avatar === undefined ? {} : { avatar }),
    },
    settings: {
      textSize:
        base && textSize !== base.settings.textSize
          ? textSize
          : saved.settings.textSize,
      readerTheme:
        base && readerTheme !== base.settings.readerTheme
          ? readerTheme
          : saved.settings.readerTheme,
    },
    checkIns: { ...local.checkIns, ...saved.checkIns },
    articles: mergeProgress(saved.articles, local.articles),
    uploads: mergeProgress(saved.uploads, local.uploads),
    books: mergeBooks(saved.books, local.books),
    places: mergePlaces(saved.places, local.places),
    pledges: mergePledges(saved.pledges, local.pledges),
    days: mergeDays(saved.days, local.days),
    activity: [
      ...saved.activity,
      ...local.activity.filter((entry) => !known.has(entry.id)),
    ],
  };
}
