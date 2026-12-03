import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/*
 * One consistent set of line-art icons (24×24, 1.6 stroke, round caps).
 * Every shape uses pathLength={1} so the stroke can "draw itself" with CSS
 * (see .line-art in globals.css). Inside a RiseOnView wrapper the lines draw
 * in when scrolled into view; .line-art-float adds a gentle idle movement.
 */
const icons = {
  // Perk steps
  checkIn: (
    <>
      <path
        pathLength={1}
        d="M3 6.5c2.6-1.1 5.3-1 9 1v12c-3.7-2-6.4-2.1-9-1v-12Z"
      />
      <path pathLength={1} d="M12 7.5c3.7-2 6.4-2.1 9-1v6" />
      <path pathLength={1} d="m14.5 17.5 2 2 4-4.5" />
    </>
  ),
  streak: (
    <>
      <path
        pathLength={1}
        d="M12 3c1 3.6 5.5 5.6 5.5 10.2a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4.3 2.6-5.3.3 2 1.2 3.1 2.6 3.6C11 8.8 11.4 6 12 3Z"
      />
      <path
        pathLength={1}
        d="M12 20c-1.6 0-2.6-1.2-2.6-2.6 0-1.5 1.2-2.4 2.1-3.4.4 1.2 3.1 1.9 3.1 3.6 0 1.3-1 2.4-2.6 2.4Z"
      />
    </>
  ),
  badge: (
    <>
      <path pathLength={1} d="M8.5 10 6 3h4l2 4 2-4h4l-2.5 7" />
      <circle pathLength={1} cx="12" cy="15" r="5.5" />
      <path
        pathLength={1}
        d="m12 12.4.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3.9-1.8Z"
      />
    </>
  ),
  reward: (
    <>
      <path pathLength={1} d="M4.5 11h15v9h-15z" />
      <path pathLength={1} d="M3.5 7.5h17V11h-17z" />
      <path pathLength={1} d="M12 7.5V20" />
      <path
        pathLength={1}
        d="M12 7.5C10.4 3.6 6.4 4 7.8 6.6 8.7 8 12 7.5 12 7.5Zm0 0c1.6-3.9 5.6-3.5 4.2-.9C15.3 8 12 7.5 12 7.5Z"
      />
    </>
  ),
  // Benefits
  certificate: (
    <>
      <path pathLength={1} d="M3.5 4.5h17v11h-5" />
      <path pathLength={1} d="M3.5 4.5v11h7" />
      <path pathLength={1} d="M7.5 8.5h9M7.5 11.5h5" />
      <circle pathLength={1} cx="15.5" cy="16" r="2.5" />
      <path pathLength={1} d="m14.2 18.2-.7 3.3 2-1 2 1-.7-3.3" />
    </>
  ),
  pen: (
    <>
      <path
        pathLength={1}
        d="m4 20 1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5 4 20Z"
      />
      <path pathLength={1} d="m13.5 7 3 3" />
      <path pathLength={1} d="M13 20h7" />
    </>
  ),
  ticket: (
    <>
      <path
        pathLength={1}
        d="M3.5 7h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4V7Z"
      />
      <path pathLength={1} d="M14 7.5v2M14 11v2M14 14.5v2" />
    </>
  ),
  tag: (
    <>
      <path
        pathLength={1}
        d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0l-8.5-8.1Z"
      />
      <circle pathLength={1} cx="8" cy="8" r="1.6" />
    </>
  ),
  vote: (
    <>
      <path pathLength={1} d="M4 13.5h16V20H4z" />
      <path pathLength={1} d="M7 13.5V4h10v9.5" />
      <path pathLength={1} d="m9.5 8.7 1.8 1.8 3.4-3.8" />
    </>
  ),
  flag: (
    <>
      <path pathLength={1} d="M5.5 21V3.5" />
      <path pathLength={1} d="M5.5 4h12l-2.5 4.2 2.5 4.3h-12" />
    </>
  ),
  // Circle details
  people: (
    <>
      <circle pathLength={1} cx="9" cy="8" r="3.2" />
      <path pathLength={1} d="M3.5 19.5c.5-3.3 2.7-5.3 5.5-5.3s5 2 5.5 5.3" />
      <path pathLength={1} d="M15.5 5.2a3 3 0 0 1 0 5.6" />
      <path pathLength={1} d="M17.2 14.4c1.9.6 3 2.3 3.3 5.1" />
    </>
  ),
  calendar: (
    <>
      <path pathLength={1} d="M4 6.5h16V20H4z" />
      <path pathLength={1} d="M8 4v4.5M16 4v4.5M4 10.5h16" />
      <path pathLength={1} d="m9.5 15 1.8 1.8 3.4-3.6" />
    </>
  ),
  // Reading path
  openBook: (
    <>
      <path
        pathLength={1}
        d="M3 6.5c2.8-1.3 5.8-1.2 9 .8v12.2c-3.2-2-6.2-2.1-9-.8V6.5Z"
      />
      <path
        pathLength={1}
        d="M21 6.5c-2.8-1.3-5.8-1.2-9 .8v12.2c3.2-2 6.2-2.1 9-.8V6.5Z"
      />
      <path
        pathLength={1}
        d="M6 10.2c1.4-.4 2.7-.2 4 .5M14 10.7c1.3-.7 2.6-.9 4-.5"
      />
    </>
  ),
  chat: (
    <>
      <path
        pathLength={1}
        d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5v-7Z"
      />
      <path pathLength={1} d="M8 8.8h8M8 11.8h5" />
    </>
  ),
  shelf: (
    <>
      <path pathLength={1} d="M3 20.5h18" />
      <path pathLength={1} d="M5 20.5V7h3v13.5M8 20.5V5h3v15.5" />
      <path pathLength={1} d="m13 8.2 2.9-.8 3.4 12.4-2.9.8L13 8.2Z" />
      <path pathLength={1} d="M5 10h3M8 8h3" />
    </>
  ),
  check: (
    <>
      <circle pathLength={1} cx="12" cy="12" r="8.5" />
      <path pathLength={1} d="m8.2 12.3 2.6 2.6 5-5.4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type LineIconName = keyof typeof icons;

export function LineIcon({
  name,
  className,
  float = true,
}: {
  name: LineIconName;
  className?: string;
  /** Gentle idle movement. */
  float?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("line-art", float && "line-art-float", className)}
    >
      {icons[name]}
    </svg>
  );
}
