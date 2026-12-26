"use client";

import { useRef, useState } from "react";
import type { PointerEvent } from "react";

import {
  HIGHLIGHT_UNITS,
  PLAIN_THICKNESS,
  corners,
  highlightColours,
  isOn,
  snapToLine,
  toHighlight,
} from "@/lib/reader/highlight";
import type { Highlight } from "@/lib/reader/highlight";

type Point = { x: number; y: number };

/** Lies over the page: shows its highlights and, while marking, draws new ones. */
export function HighlightLayer({
  page,
  items,
  colour,
  onAdd,
  onRemove,
}: {
  page: number;
  items: [string, Highlight][];
  /** The marker in hand, or null while just reading. */
  colour: number | null;
  onAdd: (highlight: Highlight) => void;
  onRemove: (id: string) => void;
}) {
  const [draft, setDraft] = useState<Highlight | null>(null);
  const stroke = useRef<{ pointer: number; from: Point } | null>(null);

  function pointAt(event: PointerEvent): Point {
    const area = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - area.left) / area.width,
      y: (event.clientY - area.top) / area.height,
    };
  }

  function drop() {
    stroke.current = null;
    setDraft(null);
  }

  function finish(event: PointerEvent<SVGSVGElement>) {
    const active = stroke.current;
    if (!active || active.pointer !== event.pointerId || colour === null)
      return;
    const { from } = active;
    const to = pointAt(event);
    drop();

    if (Math.abs(to.x - from.x) < 0.025) {
      // A tap: remove the highlight on top.
      if (Math.abs(to.y - from.y) > 0.02) return;
      const x = to.x * HIGHLIGHT_UNITS;
      const y = to.y * HIGHLIGHT_UNITS;
      const hit = items.findLast(([, item]) => isOn(item, x, y, 14));
      if (hit) onRemove(hit[0]);
      return;
    }

    const canvas = event.currentTarget.parentElement?.querySelector("canvas");
    const pen = canvas?.getContext("2d");
    if (!canvas || !pen) return;
    onAdd(
      toHighlight(
        page,
        colour,
        snapToLine(from, to, canvas, (x, y, w, h) =>
          pen.getImageData(x, y, w, h),
        ),
      ),
    );
  }

  return (
    <svg
      viewBox={`0 0 ${HIGHLIGHT_UNITS} ${HIGHLIGHT_UNITS}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="reader-highlights"
      data-marking={colour !== null || undefined}
      onPointerDown={(event) => {
        if (colour === null || event.button !== 0) return;
        // A second finger means zooming, not marking.
        if (!event.isPrimary || stroke.current) return drop();
        event.currentTarget.setPointerCapture(event.pointerId);
        stroke.current = { pointer: event.pointerId, from: pointAt(event) };
      }}
      onPointerMove={(event) => {
        const active = stroke.current;
        if (!active || active.pointer !== event.pointerId || colour === null)
          return;
        const to = pointAt(event);
        const [a, b] =
          active.from.x <= to.x ? [active.from, to] : [to, active.from];
        const y = (a.y + b.y) / 2;
        setDraft(
          toHighlight(page, colour, {
            x1: a.x,
            y1: y,
            x2: b.x,
            y2: y,
            thickness: PLAIN_THICKNESS,
          }),
        );
      }}
      onPointerUp={finish}
      onPointerCancel={drop}
    >
      {items.map(([id, item]) => (
        <polygon
          key={id}
          points={corners(item)}
          fill={highlightColours[item[1]]?.value ?? highlightColours[0].value}
        />
      ))}
      {draft ? (
        <polygon
          points={corners(draft)}
          fill={highlightColours[draft[1]]?.value}
          opacity={0.7}
        />
      ) : null}
    </svg>
  );
}
