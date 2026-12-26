"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, ReactNode, TouchEvent } from "react";

import { AppIcon } from "@/components/app/app-icons";
import { HighlightLayer } from "@/components/app/highlight-layer";
import { ReaderFrame } from "@/components/app/reader-frame";
import { highlightColours, highlightsOn } from "@/lib/reader/highlight";
import type { Highlight } from "@/lib/reader/highlight";
import { openPdf, pdfProblem } from "@/lib/reader/pdf";
import type { PDFDocumentProxy } from "@/lib/reader/pdf";
import { toBookPage, toPdfPage } from "@/lib/reader/pdf-pages";
import type { PageMap } from "@/lib/reader/pdf-pages";
import { readerActions, useReaderState } from "@/lib/reader/store";
import { trackReading } from "@/lib/reader/timer";
import { cn } from "@/lib/utils";

const ZOOMS = [1, 1.5, 2, 3];
/** Phones run out of memory with bigger pages. */
const MAX_PIXELS = 9_000_000;
/** A full page of dense text can take minutes without a touch. */
const IDLE_MS = 300_000;

type Heading = { title: string; page: number; level: number };

async function readContents(pdf: PDFDocumentProxy): Promise<Heading[]> {
  const headings: Heading[] = [];
  type Items = NonNullable<Awaited<ReturnType<typeof pdf.getOutline>>>;
  async function add(items: Items, level: number) {
    for (const item of items) {
      if (headings.length >= 300) return;
      try {
        const dest =
          typeof item.dest === "string"
            ? await pdf.getDestination(item.dest)
            : item.dest;
        const target: unknown = dest?.[0];
        if (target !== undefined && target !== null) {
          const index =
            typeof target === "number"
              ? target
              : await pdf.getPageIndex(
                  target as Parameters<typeof pdf.getPageIndex>[0],
                );
          headings.push({ title: item.title, page: index + 1, level });
        }
      } catch {
        // A broken link inside the PDF: leave this heading out.
      }
      if (level < 2 && item.items?.length)
        await add(item.items as Items, level + 1);
    }
  }
  await add((await pdf.getOutline()) ?? [], 0);
  return headings;
}

async function drawPage(
  pdf: PDFDocumentProxy,
  number: number,
  box: { width: number; height: number },
  zoom: number,
) {
  const page = await pdf.getPage(number);
  const natural = page.getViewport({ scale: 1 });
  const scale =
    Math.min(box.width / natural.width, box.height / natural.height) * zoom;
  const width = natural.width * scale;
  const height = natural.height * scale;
  const sharpness = Math.min(
    window.devicePixelRatio || 1,
    2,
    Math.sqrt(MAX_PIXELS / (width * height)),
  );
  const canvas = document.createElement("canvas");
  const viewport = page.getViewport({ scale: scale * sharpness });
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.setAttribute("aria-hidden", "true");
  await page.render({ canvas, viewport }).promise;
  return canvas;
}

const round =
  "focus-visible:outline-brand-orange inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-[var(--reader-line)] focus-visible:outline-3 disabled:opacity-35";

export type PdfBookProps = {
  /** Where the place and bookmarks are saved. */
  id: string;
  title: string;
  data: Blob;
  backHref: string;
  backLabel: string;
  firstPage?: number;
  bookPages?: number;
  /** The page to open first, when no place is saved. */
  start?: (map: PageMap) => number;
  /** Called while reading, with the seconds just spent on this page. */
  onRead: (
    page: number,
    map: PageMap,
    seconds: number,
    leaving: boolean,
  ) => void;
  notice?: ReactNode;
  /** A few words about a page, shown under its number. */
  status?: { page: number; text: string };
};

/** Reads a PDF one page at a time, by swipe, tap, key or slider. */
export function PdfBook(props: PdfBookProps) {
  const { data } = props;
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let left = false;
    let opened: PDFDocumentProxy | null = null;
    openPdf(data)
      .then((document) => {
        opened = document;
        if (left) void document.loadingTask.destroy();
        else setPdf(document);
      })
      .catch((error: unknown) => {
        if (!left) setProblem(pdfProblem(error));
      });
    return () => {
      left = true;
      void opened?.loadingTask.destroy();
    };
  }, [data]);

  if (pdf) return <OpenBook {...props} pdf={pdf} />;
  return (
    <ReaderFrame
      fill
      textSizes={false}
      title={props.title}
      backHref={props.backHref}
      backLabel={props.backLabel}
      progress={0}
    >
      <p
        role={problem ? "alert" : "status"}
        className="m-auto max-w-sm px-6 text-center"
      >
        {problem ?? "Opening the book…"}
      </p>
    </ReaderFrame>
  );
}

function OpenBook({
  id,
  title,
  pdf,
  backHref,
  backLabel,
  firstPage = 1,
  bookPages,
  start,
  onRead,
  notice,
  status,
}: PdfBookProps & { pdf: PDFDocumentProxy }) {
  const place = useReaderState().places[id];
  const [map] = useState<PageMap>(() => ({
    pdfPages: pdf.numPages,
    firstPage,
    bookPages: bookPages ?? Math.max(1, pdf.numPages - firstPage + 1),
  }));
  const [page, setPage] = useState(() =>
    Math.min(pdf.numPages, Math.max(1, start?.(map) ?? place?.page ?? 1)),
  );
  const [zoom, setZoom] = useState(1);
  const [bars, setBars] = useState(true);
  const [box, setBox] = useState<{ width: number; height: number } | null>(
    null,
  );
  const [text, setText] = useState("");
  const [drawError, setDrawError] = useState(false);
  /** The page on screen, a moment behind `page` while the next one is drawn. */
  const [drawnPage, setDrawnPage] = useState(0);
  const [marking, setMarking] = useState(false);
  const [colour, setColour] = useState(0);
  const [steps, setSteps] = useState<
    { key: string; removed?: Highlight; page: number }[]
  >([]);
  const [full, setFull] = useState(false);
  const [contents, setContents] = useState<Heading[]>([]);

  const stage = useRef<HTMLDivElement>(null);
  const leaf = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const drawn = useRef(new Map<string, Promise<HTMLCanvasElement>>());
  const shown = useRef(page);
  const touch = useRef<{
    x: number;
    y: number;
    /** An enlarged page turns only when it can't move any further. */
    atLeft: boolean;
    atRight: boolean;
  } | null>(null);
  const reading = useRef({ page, onRead });

  const marks = Object.entries(place?.marks ?? {})
    .filter(([, mark]) => !mark.removed)
    .map(([number, mark]) => ({ page: Number(number), note: mark.note }))
    .sort((a, b) => a.page - b.page);
  const mark = marks.find((item) => item.page === page);
  const onPage = highlightsOn(place?.highlights, drawnPage);

  function addHighlight(highlight: Highlight) {
    const added = readerActions.addHighlight(id, highlight);
    setFull(!added);
    if (added) setSteps([...steps, { key: added, page: highlight[0] }]);
  }

  function removeHighlight(key: string) {
    const removed = place?.highlights?.[key];
    if (!removed) return;
    readerActions.removeHighlight(id, key);
    setSteps([...steps, { key, removed, page: removed[0] }]);
  }

  function undo() {
    const last = steps.at(-1);
    if (!last) return;
    const rest = steps.slice(0, -1);
    if (last.removed) {
      // It comes back under a new id, which earlier steps must know.
      const key = readerActions.addHighlight(id, last.removed);
      setSteps(
        rest.map((step) =>
          key && step.key === last.key ? { ...step, key } : step,
        ),
      );
    } else {
      readerActions.removeHighlight(id, last.key);
      setSteps(rest);
    }
    if (last.page !== page) go(last.page);
  }

  function label(pdfPage: number) {
    const printed = toBookPage(pdfPage, map);
    return printed > 0 ? `Page ${printed}` : `Opening page ${pdfPage}`;
  }

  function go(next: number) {
    setPage(Math.min(map.pdfPages, Math.max(1, next)));
    stage.current?.scrollTo({ top: 0, left: 0 });
  }

  useEffect(() => {
    reading.current = { page, onRead };
  }, [page, onRead]);

  useEffect(
    () =>
      trackReading((seconds, leaving) => {
        const now = reading.current;
        now.onRead(now.page, map, seconds, leaving);
      }, IDLE_MS),
    [map],
  );

  // Flicking through pages should not save every one of them.
  useEffect(() => {
    const timer = window.setTimeout(
      () => readerActions.setPlace(id, page),
      700,
    );
    return () => window.clearTimeout(timer);
  }, [id, page]);

  useEffect(() => {
    let left = false;
    readContents(pdf)
      .then((items) => {
        if (!left) setContents(items);
      })
      .catch(() => {});
    return () => {
      left = true;
    };
  }, [pdf]);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let timer: number | undefined;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const { offsetWidth: width, offsetHeight: height } = element;
        if (width && height)
          setBox((old) =>
            old?.width === width && old.height === height
              ? old
              : { width, height },
          );
      }, 60);
    });
    observer.observe(element);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!box) return;
    let left = false;
    const pages = drawn.current;
    const size = `${box.width}x${box.height}@${zoom}`;
    function draw(number: number) {
      const key = `${number}:${size}`;
      let canvas = pages.get(key);
      if (!canvas) {
        canvas = drawPage(pdf, number, box!, zoom);
        canvas.catch(() => pages.delete(key));
        pages.set(key, canvas);
      }
      return canvas;
    }
    async function show() {
      // Skip pages the reader only flicks past.
      await new Promise((resolve) => window.setTimeout(resolve, 40));
      if (left) return;
      const canvas = await draw(page);
      if (left || !holder.current) return;
      setDrawError(false);
      setDrawnPage(page);
      holder.current.replaceChildren(canvas);
      const forward = Math.sign(page - shown.current);
      shown.current = page;
      if (
        forward &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        leaf.current?.animate?.(
          [
            { transform: `translateX(${forward * 28}px)`, opacity: 0.35 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 170, easing: "ease-out" },
        );
      const words = await (await pdf.getPage(page)).getTextContent();
      if (left) return;
      setText(
        words.items
          .map((item) =>
            "str" in item ? item.str + (item.hasEOL ? " " : "") : "",
          )
          .join(""),
      );
      // Keep only the neighbours, ready for the next swipe.
      const near = [page + 1, page - 1].filter(
        (number) => number >= 1 && number <= pdf.numPages,
      );
      const keep = new Set(
        [page, ...near].map((number) => `${number}:${size}`),
      );
      for (const key of [...pages.keys()])
        if (!keep.has(key)) pages.delete(key);
      if (zoom === 1)
        for (const number of near) {
          if (left) return;
          await draw(number).catch(() => {});
        }
    }
    show().catch(() => {
      if (!left) setDrawError(true);
    });
    return () => {
      left = true;
    };
  }, [pdf, page, box, zoom]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        sheet.current?.open ||
        (event.target instanceof Element &&
          event.target.closest("input, textarea, select, [role=dialog]"))
      )
        return;
      const step =
        event.key === "ArrowRight" || event.key === "PageDown"
          ? 1
          : event.key === "ArrowLeft" || event.key === "PageUp"
            ? -1
            : 0;
      if (!step) return;
      event.preventDefault();
      setPage((now) => Math.min(pdf.numPages, Math.max(1, now + step)));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pdf]);

  function onTouchEnd(event: TouchEvent) {
    const from = touch.current;
    touch.current = null;
    const pinched = (window.visualViewport?.scale ?? 1) > 1.05;
    if (!from || marking || pinched) return;
    const { clientX, clientY } = event.changedTouches[0];
    const across = clientX - from.x;
    if (
      Math.abs(across) <= 45 ||
      Math.abs(across) <= Math.abs(clientY - from.y)
    )
      return;
    if (across < 0 && from.atRight) go(page + 1);
    else if (across > 0 && from.atLeft) go(page - 1);
  }

  const zoomStep = ZOOMS.indexOf(zoom);

  const counts = new Map<number, number>();
  for (const item of Object.values(place?.highlights ?? {}))
    if (item) counts.set(item[0], (counts.get(item[0]) ?? 0) + 1);
  const highlightedPages = [...counts].sort(([a], [b]) => a - b);

  return (
    <ReaderFrame
      fill
      textSizes={false}
      title={title}
      backHref={backHref}
      backLabel={backLabel}
      progress={page / map.pdfPages}
      barHidden={!bars}
      actions={
        <>
          <button
            type="button"
            className={round}
            aria-pressed={Boolean(mark)}
            aria-label={mark ? "Remove bookmark" : "Bookmark this page"}
            onClick={() =>
              readerActions.setBookmark(id, page, mark ? null : "")
            }
          >
            <AppIcon
              name="bookmark"
              className={cn(
                "size-6",
                mark && "text-brand-orange fill-brand-orange",
              )}
            />
          </button>
          <button
            type="button"
            className={round}
            aria-label="Contents, bookmarks and notes"
            onClick={() => sheet.current?.showModal()}
          >
            <AppIcon name="list" className="size-6" />
          </button>
        </>
      }
    >
      <div
        ref={stage}
        className={cn(
          // Quick taps turn pages, so they must not zoom the screen.
          "relative min-h-0 flex-1 touch-manipulation overscroll-contain",
          zoom > 1 ? "overflow-auto" : "overflow-hidden",
        )}
        onTouchStart={(event) => {
          const { scrollLeft, clientWidth, scrollWidth } = event.currentTarget;
          touch.current =
            event.touches.length === 1
              ? {
                  x: event.touches[0].clientX,
                  y: event.touches[0].clientY,
                  atLeft: scrollLeft <= 2,
                  atRight: scrollLeft + clientWidth >= scrollWidth - 2,
                }
              : null;
        }}
        onTouchEnd={onTouchEnd}
        onClick={(event) => {
          if (marking) return;
          const area = event.currentTarget.getBoundingClientRect();
          const across = (event.clientX - area.left) / area.width;
          if (zoom === 1 && across < 0.28) go(page - 1);
          else if (zoom === 1 && across > 0.72) go(page + 1);
          else setBars((visible) => !visible);
        }}
      >
        <div className="reader-sheet grid min-h-full min-w-fit place-items-center">
          <div ref={leaf} className="relative isolate">
            <div ref={holder} />
            <HighlightLayer
              page={drawnPage}
              items={onPage}
              colour={marking && drawnPage === page ? colour : null}
              onAdd={addHighlight}
              onRemove={removeHighlight}
            />
          </div>
        </div>
        {marking && (full || steps.length === 0) ? (
          <p
            role="status"
            className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-fit max-w-[90%] rounded-full bg-black/80 px-4 py-2 text-center text-sm font-semibold text-white"
          >
            {full
              ? "No room for more highlights. Remove some first."
              : "Drag across a line. Tap a highlight to remove it."}
          </p>
        ) : null}
        {!drawnPage && !drawError ? (
          <p role="status" className="absolute inset-0 grid place-items-center">
            Opening the book…
          </p>
        ) : null}
        {drawError ? (
          <p
            role="alert"
            className="absolute inset-0 grid place-items-center p-6 text-center"
          >
            This page could not be shown. Go to another page and back.
          </p>
        ) : null}
        <p className="sr-only">{text}</p>
      </div>

      {notice}

      <div
        className={cn(
          "border-t border-[var(--reader-line)] px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] sm:px-4",
          !bars && "hidden",
        )}
      >
        <div className="mx-auto flex max-w-3xl items-center gap-1">
          <button
            type="button"
            className={round}
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => go(page - 1)}
          >
            <AppIcon name="back" className="size-6" />
          </button>
          <input
            type="range"
            min={1}
            max={map.pdfPages}
            value={page}
            onChange={(event) => go(Number(event.target.value))}
            aria-label="Go to page"
            aria-valuetext={label(page)}
            className="reader-slider h-11 min-w-0 flex-1"
          />
          <button
            type="button"
            className={round}
            aria-label="Next page"
            disabled={page >= map.pdfPages}
            onClick={() => go(page + 1)}
          >
            <AppIcon name="back" className="size-6 rotate-180" />
          </button>
        </div>
        {marking ? (
          <div
            role="group"
            aria-label="Highlighter"
            className="mx-auto flex max-w-3xl items-center justify-between"
          >
            <div className="flex">
              {highlightColours.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  className={round}
                  aria-label={`${item.name} marker`}
                  aria-pressed={colour === index}
                  onClick={() => setColour(index)}
                >
                  <span
                    className={cn(
                      "size-7 rounded-full border border-black/15",
                      colour === index &&
                        "ring-2 ring-[var(--reader-fg)] ring-offset-2 ring-offset-[var(--reader-bg)]",
                    )}
                    style={{ background: item.value }}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                className={round}
                aria-label="Undo"
                disabled={steps.length === 0}
                onClick={undo}
              >
                <AppIcon name="undo" className="size-6" />
              </button>
              <button
                type="button"
                className="bg-brand-orange-deep focus-visible:outline-brand-orange min-h-10 rounded-full px-5 text-sm font-bold text-white focus-visible:outline-3 focus-visible:outline-offset-2"
                onClick={() => {
                  setMarking(false);
                  setSteps([]);
                  setFull(false);
                }}
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-1 pl-3">
            <div className="min-w-0 text-sm leading-5 font-semibold tabular-nums">
              <p aria-live="polite">
                {label(page)}
                <span className="text-[var(--reader-muted)]">
                  {toBookPage(page, map) > 0 ? ` of ${map.bookPages}` : ""}
                </span>
              </p>
              {status ? (
                <p
                  data-counting
                  className="min-h-4 text-xs leading-4 text-[var(--reader-muted)]"
                >
                  {status.page === page ? status.text : ""}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              className={round}
              aria-label="Highlight"
              title="Highlight"
              onClick={() => setMarking(true)}
            >
              <AppIcon name="marker" className="size-6" />
            </button>
            <div className="flex items-center">
              <button
                type="button"
                className={round}
                aria-label="Make the page smaller"
                disabled={zoomStep === 0}
                onClick={() => setZoom(ZOOMS[zoomStep - 1])}
              >
                <AppIcon name="minus" />
              </button>
              <span className="w-12 text-center text-sm font-semibold tabular-nums">
                {zoom * 100}%
              </span>
              <button
                type="button"
                className={round}
                aria-label="Make the page bigger"
                disabled={zoomStep === ZOOMS.length - 1}
                onClick={() => setZoom(ZOOMS[zoomStep + 1])}
              >
                <AppIcon name="plus" />
              </button>
            </div>
          </div>
        )}
      </div>

      <dialog
        ref={sheet}
        aria-label="Contents, bookmarks and notes"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-[var(--reader-bg)] p-0 text-[var(--reader-fg)] backdrop:bg-black/45 sm:inset-y-0 sm:right-0 sm:left-auto sm:h-dvh sm:max-h-none sm:max-w-sm sm:rounded-none"
      >
        <BookSheet
          key={page}
          page={page}
          map={map}
          label={label}
          note={mark?.note ?? ""}
          marks={marks}
          highlights={highlightedPages}
          contents={contents}
          onNote={(note) => readerActions.setBookmark(id, page, note)}
          onRemove={(number) => readerActions.setBookmark(id, number, null)}
          onGo={(number) => {
            sheet.current?.close();
            go(number);
          }}
          onClose={() => sheet.current?.close()}
        />
      </dialog>
    </ReaderFrame>
  );
}

function BookSheet({
  page,
  map,
  label,
  note,
  marks,
  highlights,
  contents,
  onNote,
  onRemove,
  onGo,
  onClose,
}: {
  page: number;
  map: PageMap;
  label: (page: number) => string;
  note: string;
  marks: { page: number; note: string }[];
  /** Pages with highlights, and how many. */
  highlights: [page: number, count: number][];
  contents: Heading[];
  onNote: (note: string) => void;
  onRemove: (page: number) => void;
  onGo: (page: number) => void;
  onClose: () => void;
}) {
  const fieldId = useId();
  const [draft, setDraft] = useState(note);
  const [target, setTarget] = useState("");
  const heading = "font-display text-xl";
  const field =
    "w-full rounded-xl border border-[var(--reader-line)] bg-transparent px-3 py-2 text-base";
  const action =
    "bg-brand-orange hover:bg-brand-orange-deep min-h-11 rounded-full px-5 text-sm font-bold text-white disabled:opacity-45";
  const number = Number(target);
  const valid =
    Number.isInteger(number) && number >= 1 && number <= map.bookPages;

  function jump(event: FormEvent) {
    event.preventDefault();
    if (valid) onGo(toPdfPage(number, map));
  }

  return (
    <div className="grid gap-6 p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl">Your book</h2>
        <button
          type="button"
          className={round}
          aria-label="Close"
          onClick={onClose}
        >
          <AppIcon name="close" className="size-6" />
        </button>
      </div>

      <form onSubmit={jump} className="grid gap-1.5">
        <label htmlFor={`${fieldId}-go`} className="text-sm font-semibold">
          Go to page
        </label>
        <div className="flex gap-2">
          <input
            id={`${fieldId}-go`}
            type="number"
            inputMode="numeric"
            min={1}
            max={map.bookPages}
            placeholder={`1 to ${map.bookPages}`}
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            className={field}
          />
          <button className={action} disabled={!valid}>
            Go
          </button>
        </div>
      </form>

      <form
        className="grid gap-1.5"
        onSubmit={(event) => {
          event.preventDefault();
          onNote(draft.trim());
          onClose();
        }}
      >
        <label htmlFor={`${fieldId}-note`} className="text-sm font-semibold">
          Note on {label(page).toLowerCase()}
        </label>
        <textarea
          id={`${fieldId}-note`}
          rows={3}
          maxLength={500}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="A thought to bring to the discussion"
          className={field}
        />
        <div>
          <button className={action} disabled={draft.trim() === note}>
            Save note
          </button>
        </div>
      </form>

      <section className="grid gap-2">
        <h3 className={heading}>Bookmarks and notes</h3>
        {marks.length === 0 ? (
          <p className="text-sm text-[var(--reader-muted)]">
            Tap the bookmark at the top to keep a page.
          </p>
        ) : (
          <ul className="grid gap-1">
            {marks.map((item) => (
              <li key={item.page} className="flex items-start gap-1">
                <button
                  type="button"
                  onClick={() => onGo(item.page)}
                  className="min-h-11 min-w-0 flex-1 rounded-xl px-3 py-2 text-left text-sm hover:bg-[var(--reader-line)]"
                >
                  <span className="font-bold">{label(item.page)}</span>
                  {item.note ? (
                    <span className="mt-0.5 block break-words whitespace-pre-line text-[var(--reader-muted)]">
                      {item.note}
                    </span>
                  ) : null}
                </button>
                <button
                  type="button"
                  className={round}
                  aria-label={`Remove bookmark on ${label(item.page).toLowerCase()}`}
                  onClick={() => onRemove(item.page)}
                >
                  <AppIcon name="trash" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-2">
        <h3 className={heading}>Highlights</h3>
        {highlights.length === 0 ? (
          <p className="text-sm text-[var(--reader-muted)]">
            Tap the marker below the page, then drag across a line.
          </p>
        ) : (
          <ul className="grid gap-1">
            {highlights.map(([number, count]) => (
              <li key={number}>
                <button
                  type="button"
                  onClick={() => onGo(number)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-[var(--reader-line)]"
                >
                  <span className="font-bold">{label(number)}</span>
                  <span className="text-[var(--reader-muted)]">
                    {count === 1 ? "1 highlight" : `${count} highlights`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {contents.length > 0 ? (
        <section className="grid gap-2">
          <h3 className={heading}>Contents</h3>
          <ul>
            {contents.map((item, index) => (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => onGo(item.page)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-[var(--reader-line)]"
                  style={{ paddingLeft: `${0.75 + item.level}rem` }}
                >
                  <span className="min-w-0 break-words">{item.title}</span>
                  <span className="text-[var(--reader-muted)] tabular-nums">
                    {toBookPage(item.page, map) || ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
