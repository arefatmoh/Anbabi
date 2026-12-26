/** How a PDF's pages line up with the page numbers printed in the book. */
export type PageMap = {
  pdfPages: number;
  /** The PDF page that is page 1 of the book. */
  firstPage: number;
  bookPages: number;
};

/** The printed page for a PDF page: 0 for a cover, the last page at the end. */
export function toBookPage(pdfPage: number, map: PageMap) {
  if (pdfPage >= map.pdfPages) return map.bookPages;
  return Math.min(map.bookPages, Math.max(0, pdfPage - map.firstPage + 1));
}

export function toPdfPage(bookPage: number, map: PageMap) {
  return Math.min(map.pdfPages, Math.max(1, bookPage + map.firstPage - 1));
}

/** The time a page must be read before it counts. */
export const PAGE_SECONDS = 10;
/** The most one page can make up for others that were turned quickly. */
const MAX_PAGE_SECONDS = 50;

export type PageCount =
  | { step: "done" | "count" | "ask" }
  /** Still reading: it counts after this many more seconds here. */
  | { step: "wait"; seconds: number };

/**
 * What to do with the open page. All new pages up to it count together once
 * enough time was spent on them. When staying here can't make up for the pages
 * passed over, the reader jumped ahead, so they are asked.
 * `spent` has the seconds on each printed page in this sitting.
 */
export function countPage(
  reached: number,
  counted: number,
  spent: ReadonlyMap<number, number>,
): PageCount {
  if (reached <= counted) return { step: "done" };
  const here = spent.get(reached) ?? 0;
  let missing = 0;
  for (let page = counted + 1; page <= reached; page++)
    missing += PAGE_SECONDS - Math.min(MAX_PAGE_SECONDS, spent.get(page) ?? 0);
  // A moment on the page itself, so a quick flick never counts it.
  const seconds = Math.max(missing, PAGE_SECONDS / 2 - here);
  if (seconds <= 0) return { step: "count" };
  if (here + missing <= MAX_PAGE_SECONDS) return { step: "wait", seconds };
  return here >= PAGE_SECONDS
    ? { step: "ask" }
    : { step: "wait", seconds: PAGE_SECONDS - here };
}
