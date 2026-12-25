import type { BookChapter } from "@/lib/content-types";

/** The book's table of contents, folded until a reader opens it. */
export function BookContents({
  chapters,
  open = false,
}: {
  chapters: readonly BookChapter[];
  open?: boolean;
}) {
  return (
    <details
      open={open}
      className="group mt-5 rounded-2xl border border-black/10 bg-[#fbf8f3]"
    >
      <summary className="focus-visible:outline-brand-orange flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
        <span>
          Table of contents <span lang="am">· ማውጫ</span>
        </span>
        <span className="text-ink/60 flex shrink-0 items-center gap-2 text-xs whitespace-nowrap">
          {chapters.length} chapters
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          >
            <path
              d="m5 7.5 5 5 5-5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </summary>
      <ol lang="am" className="border-t border-black/10 px-4 py-1">
        {chapters.map((chapter) => (
          <li
            key={chapter.label}
            className="grid gap-x-4 border-b border-black/5 py-2.5 text-sm leading-6 last:border-0 sm:grid-cols-[6.5rem_minmax(0,1fr)]"
          >
            <span className="text-brand-orange-deep font-semibold">
              {chapter.label}
            </span>
            <span>{chapter.title}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}
