import { cn } from "@/lib/utils";

/**
 * A map pin with a dashed trail that winds to a star: the pin bobs and
 * pulses, the trail keeps drawing itself, and the star twinkles.
 * Decorative only. Motion stops for visitors who prefer reduced motion.
 */
export function ReadingPathMap({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 150"
      aria-hidden="true"
      focusable="false"
      className={cn("reading-path-map", className)}
    >
      {/* The trail from the pin to the star */}
      <path
        className="reading-path-trail"
        d="M44 62c4 18 30 16 40 26 10 10-20 22-26 34-5 11 18 14 34 9 16-5 34-16 52-10 14 5 24 12 34 10"
        fill="none"
        stroke="#5b4c43"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="9 9"
      />
      {/* Star at the end */}
      <path
        className="reading-path-star"
        d="M190 104l5.4 11 12.1 1.8-8.8 8.5 2.1 12-10.8-5.7-10.8 5.7 2.1-12-8.8-8.5 12.1-1.8z"
        fill="#6b5d54"
      />
      {/* Pin with a soft pulse where it lands */}
      <ellipse
        className="reading-path-pulse"
        cx="40"
        cy="62"
        rx="12"
        ry="4"
        fill="#f97316"
      />
      <g className="reading-path-pin">
        <path
          d="M40 60c-2-7-16-17-16-30a16 16 0 0 1 32 0c0 13-14 23-16 30z"
          fill="#fb923c"
          stroke="#c2410c"
          strokeWidth="2"
        />
        <circle
          cx="40"
          cy="30"
          r="6.5"
          fill="#fef3c7"
          stroke="#c2410c"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
}
