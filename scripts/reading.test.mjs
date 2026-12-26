import assert from "node:assert/strict";
import test from "node:test";

import {
  achievements,
  bestStreak,
  currentPage,
  daysLeft,
  history,
  lastWeek,
  pagesByDay,
  readingStreak,
  totalMinutes,
  totalPages,
  totalPoints,
} from "../src/lib/reader/counting.ts";
import {
  covers,
  highlightsOn,
  isOn,
  snapToLine,
} from "../src/lib/reader/highlight.ts";
import { mergeReaderStates } from "../src/lib/reader/merge.ts";
import {
  countPage,
  toBookPage,
  toPdfPage,
} from "../src/lib/reader/pdf-pages.ts";

const empty = {
  version: 1,
  profile: { name: "" },
  settings: { textSize: "md", readerTheme: "paper" },
  checkIns: {},
  articles: {},
  uploads: {},
  books: {},
  places: {},
  pledges: {},
  days: {},
  activity: [],
};
const book = (log, extra = {}) => ({
  title: "Book",
  pages: 320,
  log,
  updatedAt: "2026-12-26T10:00:00.000Z",
  ...extra,
});
const withBook = (log, extra) => ({ ...empty, books: { b: book(log, extra) } });

test("pages count once, and re-reading adds nothing", () => {
  const state = withBook({
    "2026-12-24": 20,
    "2026-12-25": 10,
    "2026-12-26": 35,
  });
  assert.deepEqual(pagesByDay(state.books.b), {
    "2026-12-24": 20,
    "2026-12-26": 15,
  });
  assert.equal(totalPages(state), 35);
  assert.equal(totalPoints(state), 35);
});

test("a day cannot give more than 100 page points, across books", () => {
  const state = {
    ...empty,
    books: { a: book({ "2026-12-26": 90 }), b: book({ "2026-12-26": 300 }) },
  };
  assert.equal(totalPages(state), 390);
  assert.equal(totalPoints(state), 100);
});

test("history adds up to the total", () => {
  const state = {
    ...withBook(
      { "2026-12-26": 320 },
      { finishedAt: "2026-12-26T10:00:00.000Z" },
    ),
    days: {
      "2026-12-26": { phone: 400, laptop: 200 },
      "2026-12-25": { phone: 30 },
    },
    checkIns: { w1: "2026-12-20T10:00:00.000Z" },
    articles: {
      a: {
        title: "A",
        progress: 1,
        updatedAt: "",
        finishedAt: "2026-12-21T10:00:00.000Z",
      },
    },
  };
  assert.equal(totalMinutes(state), 10);
  assert.equal(totalPoints(state), 100 + 50 + 5 + 10 + 5);
  assert.equal(
    history(state).reduce((sum, entry) => sum + entry.points, 0),
    totalPoints(state),
  );
});

test("time points stop at the daily limit", () => {
  assert.equal(
    totalPoints({ ...empty, days: { "2026-12-26": { phone: 36_000 } } }),
    60,
  );
});

test("streaks need real reading and survive until the end of the next day", () => {
  const days = {
    "2026-12-30": { p: 300 },
    "2026-12-31": { p: 299 },
    "2027-01-01": { p: 600 },
  };
  const state = { ...withBook({ "2026-12-31": 4 }), days };
  assert.equal(readingStreak(state, "2027-01-01"), 3);
  assert.equal(readingStreak(state, "2027-01-02"), 3);
  assert.equal(readingStreak(state, "2027-01-03"), 0);
  assert.equal(bestStreak(state), 3);
  // Without the logged pages, 299 seconds is not a reading day.
  assert.equal(readingStreak({ ...empty, days }, "2027-01-01"), 1);
});

test("the week ends today and marks reading days", () => {
  const week = lastWeek(withBook({ "2027-01-01": 12 }), "2027-01-02");
  assert.deepEqual(
    [week.length, week[0].day, week[6].day],
    [7, "2026-12-27", "2027-01-02"],
  );
  assert.deepEqual(
    [week[5].read, week[5].pages, week[6].read],
    [true, 12, false],
  );
});

test("every badge can be earned with a cycle that has no weekly plan", () => {
  const goal = { slug: "b", pages: 320, stepIds: [] };
  const badges = (state) =>
    achievements(state, goal)
      .filter((b) => b.earned)
      .map((b) => b.id);
  assert.deepEqual(badges(empty), []);
  assert.deepEqual(badges(withBook({ "2026-12-26": 160 })), [
    "first-day",
    "halfway",
  ]);
  assert.ok(
    badges(
      withBook({ "2026-12-26": 320 }, { finishedAt: "2026-12-26T10:00:00Z" }),
    ).includes("cycle-complete"),
  );
});

test("two devices add up, and syncing again changes nothing", () => {
  const phone = {
    ...withBook({ "2026-12-25": 20 }),
    days: { "2026-12-26": { phone: 600 } },
  };
  const laptop = {
    ...withBook(
      { "2026-12-26": 50 },
      { updatedAt: "2026-12-26T12:00:00.000Z" },
    ),
    days: { "2026-12-26": { laptop: 300, phone: 120 } },
  };
  const merged = mergeReaderStates(phone, laptop);
  assert.deepEqual(merged.days, { "2026-12-26": { phone: 600, laptop: 300 } });
  assert.deepEqual(merged.books.b.log, { "2026-12-25": 20, "2026-12-26": 50 });
  assert.deepEqual(mergeReaderStates(laptop, phone).books, merged.books);
  assert.deepEqual(mergeReaderStates(merged, laptop), merged);
  assert.deepEqual(mergeReaderStates(merged, phone), merged);
});

test("a corrected page wins over an older mistake on another device", () => {
  const mistake = withBook(
    { "2026-12-26": 320 },
    { finishedAt: "2026-12-26T10:00:00.000Z" },
  );
  const corrected = withBook(
    { "2026-12-26": 32 },
    { updatedAt: "2026-12-26T11:00:00.000Z" },
  );
  const merged = mergeReaderStates(mistake, corrected);
  assert.equal(currentPage(merged.books.b), 32);
  assert.equal(merged.books.b.finishedAt, undefined);
});

test("days left include today, in Addis Ababa", () => {
  assert.equal(
    daysLeft("2027-01-15", Date.parse("2027-01-15T20:00:00+03:00")),
    1,
  );
  assert.equal(
    daysLeft("2027-01-15", Date.parse("2027-01-14T12:00:00+03:00")),
    2,
  );
  assert.equal(
    daysLeft("2027-01-15", Date.parse("2027-01-16T00:30:00+03:00")),
    0,
  );
});

test("PDF pages line up with the printed page numbers", () => {
  const map = { pdfPages: 330, firstPage: 7, bookPages: 320 };
  assert.deepEqual(
    [1, 6, 7, 8, 330].map((page) => toBookPage(page, map)),
    [0, 0, 1, 2, 320],
  );
  assert.deepEqual(
    [0, 1, 320].map((page) => toPdfPage(page, map)),
    [6, 7, 326],
  );
  assert.equal(toBookPage(329, { ...map, bookPages: 300 }), 300);
});

test("a page counts only after it was really read", () => {
  const step = (reached, counted, entries) =>
    countPage(
      reached,
      counted,
      new Map(Object.entries(entries).map(([page, s]) => [Number(page), s])),
    );
  assert.deepEqual(step(4, 4, { 4: 90 }), { step: "done" });
  assert.deepEqual(step(5, 4, { 5: 4 }), { step: "wait", seconds: 6 });
  assert.deepEqual(step(5, 4, { 5: 10 }), { step: "count" });
  // Slower pages make up for quicker ones, so steady reading always counts.
  assert.deepEqual(step(6, 4, { 5: 7, 6: 13 }), { step: "count" });
  // Arriving with time to spare still takes a moment on the page.
  assert.deepEqual(step(6, 4, { 5: 40, 6: 1 }), { step: "wait", seconds: 4 });
  // Flicking past three pages: their time is owed here.
  assert.deepEqual(step(8, 4, { 5: 1, 6: 1, 7: 1, 8: 7 }), {
    step: "wait",
    seconds: 30,
  });
  // A jump asks, after a moment to look around.
  assert.deepEqual(step(40, 4, { 40: 3 }), { step: "wait", seconds: 7 });
  assert.deepEqual(step(40, 4, { 40: 10 }), { step: "ask" });
});

test("soft and hard copies earn the same for the same pages", () => {
  const books = {
    b: { title: "B", pages: 314, log: { "2026-12-26": 30 }, updatedAt: "" },
  };
  const hard = { ...empty, books };
  const soft = { ...hard, days: { "2026-12-26": { "phone:book": 3600 } } };
  assert.equal(totalPoints(hard), 30);
  assert.equal(totalPoints(soft), 30);
  assert.equal(totalMinutes(soft), 60);
  // Other reading still earns by time.
  assert.equal(
    totalPoints({
      ...soft,
      days: { "2026-12-26": { "phone:book": 3600, phone: 600 } },
    }),
    35,
  );
});

test("the promise merges: first date, newest copy", () => {
  const pledge = (copy, at, updatedAt) => ({
    ...empty,
    pledges: { b: { copy, at, updatedAt } },
  });
  const phone = pledge("soft", "2026-12-26T08:00", "2026-12-26T08:00");
  const laptop = pledge("hard", "2026-12-26T09:00", "2026-12-26T10:00");
  const expected = {
    b: { copy: "hard", at: "2026-12-26T08:00", updatedAt: "2026-12-26T10:00" },
  };
  assert.deepEqual(mergeReaderStates(phone, laptop).pledges, expected);
  assert.deepEqual(mergeReaderStates(laptop, phone).pledges, expected);
});

test("the newest profile picture wins, and a removed one stays removed", () => {
  const { settings } = empty;
  const reader = (avatar) => ({
    ...empty,
    profile: { name: "Hana", ...(avatar === undefined ? {} : { avatar }) },
  });
  const picture = (saved, local, base) =>
    mergeReaderStates(
      reader(saved),
      reader(local),
      base === null ? undefined : { profile: reader(base).profile, settings },
    ).profile.avatar;
  // Chosen here since the last sync.
  assert.equal(picture("star", "flame", "star"), "flame");
  assert.equal(picture(undefined, "flame", undefined), "flame");
  assert.equal(picture("star", "", "star"), "");
  // Chosen or removed on another device.
  assert.equal(picture("star", undefined, undefined), "star");
  assert.equal(picture("", "star", "star"), "");
  // Logging in for the first time on this device.
  assert.equal(picture(undefined, "flame", null), "flame");
  assert.equal(picture("star", "flame", null), "star");
});

test("bookmarks merge across devices and stay removed", () => {
  const mark = (note, at, removed) => ({
    note,
    updatedAt: `2026-12-26T${at}:00.000Z`,
    ...(removed ? { removed } : {}),
  });
  const place = (page, at, marks) => ({
    ...empty,
    places: { b: { page, updatedAt: `2026-12-26T${at}:00.000Z`, marks } },
  });
  const phone = place(12, "10:00", {
    3: mark("old", "09:00"),
    5: mark("mine", "09:30"),
  });
  const laptop = place(9, "09:00", {
    3: mark("", "09:45", true),
    7: mark("x", "08:00"),
  });
  const merged = mergeReaderStates(phone, laptop).places.b;
  assert.equal(merged.page, 12);
  assert.equal(merged.marks[3].removed, true);
  assert.deepEqual(Object.keys(merged.marks), ["3", "5", "7"]);
  assert.deepEqual(mergeReaderStates(laptop, phone).places.b, merged);
});

test("highlights from two devices are joined and removed ones stay removed", () => {
  const line = (page, y) => [page, 0, 100, y, 900, y, 40];
  const place = (highlights) => ({
    ...empty,
    places: { b: { page: 1, updatedAt: "", marks: {}, highlights } },
  });
  const phone = place({ a: line(5, 200), b: 0 });
  const laptop = place({ b: line(5, 300), c: line(9, 400) });
  const merged = mergeReaderStates(phone, laptop).places.b.highlights;
  assert.deepEqual(merged, { a: line(5, 200), b: 0, c: line(9, 400) });
  assert.deepEqual(
    mergeReaderStates(laptop, phone).places.b.highlights,
    merged,
  );
  assert.deepEqual(
    highlightsOn(merged, 5).map(([id]) => id),
    ["a"],
  );
  assert.ok(isOn(line(5, 200), 500, 215, 0));
  assert.ok(!isOn(line(5, 200), 500, 260, 0));
  assert.ok(covers(line(5, 200), [5, 1, 200, 205, 700, 205, 30]));
  assert.ok(!covers(line(5, 200), line(5, 300)));
});

test("a rough stroke settles on the printed line and its whole words", () => {
  // A 1000 × 1400 page: slightly tilted lines every 40 px, words of 80 px.
  const size = { width: 1000, height: 1400 };
  const tilt = 0.02;
  const ink = (x, y) => {
    if (x < 100 || x >= 900 || (x - 100) % 100 >= 80) return false;
    const row = y - tilt * (x - 500);
    return row >= 200 && row < 1200 && (row - 200) % 40 < 18 && x % 7 < 4;
  };
  const pixels = (left, top, width, height) => {
    const data = new Uint8ClampedArray(width * height * 4).fill(255);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if (ink(left + x, top + y))
          data.fill(0, (y * width + x) * 4, (y * width + x) * 4 + 3);
    return { data, width, height };
  };
  // From inside the second word to inside the sixth, a little below the line.
  const bar = snapToLine(
    { x: 0.63, y: 622 / 1400 },
    { x: 0.24, y: 612 / 1400 },
    size,
    pixels,
  );
  const near = (value, expected, slack) =>
    assert.ok(Math.abs(value - expected) <= slack, `${value} ≠ ${expected}`);
  near(bar.x1 * 1000, 200, 8);
  near(bar.x2 * 1000, 680, 8);
  near(bar.y1 * 1400, 609 + tilt * -300, 5);
  near(bar.y2 * 1400, 609 + tilt * 180, 5);
  near(bar.thickness * 1400, 24, 8);

  // Empty paper keeps the plain stroke.
  const blank = snapToLine(
    { x: 0.2, y: 0.95 },
    { x: 0.8, y: 0.95 },
    size,
    pixels,
  );
  assert.deepEqual([blank.x1, blank.y1, blank.x2], [0.2, 0.95, 0.8]);
});
