import { cn } from "@/lib/utils";

/**
 * The helper's face: a little hardback book (orange spine, page edges and a
 * ribbon bookmark) with a face drawn on its cover in the same orange,
 * round-capped lines as the home-page reader doodles.
 * - Resting: the right reader's face (dot eyes, small lopsided smile), blinking.
 * - Hover/focus of a parent `.helper-face-host`, or `.is-winking`: the left
 *   reader's face (">  <" squint-wink and a wide curved grin).
 */
export function HelperFace({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 72" aria-hidden="true" className={cn("helper-face", className)}>
      {/* Page block peeking out behind the cover */}
      <path
        d="M14 9h40a4 4 0 0 1 4 4v51a4 4 0 0 1-4 4H14Z"
        fill="#f3ede4"
        stroke="rgb(17 17 17 / 14%)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M55.6 14v48M18 66.2h34" stroke="rgb(17 17 17 / 12%)" strokeWidth="1" strokeLinecap="round" />

      {/* Ribbon bookmark */}
      <path d="M43 60v11l2.75-2.4L48.5 71V60Z" fill="#ff5b0b" />

      {/* Front cover with the spine */}
      <rect x="7" y="4" width="47" height="60" rx="5" fill="#ffffff" stroke="rgb(17 17 17 / 14%)" strokeWidth="1.2" />
      <path d="M12 4h4.5v60H12a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5Z" fill="#ff5b0b" />
      <path d="M9.6 12.5h4.4M9.6 55.5h4.4" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />

      <g fill="none" stroke="#ff5b0b" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" transform="translate(3.5 -5)">
        {/* Resting face (right reader) */}
        <g className="helper-face-rest">
          <g className="helper-eyes" fill="#ff5b0b" stroke="none">
            <circle cx="25.5" cy="37" r="3" />
            <circle cx="37.5" cy="35.8" r="3" />
          </g>
          <path d="M29.5 47.5c3.6 3.4 9.4 2.4 12.2-3" />
        </g>

        {/* Winking face (left reader) */}
        <g className="helper-face-wink">
          <path d="m19.5 31.5 6.5 5.2-6.8 2.6" />
          <path d="m44.5 33-6.6 2.6 6.4 3.6" />
          <path d="M21.5 43.5c-.9 7.6 7 12.2 15.4 8.8" />
        </g>
      </g>
    </svg>
  );
}
