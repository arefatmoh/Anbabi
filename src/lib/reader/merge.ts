import type { ReaderState, ReadingProgress } from "@/lib/reader/store";

const MAX_ACTIVITY = 200;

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
        }
      : mine;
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
  const { textSize, readerTheme } = local.settings;
  const key = (entry: ReaderState["activity"][number]) =>
    [entry.type, entry.label, entry.href].join("|");
  const known = new Set(saved.activity.map(key));
  return {
    version: 1,
    profile: {
      name: renamed
        ? local.profile.name
        : saved.profile.name || local.profile.name,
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
    activity: [
      ...saved.activity,
      ...local.activity.filter((entry) => !known.has(key(entry))),
    ]
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, MAX_ACTIVITY),
  };
}
