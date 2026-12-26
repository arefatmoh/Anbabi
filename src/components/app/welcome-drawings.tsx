import type { ReactNode } from "react";

/** A stroke that draws itself. `at` is its start, in milliseconds. */
function Stroke({
  d,
  at = 0,
  ink = false,
  width = 12,
}: {
  d: string;
  at?: number;
  ink?: boolean;
  width?: number;
}) {
  return (
    <path
      d={d}
      pathLength={1}
      strokeWidth={width}
      className={ink ? "welcome-stroke text-ink" : "welcome-stroke"}
      style={{ animationDelay: `${at}ms` }}
    />
  );
}

function Eye({ x, y, at }: { x: number; y: number; at: number }) {
  return (
    <circle
      cx={x}
      cy={y}
      r={6}
      className="welcome-eye text-ink"
      style={{ animationDelay: `${at}ms, ${at + 1600}ms` }}
    />
  );
}

function Drawing({
  viewBox,
  children,
}: {
  viewBox: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="welcome-drawing text-brand-orange"
    >
      {children}
    </svg>
  );
}

export function BookDrawing() {
  return (
    <Drawing viewBox="415 45 280 215">
      <g className="welcome-float">
        <Stroke d="M433 98Q500 120 550 115C585 110 610 83 672 73L673 234Q568 213 464 242Q462 165 433 98Z" />
        <Stroke d="M553 118 559 210" at={600} />
        <Stroke d="M494 142 517 145" at={900} ink width={14} />
        <Stroke d="M486 190 536 183" at={1050} ink width={14} />
        <Stroke d="M584 137 607 133" at={1200} ink width={14} />
        <Stroke d="M602 167H625" at={1350} ink width={14} />
        <Stroke d="M590 202H605" at={1500} ink width={14} />
      </g>
    </Drawing>
  );
}

export function TalkDrawing() {
  return (
    <Drawing viewBox="445 40 262 275">
      <g className="welcome-float">
        <Stroke d="M465 118Q470 85 505 79L652 65Q664 64 664 76L668 152Q669 168 652 170C600 173 570 174 540 190L482 222Q468 228 469 214Q471 165 465 118Z" />
      </g>
      <g className="welcome-float welcome-float-late">
        <Stroke
          d="M582 200 665 212Q688 218 687 236L677 293Q655 262 625 259L580 254Q572 252 575 240Z"
          at={750}
          ink
        />
      </g>
    </Drawing>
  );
}

export function FriendsDrawing() {
  return (
    <Drawing viewBox="390 40 315 255">
      <g className="welcome-sway">
        <Stroke d="M445 61C490 70 520 85 535 105C560 145 545 197 485 197C430 197 395 160 427 98" />
        <Eye x={454} y={115} at={700} />
        <Eye x={499} y={125} at={800} />
        <Stroke d="M443 154Q462 178 478 163" at={900} ink />
      </g>
      <g className="welcome-sway welcome-sway-back">
        <Stroke
          d="M612 155C575 170 555 200 562 235C572 275 620 278 645 271C690 255 690 200 654 172"
          at={500}
        />
        <Eye x={596} y={214} at={1200} />
        <Eye x={614} y={207} at={1300} />
        <Stroke d="M615 239Q637 245 648 225" at={1400} ink />
      </g>
    </Drawing>
  );
}

export function StarDrawing() {
  return (
    <Drawing viewBox="432 330 270 235">
      <g className="welcome-twinkle">
        <Stroke d="M597 352 504 532C585 512 640 455 681 399L565 428C520 436 490 432 462 438C448 446 470 460 535 485Q590 515 623 548Z" />
        <Stroke
          d="M560 434 602 426 608 470 564 498 536 482Z"
          at={900}
          ink
          width={7}
        />
      </g>
    </Drawing>
  );
}
