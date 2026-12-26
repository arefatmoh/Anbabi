import type { CSSProperties, ReactNode } from "react";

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

/** Small marks that fly out from (x, y), again and again. */
function Burst({
  x,
  y,
  reach,
  at,
  every = 3.2,
}: {
  x: number;
  y: number;
  reach: number;
  at: number;
  every?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 10 }, (_, index) => {
        const angle = (index / 10) * Math.PI * 2 + 0.3;
        const far = reach * (index % 2 ? 0.78 : 1);
        const style = {
          "--x": `${Math.round(Math.cos(angle) * far)}px`,
          "--y": `${Math.round(Math.sin(angle) * far)}px`,
          "--turn": `${index % 2 ? 200 : -160}deg`,
          animationDelay: `${at + (index % 3) * 60}ms`,
          animationDuration: `${every}s`,
        } as CSSProperties;
        const tone = index % 3 === 1 ? "text-ink" : undefined;
        return (
          <g key={index} className="welcome-bit" style={style}>
            {index % 3 === 0 ? (
              <circle r={7.5} fill="currentColor" stroke="none" />
            ) : index % 3 === 1 ? (
              <path d="M-10 0H10" strokeWidth={8} className={tone} />
            ) : (
              <path d="M-9-9 9-6 6 9-10 7Z" strokeWidth={5} />
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Pages turn and the letters of አንባቢ rise out of the book. */
export function BookDrawing() {
  return (
    <Drawing viewBox="415 0 280 260">
      {["አ", "ን", "ባ", "ቢ"].map((letter, index) => (
        <text
          key={letter}
          x={478 + index * 52}
          y={92}
          textAnchor="middle"
          className={index % 2 ? "welcome-letter text-ink" : "welcome-letter"}
          style={{ animationDelay: `${1500 + index * 450}ms` }}
        >
          {letter}
        </text>
      ))}
      <g className="welcome-hop">
        <Stroke d="M433 98Q500 120 550 115C585 110 610 83 672 73L673 234Q568 213 464 242Q462 165 433 98Z" />
        <Stroke d="M494 142 517 145" at={700} ink width={14} />
        <Stroke d="M486 190 536 183" at={800} ink width={14} />
        <Stroke d="M584 137 607 133" at={900} ink width={14} />
        <Stroke d="M602 167H625" at={1000} ink width={14} />
        <Stroke d="M590 202H605" at={1100} ink width={14} />
        <path
          d="M553 116Q600 92 660 84L661 224Q605 210 559 210Z"
          strokeWidth={9}
          className="welcome-leaf"
        />
        <Stroke d="M553 118 559 210" at={450} />
      </g>
    </Drawing>
  );
}

/** One bubble types, the other answers. */
export function TalkDrawing() {
  return (
    <Drawing viewBox="440 40 270 262">
      <g className="welcome-speak">
        <Stroke d="M465 118Q470 85 505 79L652 65Q664 64 664 76L668 152Q669 168 652 170C600 173 570 174 540 190L482 222Q468 228 469 214Q471 165 465 118Z" />
        {[522, 564, 606].map((x, index) => (
          <circle
            key={x}
            cx={x}
            cy={128 - index * 3}
            r={9}
            className="welcome-dot text-ink"
            style={{ animationDelay: `${900 + index * 160}ms` }}
          />
        ))}
      </g>
      <g className="welcome-speak welcome-answer">
        <Stroke
          d="M582 200 665 212Q688 218 687 236L677 293Q655 262 625 259L580 254Q572 252 575 240Z"
          at={500}
          ink
        />
        <path
          d="M630 250C612 240 612 225 622 224 627 224 630 228 631 231 633 228 637 225 642 227 651 231 645 244 630 250Z"
          fill="currentColor"
          stroke="none"
          className="welcome-heart"
        />
      </g>
    </Drawing>
  );
}

/** Two friends bump into each other, happily. */
export function FriendsDrawing() {
  return (
    <Drawing viewBox="390 40 315 255">
      <Burst x={556} y={172} reach={100} at={1750} every={2.6} />
      <g className="welcome-friend">
        <Stroke d="M445 61C490 70 520 85 535 105C560 145 545 197 485 197C430 197 395 160 427 98" />
        <Eye x={454} y={115} at={600} />
        <Eye x={499} y={125} at={700} />
        <Stroke d="M443 154Q462 178 478 163" at={800} ink />
      </g>
      <g className="welcome-friend welcome-friend-right">
        <Stroke
          d="M612 155C575 170 555 200 562 235C572 275 620 278 645 271C690 255 690 200 654 172"
          at={250}
        />
        <Eye x={596} y={214} at={850} />
        <Eye x={614} y={207} at={950} />
        <Stroke d="M615 239Q637 245 648 225" at={1050} ink />
      </g>
    </Drawing>
  );
}

/** The star leaps, spins and throws confetti. */
export function StarDrawing() {
  return (
    <Drawing viewBox="432 330 270 235">
      <Burst x={572} y={455} reach={150} at={1500} every={2.8} />
      <g className="welcome-leap">
        <Stroke d="M597 352 504 532C585 512 640 455 681 399L565 428C520 436 490 432 462 438C448 446 470 460 535 485Q590 515 623 548Z" />
        <Stroke
          d="M560 434 602 426 608 470 564 498 536 482Z"
          at={700}
          ink
          width={7}
        />
      </g>
    </Drawing>
  );
}
