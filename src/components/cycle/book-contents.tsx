import { CycleDialog } from "@/components/cycle/cycle-dialog";
import type { BookChapter } from "@/lib/content-types";

/** A button that opens the book's table of contents. */
export function BookContents({
  bookTitle,
  chapters,
}: {
  bookTitle: string;
  chapters: readonly BookChapter[];
}) {
  return (
    <CycleDialog
      label="Table of contents"
      className="focus-visible:outline-brand-orange text-brand-orange-deep hover:text-ink -my-2.5 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl text-sm font-semibold underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
      trigger={
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="size-4"
          >
            <path
              d="M7.5 5h9m-9 5h9m-9 5h9M3.5 5h.01M3.5 10h.01M3.5 15h.01"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          Table of contents
        </>
      }
    >
      <div lang="am" className="bg-peach px-5 py-6 pr-16 sm:px-7">
        <p className="text-brand-orange-deep text-sm font-bold">ማውጫ</p>
        <h2 className="font-display mt-1 text-2xl leading-tight font-semibold sm:text-3xl">
          {bookTitle}
        </h2>
      </div>
      <ol lang="am" className="px-5 py-3 sm:px-7">
        {chapters.map((chapter) => (
          <li
            key={`${chapter.label}-${chapter.title}`}
            className="grid gap-x-4 border-b border-black/10 py-2.5 text-[0.95rem] leading-6 last:border-0 sm:grid-cols-[6.5rem_minmax(0,1fr)]"
          >
            <span className="text-brand-orange-deep font-semibold">
              {chapter.label}
            </span>
            <span>{chapter.title}</span>
          </li>
        ))}
      </ol>
    </CycleDialog>
  );
}
