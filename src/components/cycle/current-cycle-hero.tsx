import { BookCoverImage } from "@/components/books/book-cover-image";
import { AuthorIntro } from "@/components/cycle/author-intro";
import { BookContents } from "@/components/cycle/book-contents";
import { CycleCountdown } from "@/components/cycle/cycle-countdown";
import { ArrowIcon, LinkButton } from "@/components/ui/button";
import type { ReadingCycle } from "@/lib/content-types";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const facts = [
  { key: "dateLabel", label: "Cycle" },
  { key: "durationLabel", label: "Rhythm" },
  { key: "targetLabel", label: "Target" },
] as const;

/** Where the circle is in the weekly plan, from the schedule's "Week n" steps. */
export function cycleProgress(cycle: ReadingCycle) {
  const weeks = cycle.schedule.filter((step) => /^week/i.test(step.label));
  const currentIndex = weeks.findIndex((step) => step.state === "current");
  const done = weeks.filter((step) => step.state === "completed").length;
  const week = currentIndex >= 0 ? currentIndex + 1 : done;
  const current = cycle.schedule.find((step) => step.state === "current");
  return { week, total: weeks.length, percent: weeks.length ? Math.round((week / weeks.length) * 100) : 0, current };
}

export function CurrentCycleHero({
  cycle,
  compact = false,
  showStatusBadge = true,
}: {
  cycle: ReadingCycle;
  compact?: boolean;
  showStatusBadge?: boolean;
}) {
  const { book } = cycle;
  const coverImage = cycle.image ?? book.coverImage;
  const progress = cycleProgress(cycle);
  const knownFacts = facts.filter((fact) => cycle[fact.key]);

  return (
    <article className="cycle-card relative overflow-hidden bg-white">
      <div className="grid items-center sm:grid-cols-[auto_minmax(0,1fr)]">
        {/* Just the book */}
        <div className="flex justify-center px-6 pt-8 sm:py-9 sm:pr-0 sm:pl-9 lg:pl-10">
          <div className={cn("cycle-card-cover relative aspect-[2/3]", compact ? "w-36 sm:w-44 lg:w-52" : "w-40 sm:w-48 lg:w-56")}>
            {coverImage ? (
              <BookCoverImage
                src={coverImage.src}
                alt={coverImage.alt}
                sizes="(min-width: 1024px) 14rem, 12rem"
                className="object-cover"
                preload
                fallback={
                  <div className="bg-cream absolute inset-0 flex flex-col justify-center gap-3 p-5">
                    <p className="font-display text-xl leading-tight">{book.title}</p>
                    <p className="text-ink/65 text-sm">{book.author}</p>
                  </div>
                }
              />
            ) : (
              <div className="bg-cream absolute inset-0 flex flex-col justify-center gap-3 p-5">
                <p className="font-display text-xl leading-tight">{book.title}</p>
                <p className="text-ink/65 text-sm">{book.author}</p>
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col p-6 sm:p-9 lg:p-10">
          <div className="flex flex-wrap items-center gap-2">
            {cycle.genre ? (
              <span className="cycle-card-genre">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
                  <path d="M3 8h14L10 3.5 3 8Zm1.5 1.5v5.5m4-5.5v5.5m3-5.5v5.5m4-5.5v5.5M3 16.5h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Reading in {cycle.genre}
              </span>
            ) : null}
            {showStatusBadge ? (
              <span className="text-ink/70 inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1 text-xs font-semibold">
                <span className="cycle-card-live" aria-hidden="true" />
                {cycle.statusLabel}
              </span>
            ) : (
              <span className="text-ink/60 inline-flex items-center gap-1.5 px-1 text-xs font-semibold">
                <span className="cycle-card-live" aria-hidden="true" />
                Now reading
              </span>
            )}
          </div>

          <h2
            className={cn(
              "font-display mt-5 leading-[1.05] font-semibold tracking-[-0.03em] text-balance",
              compact ? "text-3xl sm:text-4xl lg:text-[2.6rem]" : "text-4xl sm:text-5xl",
            )}
          >
            {book.title}
          </h2>
          <div className="text-ink/60 mt-2 flex flex-wrap items-center gap-x-1.5 text-sm font-medium">
            by{" "}
            {book.authorProfile ? (
              <AuthorIntro name={book.author} profile={book.authorProfile} />
            ) : (
              <span className="text-ink">{book.author}</span>
            )}{" "}
            <span>
              <span className="hidden sm:inline">· </span>
              {cycle.title}
            </span>
          </div>
          <p className="text-ink/72 mt-4 max-w-2xl text-[0.95rem] leading-7">{cycle.shortDescription}</p>

          {knownFacts.length > 0 ? (
          <dl className="mt-6 grid overflow-hidden rounded-2xl border border-black/10 bg-[#fbf8f3] sm:auto-cols-fr sm:grid-flow-col">
            {knownFacts.map((fact, index) => (
              <div key={fact.key} className={cn("px-4 py-3", index > 0 && "border-t border-black/10 sm:border-t-0 sm:border-l")}>
                <dt className="text-ink/45 text-[0.65rem] font-bold tracking-[0.14em] uppercase">{fact.label}</dt>
                <dd className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-sm font-semibold">
                  <span>{cycle[fact.key]}</span>
                  {fact.key === "targetLabel" && book.chapters?.length ? (
                    <BookContents bookTitle={book.title} chapters={book.chapters} />
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
          ) : null}

          {cycle.endDate ? <CycleCountdown startDate={cycle.startDate} endDate={cycle.endDate} /> : null}

          {progress.total > 0 ? (
            <div className="mt-5">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="text-ink/55 font-semibold">Circle progress</span>
                <span className="text-brand-orange-deep font-bold">
                  Week {progress.week} of {progress.total}
                </span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-black/[0.07]"
                role="progressbar"
                aria-label="Circle progress"
                aria-valuemin={0}
                aria-valuemax={progress.total}
                aria-valuenow={progress.week}
                aria-valuetext={`Week ${progress.week} of ${progress.total}`}
              >
                <div className="cycle-card-progress h-full rounded-full" style={{ width: `${progress.percent}%` }} />
              </div>
              {progress.current ? (
                <p className="text-ink/70 mt-3 text-sm leading-6">
                  <span className="text-ink font-semibold">This week:</span> {progress.current.title}{" "}
                  <span className="text-ink/50">({progress.current.readingTarget})</span>
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <LinkButton id="cycle-primary-cta" href={siteConfig.telegramUrl} external>
              Join this cycle <ArrowIcon />
            </LinkButton>
            {compact ? (
              <LinkButton href="/current-cycle" variant="secondary">
                View cycle details
              </LinkButton>
            ) : null}
          </div>
          <p className="text-ink/50 mt-3 text-xs">Prompts and discussions continue on Telegram.</p>
        </div>
      </div>
    </article>
  );
}
