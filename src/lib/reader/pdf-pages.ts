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

/** The least time a page of print really takes. */
export const PAGE_SECONDS = 20;
/** Resting on one page says nothing about the others. */
const MAX_PAGE_SECONDS = 60;
/** Moving on by up to this many pages is normal reading; more is a jump. */
const NORMAL_STEP = 5;

/**
 * What to do with the open page: count it, ask first because the reader jumped
 * ahead, wait until enough time was spent, or nothing because it is already
 * counted. `spent` has the seconds on each printed page in this sitting.
 */
export function countPage(
  reached: number,
  counted: number,
  spent: ReadonlyMap<number, number>,
) {
  if (reached <= counted) return "nothing";
  if ((spent.get(reached) ?? 0) < PAGE_SECONDS) return "wait";
  const pages = reached - counted;
  if (pages > NORMAL_STEP) return "ask";
  let seconds = 0;
  for (let page = counted + 1; page <= reached; page++)
    seconds += Math.min(MAX_PAGE_SECONDS, spent.get(page) ?? 0);
  return seconds >= pages * PAGE_SECONDS ? "count" : "wait";
}
