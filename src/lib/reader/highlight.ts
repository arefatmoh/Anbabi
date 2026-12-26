/**
 * Highlights on a book page. The books are scans, so there are no words to
 * select: a highlight is a slanted bar that follows a printed line.
 */

/** Positions are whole numbers out of this, so a saved highlight stays tiny. */
export const HIGHLIGHT_UNITS = 2000;
/** Enough for a heavily marked book, and safely inside the account's limit. */
export const MAX_HIGHLIGHTS = 3000;

export const highlightColours = [
  { name: "Yellow", value: "#ffe45c" },
  { name: "Green", value: "#b4ec8f" },
  { name: "Pink", value: "#ffb8d4" },
] as const;

/** PDF page, colour, left x, left y, right x, right y, thickness. */
export type Highlight = readonly [
  page: number,
  colour: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
];

/** By id. A removed highlight stays as 0, so other devices remove it too. */
export type Highlights = Record<string, Highlight | 0>;

/** A bar in fractions of the page's width and height. */
export type Bar = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness: number;
};

type Pixels = { data: Uint8ClampedArray; width: number; height: number };

export const PLAIN_THICKNESS = 0.022;
const REACH = 0.05;

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

export function toHighlight(page: number, colour: number, bar: Bar): Highlight {
  const unit = (value: number) =>
    Math.round(clamp(value, 0, 1) * HIGHLIGHT_UNITS);
  return [
    page,
    colour,
    unit(bar.x1),
    unit(bar.y1),
    unit(bar.x2),
    unit(bar.y2),
    unit(bar.thickness),
  ];
}

export function highlightsOn(highlights: Highlights | undefined, page: number) {
  return Object.entries(highlights ?? {}).filter(
    (entry): entry is [string, Highlight] =>
      entry[1] !== 0 && entry[1][0] === page,
  );
}

/** The four corners, for an SVG polygon. */
export function corners([, , x1, y1, x2, y2, thickness]: Highlight) {
  const half = thickness / 2;
  return `${x1},${y1 - half} ${x2},${y2 - half} ${x2},${y2 + half} ${x1},${y1 + half}`;
}

/** Whether a point is on the highlight, or within `slack` of it. */
export function isOn(
  [, , x1, y1, x2, y2, thickness]: Highlight,
  x: number,
  y: number,
  slack: number,
) {
  if (x < x1 - slack || x > x2 + slack) return false;
  const along = x2 === x1 ? 0 : clamp((x - x1) / (x2 - x1), 0, 1);
  return Math.abs(y - (y1 + (y2 - y1) * along)) <= thickness / 2 + slack;
}

/** Whether `cover` hides nearly all of `other`. */
export function covers(cover: Highlight, other: Highlight) {
  const [, , x1, , x2] = other;
  const y = (other[3] + other[5]) / 2;
  return (
    cover[2] <= x1 + 12 &&
    cover[4] >= x2 - 12 &&
    isOn(cover, clamp((x1 + x2) / 2, cover[2], cover[4]), y, 0)
  );
}

/**
 * Moves a finger's rough stroke onto the printed line under it: finds the
 * line's slant, height and the edges of its first and last word. Returns the
 * plain stroke when there is no clear line, such as on a picture.
 */
export function snapToLine(
  from: { x: number; y: number },
  to: { x: number; y: number },
  size: { width: number; height: number },
  readPixels: (x: number, y: number, w: number, h: number) => Pixels,
): Bar {
  const [left, right] = from.x <= to.x ? [from, to] : [to, from];
  const middle = (left.y + right.y) / 2;
  const plain: Bar = {
    x1: left.x,
    y1: middle,
    x2: right.x,
    y2: middle,
    thickness: PLAIN_THICKNESS,
  };

  const { width, height } = size;
  const pad = 0.12 * width;
  const x0 = Math.floor(clamp(left.x * width - pad, 0, width - 1));
  const xEnd = Math.ceil(clamp(right.x * width + pad, x0 + 1, width));
  const y0 = Math.floor(clamp((middle - REACH) * height, 0, height - 1));
  const yEnd = Math.ceil(clamp((middle + REACH) * height, y0 + 1, height));
  const {
    data,
    width: w,
    height: h,
  } = readPixels(x0, y0, xEnd - x0, yEnd - y0);

  const isInk = (x: number, y: number) => {
    if (y < 0 || y >= h) return 0;
    const at = (y * w + x) * 4;
    return data[at] + data[at + 1] + data[at + 2] < 390 ? 1 : 0;
  };
  const start = Math.round(left.x * width - x0);
  const end = Math.round(right.x * width - x0);
  const centre = (start + end) / 2;
  const step = Math.max(1, Math.floor((end - start) / 260));

  // The right slant is the one that separates lines and gaps most sharply.
  let best = { score: 0, slant: 0, rows: [] as number[] };
  for (let slant = -0.06; slant <= 0.0601; slant += 0.005) {
    const rows = new Array<number>(h).fill(0);
    for (let x = Math.max(0, start); x < Math.min(w, end); x += step) {
      const shift = Math.round(slant * (x - centre));
      for (let y = 0; y < h; y++) rows[y] += isInk(x, y + shift);
    }
    let score = 0;
    for (let y = 2; y < h; y++) score += (rows[y] - rows[y - 2]) ** 2;
    score *= 1 - Math.abs(slant) * 2;
    if (score > best.score) best = { score, slant, rows };
  }
  if (!best.score) return plain;

  const { rows, slant } = best;
  const limit = Math.max(...rows) * 0.16;
  const gap = height * 0.003;
  const bands: { top: number; bottom: number }[] = [];
  rows.forEach((ink, y) => {
    if (ink <= limit) return;
    const last = bands.at(-1);
    if (last && y - last.bottom <= gap) last.bottom = y;
    else bands.push({ top: y, bottom: y });
  });
  const finger = middle * height - y0;
  const away = (band: { top: number; bottom: number }) =>
    Math.max(0, band.top - finger, finger - band.bottom);
  const line = bands
    .filter((band) => band.bottom - band.top >= height * 0.006)
    .sort((a, b) => away(a) - away(b))[0];
  if (
    !line ||
    away(line) > height * 0.025 ||
    line.bottom - line.top > height * 0.045
  )
    return plain;

  // Start and stop at whole words.
  const hasInk = (x: number) => {
    const shift = Math.round(slant * (x - centre));
    for (let y = line.top; y <= line.bottom; y++)
      if (isInk(x, y + shift)) return true;
    return false;
  };
  const space = Math.max(3, Math.round(width * 0.011));
  const edge = (from: number, out: 1 | -1) => {
    let x = clamp(from, 0, w - 1);
    // In a space: come back to the nearest letter.
    let back = x;
    while (back > 0 && back < w - 1 && !hasInk(back)) back -= out;
    if (Math.abs(back - x) >= space) return back;
    let blank = 0;
    for (let at = x; at >= 0 && at < w && blank < space; at += out) {
      if (hasInk(at)) {
        blank = 0;
        x = at;
      } else blank++;
    }
    return x;
  };
  const x1 = edge(start, -1);
  const x2 = edge(end, 1);
  if (x2 - x1 < space) return plain;

  const margin = width * 0.004;
  const y = (line.top + line.bottom) / 2 + y0;
  const yAt = (x: number) => clamp((y + slant * (x - centre)) / height, 0, 1);
  return {
    x1: clamp((x1 + x0 - margin) / width, 0, 1),
    y1: yAt(x1),
    x2: clamp((x2 + x0 + margin) / width, 0, 1),
    y2: yAt(x2),
    thickness: Math.max(
      0.014,
      ((line.bottom - line.top) / height) * 1.15 + 0.003,
    ),
  };
}
