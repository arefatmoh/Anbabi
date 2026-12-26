import type { SVGProps } from "react";

export type AppIconName =
  | "home"
  | "library"
  | "cycle"
  | "activities"
  | "profile"
  | "search"
  | "bell"
  | "back"
  | "sidebar"
  | "book"
  | "article"
  | "upload"
  | "check"
  | "install"
  | "close"
  | "clock"
  | "bookmark"
  | "list"
  | "plus"
  | "minus"
  | "marker"
  | "undo"
  | "flame"
  | "star"
  | "text"
  | "globe"
  | "trash";

const paths: Record<AppIconName, string> = {
  home: "M3.5 10.5 12 3.5l8.5 7M5.5 9v11h4.5v-6h4v6h4.5V9",
  library: "M4 4.5h4v15H4zM10 4.5h4v15h-4zM16 5.2l3.7-1 3 14.6-3.7.8z",
  cycle: "M4 7.5h16M8 3.5v4M16 3.5v4M5 5.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1ZM8.5 14l2.2 2.2 4.8-4.7",
  activities: "M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11M12 13v4M8.5 20.5h7M10 17h4",
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.8-3.6 3.8-6 7.5-6s6.7 2.4 7.5 6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20.5 20.5l-4.6-4.6",
  bell: "M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2H4.5l1.5-2ZM10 20.5a2.2 2.2 0 0 0 4 0",
  back: "M14.5 5.5 8 12l6.5 6.5",
  sidebar: "M4 5h16v14H4zM9.5 5v14",
  book: "M5 4.5h10.5A2.5 2.5 0 0 1 18 7v13H7.5A2.5 2.5 0 0 1 5 17.5v-13ZM5 17.5A2.5 2.5 0 0 1 7.5 15H18",
  article: "M6 3.5h9l4 4v13H6zM14.5 3.5v4.5H19M9 12h7M9 15.5h7",
  upload: "M12 15.5V4.5M7.5 9 12 4.5 16.5 9M4.5 15.5v4h15v-4",
  check: "m5 12.5 4.5 4.5L19 7.5",
  install: "M12 3.5v11M7.5 10 12 14.5 16.5 10M5 20.5h14",
  close: "m6 6 12 12M18 6 6 18",
  bookmark: "M7 4.5h10v15.5l-5-3.8-5 3.8V4.5Z",
  list: "M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01",
  plus: "M12 5.5v13M5.5 12h13",
  marker: "m14.5 4 5.5 5.5-8.5 8.5H6v-5.5L14.5 4ZM11.5 7l5.5 5.5M4 21h16",
  undo: "M8.5 5 4.5 9l4 4M4.5 9H14a5.25 5.25 0 0 1 0 10.5H9",
  minus: "M5.5 12h13",
  clock: "M12 7v5l3.5 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  flame: "M12 21c-3.6 0-6-2.4-6-5.6 0-3.4 2.6-5.2 3.4-8.4.9 1.6 1.6 2.4 2.6 3 .3-2.3 1.4-4.6 3.4-6.5.2 3 2.6 5.3 2.6 9.6 0 4.6-2.4 7.9-6 7.9Z",
  star: "m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8L12 3.5Z",
  text: "M4.5 6.5v-2h11v2M10 4.5v15M7.5 19.5h5M14.5 12.5v-1.5h6v1.5M17.5 11v8.5M16 19.5h3",
  globe: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM3.5 12h17M12 3.5c2.3 2.3 3.4 5.1 3.4 8.5s-1.1 6.2-3.4 8.5c-2.3-2.3-3.4-5.1-3.4-8.5S9.7 5.8 12 3.5Z",
  trash: "M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5",
};

export function AppIcon({
  name,
  className = "size-5",
  ...props
}: { name: AppIconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}
