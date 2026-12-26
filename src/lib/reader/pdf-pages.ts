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

/** Seconds on a page before it can count as read. */
export const PAGE_SECONDS = 8;
/** Moving on by up to this many pages is normal reading; more is a jump. */
const NORMAL_STEP = 5;

/**
 * What to do once a page has been open long enough: count it, ask first
 * because the reader jumped ahead, or nothing because it is already counted.
 */
export function countPage(reached: number, counted: number) {
  if (reached <= counted) return "nothing";
  return reached - counted <= NORMAL_STEP ? "count" : "ask";
}
