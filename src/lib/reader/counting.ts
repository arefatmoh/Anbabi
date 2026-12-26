import type { BookLog, ReaderState } from "@/lib/reader/store";

/**
 * Everything the reader earns is worked out here from what they did, never
 * stored as a total. So nothing counts twice, undoing takes the points back,
 * and old reading never stops counting.
 */

export const POINTS = {
  page: 1,
  /** One point for every two minutes with articles and added books. */
  minutesPerPoint: 2,
  checkIn: 10,
  article: 5,
  upload: 15,
  cycleBook: 50,
  /** Daily limits, so one mistyped page number cannot run away. */
  maxPagesPerDay: 100,
  maxMinutePointsPerDay: 60,
} as const;

/** Five minutes in the app makes a reading day. */
export const READING_DAY_SECONDS = 300;

/** Marks time spent in the cycle's book, kept apart from other reading. */
export const BOOK_TIME = ":book";

const pad = (value: number) => String(value).padStart(2, "0");

/** The reader's own calendar day, as YYYY-MM-DD. */
export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function shiftDay(day: string, by: number) {
  const [year, month, date] = day.split("-").map(Number);
  return dayKey(new Date(year, month - 1, date + by, 12));
}

export function currentPage(book?: BookLog) {
  if (!book) return 0;
  const last = Object.keys(book.log).sort().at(-1);
  return last ? book.log[last] : 0;
}

/** New pages read on each day. Going back to re-read adds nothing. */
export function pagesByDay(book: BookLog): Record<string, number> {
  const result: Record<string, number> = {};
  let reached = 0;
  for (const day of Object.keys(book.log).sort()) {
    const page = book.log[day];
    if (page > reached) result[day] = page - reached;
    reached = Math.max(reached, page);
  }
  return result;
}

export function secondsOn(state: ReaderState, day: string) {
  return Object.values(state.days[day] ?? {}).reduce((sum, s) => sum + s, 0);
}

/**
 * Time that earns points. The cycle's book earns by the page, the same for a
 * soft and a hard copy, so its time adds no points on top.
 */
function pointSecondsOn(state: ReaderState, day: string) {
  return Object.entries(state.days[day] ?? {}).reduce(
    (sum, [device, seconds]) =>
      device.endsWith(BOOK_TIME) ? sum : sum + seconds,
    0,
  );
}

export type HistoryEntry = {
  id: string;
  day: string;
  label: string;
  href?: string;
  points: number;
};

/** Every counted action, newest day first. The points add up to the total. */
export function history(state: ReaderState): HistoryEntry[] {
  const entries: HistoryEntry[] = [];
  const allowance: Record<string, number> = {};

  for (const [slug, book] of Object.entries(state.books)) {
    for (const [day, pages] of Object.entries(pagesByDay(book))) {
      const counted = Math.min(pages, allowance[day] ?? POINTS.maxPagesPerDay);
      allowance[day] = (allowance[day] ?? POINTS.maxPagesPerDay) - counted;
      entries.push({
        id: `pages:${slug}:${day}`,
        day,
        label: `${pages} ${pages === 1 ? "page" : "pages"} of ${book.title}`,
        href: "/app/cycle",
        points: counted * POINTS.page,
      });
    }
    if (book.finishedAt)
      entries.push({
        id: `book:${slug}`,
        day: dayKey(new Date(book.finishedAt)),
        label: `Finished ${book.title}`,
        href: "/app/cycle",
        points: POINTS.cycleBook,
      });
  }

  for (const day of Object.keys(state.days)) {
    const minutes = Math.floor(secondsOn(state, day) / 60);
    if (minutes < 1) continue;
    entries.push({
      id: `time:${day}`,
      day,
      label: `Read for ${minutes} min in the app`,
      points: Math.min(
        POINTS.maxMinutePointsPerDay,
        Math.floor(pointSecondsOn(state, day) / 60 / POINTS.minutesPerPoint),
      ),
    });
  }

  for (const [step, at] of Object.entries(state.checkIns))
    entries.push({
      id: `check-in:${step}`,
      day: dayKey(new Date(at)),
      label:
        state.activity.find((entry) => entry.id === `check-in:${step}`)
          ?.label ?? "Checked in to a week",
      href: "/app/cycle",
      points: POINTS.checkIn,
    });

  for (const [id, article] of Object.entries(state.articles))
    if (article.finishedAt)
      entries.push({
        id: `article:${id}`,
        day: dayKey(new Date(article.finishedAt)),
        label: `Finished ${article.title}`,
        href: `/app/read/${id}`,
        points: POINTS.article,
      });

  for (const [id, upload] of Object.entries(state.uploads))
    if (upload.finishedAt)
      entries.push({
        id: `upload:${id}`,
        day: dayKey(new Date(upload.finishedAt)),
        label: `Finished ${upload.title}`,
        points: POINTS.upload,
      });

  return entries.sort(
    (a, b) => b.day.localeCompare(a.day) || a.id.localeCompare(b.id),
  );
}

export function totalPoints(state: ReaderState) {
  return history(state).reduce((sum, entry) => sum + entry.points, 0);
}

export function totalPages(state: ReaderState) {
  return Object.values(state.books)
    .flatMap((book) => Object.values(pagesByDay(book)))
    .reduce((sum, pages) => sum + pages, 0);
}

export function totalMinutes(state: ReaderState) {
  return Object.keys(state.days).reduce(
    (sum, day) => sum + Math.floor(secondsOn(state, day) / 60),
    0,
  );
}

/** Days with new pages, five minutes in the app, a check-in, or a finish. */
export function readingDays(state: ReaderState) {
  return new Set(
    history(state)
      .filter(
        (entry) =>
          entry.id !== `time:${entry.day}` ||
          secondsOn(state, entry.day) >= READING_DAY_SECONDS,
      )
      .map((entry) => entry.day),
  );
}

/** Reading days in a row, ending today or yesterday. */
export function readingStreak(state: ReaderState, today = dayKey()) {
  const days = readingDays(state);
  let cursor = days.has(today) ? today : shiftDay(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}

export function bestStreak(state: ReaderState) {
  const days = readingDays(state);
  let best = 0;
  for (const day of days) {
    if (days.has(shiftDay(day, -1))) continue;
    let length = 1;
    while (days.has(shiftDay(day, length))) length += 1;
    best = Math.max(best, length);
  }
  return best;
}

/** The last seven days, oldest first. */
export function lastWeek(state: ReaderState, today = dayKey()) {
  const read = readingDays(state);
  const pages = Object.values(state.books).map(pagesByDay);
  return Array.from({ length: 7 }, (_, index) => {
    const day = shiftDay(today, index - 6);
    return {
      day,
      read: read.has(day),
      pages: pages.reduce((sum, byDay) => sum + (byDay[day] ?? 0), 0),
      minutes: Math.floor(secondsOn(state, day) / 60),
    };
  });
}

/** Whole days left to read, today included, by Addis Ababa's calendar. */
export function daysLeft(endDate: string, now = Date.now()) {
  const end = Date.parse(`${endDate}T23:59:59+03:00`);
  return Number.isNaN(end)
    ? 0
    : Math.max(0, Math.ceil((end - now) / 86_400_000));
}

export type Achievement = {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  progress: number;
};

export type CycleGoal = { slug: string; pages?: number; stepIds: string[] };

export function achievements(
  state: ReaderState,
  cycle: CycleGoal,
): Achievement[] {
  const finished = (items: ReaderState["articles"]) =>
    Object.values(items).filter((item) => item.finishedAt).length;
  const days = readingDays(state).size;
  const streak = bestStreak(state);
  const book = state.books[cycle.slug];
  const steps = cycle.stepIds.length;
  const checked = cycle.stepIds.filter((id) => state.checkIns[id]).length;
  // Weekly check-ins measure the cycle when it has a plan, pages otherwise.
  const [done, goal] = steps
    ? [checked, steps]
    : [
        book?.finishedAt ? (cycle.pages ?? 0) : currentPage(book),
        cycle.pages ?? 0,
      ];

  const badge = (
    id: string,
    title: string,
    description: string,
    value: number,
    target: number,
  ) => ({
    id,
    title,
    description,
    earned: value >= target,
    progress: Math.min(1, value / target),
  });

  return [
    badge(
      "first-day",
      "First step",
      "Log your first pages, or read for 5 minutes.",
      days,
      1,
    ),
    ...(goal > 0
      ? [
          badge(
            "halfway",
            "Halfway there",
            "Reach the middle of the current book.",
            done,
            Math.ceil(goal / 2),
          ),
          badge(
            "cycle-complete",
            "Book complete",
            "Finish the current book.",
            done,
            goal,
          ),
        ]
      : []),
    badge(
      "streak-3",
      "Three-day rhythm",
      "Read three days in a row.",
      streak,
      3,
    ),
    badge("streak-7", "A full week", "Read seven days in a row.", streak, 7),
    badge(
      "hour",
      "One good hour",
      "Read for 60 minutes in the app.",
      totalMinutes(state),
      60,
    ),
    badge(
      "first-voice",
      "Listener",
      "Finish one article from the blog.",
      finished(state.articles),
      1,
    ),
    badge(
      "three-voices",
      "Circle regular",
      "Finish three blog articles.",
      finished(state.articles),
      3,
    ),
    badge(
      "own-shelf",
      "My own shelf",
      "Finish a book you added to your library.",
      finished(state.uploads),
      1,
    ),
  ];
}

export function formatDay(day: string, today = dayKey()) {
  if (day === today) return "Today";
  if (day === shiftDay(today, -1)) return "Yesterday";
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/**
 * Pages to read today to finish in time. Measured from where today began, so
 * the goal holds still while reading.
 */
export function dailyGoal(
  book: BookLog | undefined,
  pages: number,
  endDate?: string,
) {
  const left = daysLeft(endDate ?? "");
  const today = book ? (pagesByDay(book)[dayKey()] ?? 0) : 0;
  const goal =
    left > 0 ? Math.ceil((pages - currentPage(book) + today) / left) : 0;
  return { today, goal, left };
}
