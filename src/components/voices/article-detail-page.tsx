import Image from "next/image";
import Link from "next/link";

import { BookCoverPlaceholder } from "@/components/cycle/book-cover-placeholder";
import { ClimateReflection } from "@/components/voices/climate-reflection";
import { LinkButton } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { DecorativeAsset } from "@/components/ui/doodle-decoration";
import { PaperPanel } from "@/components/ui/paper-panel";
import { ReactionBar } from "@/components/ui/reaction-bar";
import { ReadAloudControls } from "@/components/ui/read-aloud-controls";
import { assets } from "@/lib/assets";
import type { MockBook, MockVoice, ReadingCycle } from "@/lib/content-types";
import { siteConfig } from "@/lib/site";

const coverAssets = {
  voices: assets.illustrations.voicesFromCircle,
  notebook: assets.illustrations.writingReflection,
  reader: assets.illustrations.singleReader,
} as const;

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <path
        d="M20.5 4.7 3.8 11.1c-1.1.4-1.1 1.9.1 2.2l4.2 1.2 1.6 4.9c.3 1 1.6 1.2 2.2.4l2.4-3.1 4.3 3.2c.9.7 2.2.2 2.4-.9l2.2-12.7c.2-1.1-.9-2-2-1.6Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="m8.3 14.4 8.5-5.3-6.7 7.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EmailIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <path
        d="M4.5 6.5h15v11h-15v-11Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="m5.2 7.2 6.8 5.5 6.8-5.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShareActions({ article }: { article: MockVoice }) {
  const url = `${siteConfig.siteUrl}/voices/${article.slug}`;
  const telegram = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(article.title)}`;
  const email = `mailto:?subject=${encodeURIComponent(article.title)}&body=${encodeURIComponent(url)}`;

  return (
    <div
      className="flex flex-wrap items-center gap-3"
      aria-label="Share article"
    >
      <span className="text-sm font-bold">Share</span>
      <a
        href={telegram}
        target="_blank"
        rel="noreferrer"
        aria-label="Share on Telegram"
        className="border-ink/15 focus-visible:outline-brand-orange hover:bg-cream text-ink inline-flex size-11 items-center justify-center rounded-full border transition focus-visible:outline-3 focus-visible:outline-offset-2"
      >
        <TelegramIcon className="size-5" />
      </a>
      <a
        href={email}
        aria-label="Share by email"
        className="border-ink/15 focus-visible:outline-brand-orange hover:bg-cream text-ink inline-flex size-11 items-center justify-center rounded-full border transition focus-visible:outline-3 focus-visible:outline-offset-2"
      >
        <EmailIcon className="size-5" />
      </a>
    </div>
  );
}

export function ArticleDetailPage({
  article,
  currentCycle,
  relatedBook,
  relatedVoices,
}: {
  article: MockVoice;
  currentCycle: ReadingCycle;
  relatedBook: MockBook | null;
  relatedVoices: readonly MockVoice[];
}) {
  const isClimateStory =
    article.slug === "reading-one-book-changed-how-i-see-climate-anxiety";
  const articleReadAloudText = article.sections
    .flatMap((section) => [
      section.heading,
      ...section.paragraphs,
      section.pullQuote,
    ])
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <article>
        <div className="bg-white pt-6 pb-4 sm:pt-8 sm:pb-5">
          <Container>
            <header className="mx-auto max-w-[760px]">
              <Link
                href="/voices"
                className="inline-flex min-h-11 items-center text-sm font-semibold hover:underline"
              >
                ← Back to Voices
              </Link>
              <p className="text-brand-orange-deep mt-5 text-sm font-bold">
                {article.section === "letters"
                  ? "Dear Young Reader"
                  : "Youth Voices"}
                <span aria-hidden="true"> · </span>
                {article.category}
              </p>
              <h1 className="font-display mt-3 text-[clamp(2.35rem,5vw,4.5rem)] leading-[1.02] font-semibold tracking-tight">
                {article.title}
              </h1>
              <p className="text-ink/70 mt-5 text-lg leading-relaxed sm:text-xl">
                {article.subtitle}
              </p>
              <div className="border-ink/15 mt-6 flex flex-wrap items-center justify-between gap-4 border-y py-4">
                <div className="text-ink/65 text-sm">
                  <p className="text-ink font-bold">{article.author}</p>
                  <p className="mt-1">
                    {article.publishedLabel} · {article.readingTime}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <ShareActions article={article} />
                  <ReadAloudControls
                    title={article.title}
                    text={articleReadAloudText}
                  />
                </div>
              </div>
            </header>
            <figure className="mx-auto mt-4 max-w-[760px]">
              <div
                className={`bg-cream relative overflow-hidden rounded-xl ${article.photo ? "aspect-[4/3] sm:aspect-[16/9]" : "aspect-[16/9] sm:aspect-[2/1]"}`}
              >
                <Image
                  src={article.photo?.src ?? coverAssets[article.cover]}
                  unoptimized={article.photo?.src?.startsWith("https://")}
                  alt={article.photo?.alt ?? ""}
                  fill
                  sizes="(min-width: 820px) 760px, 100vw"
                  className={
                    article.photo ? "object-cover" : "object-contain p-4"
                  }
                  priority
                />
              </div>
              {(article.photo?.caption || article.photo?.credit) && (
                <figcaption className="text-ink/65 mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm leading-relaxed">
                  {article.photo.caption && (
                    <span>{article.photo.caption}</span>
                  )}
                  {article.photo.credit && (
                    <span className="font-semibold">
                      {article.photo.credit}
                    </span>
                  )}
                </figcaption>
              )}
            </figure>
          </Container>
        </div>

        <div className="bg-white pb-6">
          <Container>
            <div
              className={
                article.relatedBook
                  ? "mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[minmax(0,760px)_280px]"
                  : "mx-auto max-w-[760px]"
              }
            >
              <div className="article-prose">
                {article.sections.map((section, index) => (
                  <section
                    key={section.heading ?? `opening-${index}`}
                    className="mb-9"
                  >
                    {section.heading ? (
                      <h2 className="font-display mb-5 text-3xl font-semibold tracking-tight sm:text-4xl">
                        {section.heading}
                      </h2>
                    ) : null}
                    {section.paragraphs.map((paragraph, paragraphIndex) => (
                      <p
                        key={paragraph}
                        className={`text-ink/82 mb-5 text-lg leading-[1.8] ${isClimateStory && index === 0 && paragraphIndex === 0 ? "first-letter:font-display first-letter:text-brand-orange-deep first-letter:text-5xl" : ""}`}
                      >
                        {paragraph}
                      </p>
                    ))}
                    {section.pullQuote ? (
                      <blockquote className="bg-paper border-ink/10 my-8 rounded-2xl border px-5 pt-5 pb-6 text-center sm:px-10">
                        <span
                          aria-hidden="true"
                          className="bg-peach/60 text-brand-orange-deep font-display mx-auto grid size-12 place-items-center rounded-full text-4xl leading-none"
                        >
                          <span className="translate-y-1">“</span>
                        </span>
                        <p className="font-display mx-auto mt-3 max-w-[30ch] text-2xl leading-snug sm:text-3xl">
                          {section.pullQuote}
                        </p>
                      </blockquote>
                    ) : null}
                    {isClimateStory && index === 1 && (
                      <>
                        <ClimateReflection />
                        <details className="group border-brand-orange/30 bg-peach/40 mb-7 overflow-hidden rounded-xl border">
                          <summary className="focus-visible:outline-brand-orange-deep flex cursor-pointer list-none items-center gap-4 px-4 py-3 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-5 [&::-webkit-details-marker]:hidden">
                            <span className="group-open:bg-peach grid size-12 shrink-0 place-items-center rounded-full bg-white/75 group-open:shadow-[0_0_16px_#f9731666] motion-safe:transition-shadow">
                              <Image
                                src={assets.icons.lightBulb}
                                alt=""
                                width={32}
                                height={32}
                                className="size-8 object-contain"
                              />
                            </span>
                            <span className="flex-1 text-sm font-bold">
                              Anbabi reading tip
                            </span>
                            <span className="text-brand-orange-deep text-xs font-semibold group-open:hidden">
                              Show tip
                            </span>
                            <span className="text-brand-orange-deep hidden text-xs font-semibold group-open:inline">
                              Hide tip
                            </span>
                          </summary>
                          <p className="border-brand-orange/20 border-t px-4 py-4 leading-relaxed sm:px-5">
                            Bring one passage that stayed with you and one
                            question it raised to your next circle. Start the
                            discussion with those two things.
                          </p>
                        </details>
                      </>
                    )}
                  </section>
                ))}

                <div className="border-ink/15 border-t pt-7">
                  <div className="flex flex-wrap gap-2">
                    {article.tags.map((tag) => (
                      <Chip key={tag}>{tag}</Chip>
                    ))}
                  </div>
                  <section
                    aria-labelledby="article-author"
                    className="border-ink/15 mt-7 flex items-start gap-4 border-t pt-6"
                  >
                    <Image
                      src={coverAssets.reader}
                      alt="Illustrated reader"
                      width={72}
                      height={72}
                      className="bg-cream size-16 shrink-0 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-ink/60 text-sm">About the author</p>
                      <h2
                        id="article-author"
                        className="font-display mt-1 text-2xl"
                      >
                        {article.author}
                      </h2>
                      <p className="text-ink/70 mt-2 leading-7">
                        {article.authorNote}
                      </p>
                    </div>
                  </section>
                  <ReactionBar
                    contentId={`voice-article:${article.slug}`}
                    label={`React to ${article.title}`}
                    className="mt-8"
                  />
                </div>
              </div>

              {article.relatedBook ? (
                <aside
                  className="lg:sticky lg:top-24"
                  aria-label="Related reading"
                >
                  <PaperPanel
                    surface="peach"
                    className="relative overflow-hidden p-6"
                  >
                    <DecorativeAsset
                      src={assets.stickers.tapeStripedOrange}
                      width={132}
                      height={58}
                      className="absolute -top-2 left-1/2 hidden w-20 -translate-x-1/2 rotate-2 opacity-85 lg:block"
                    />
                    <Image
                      src={assets.voices.starCluster}
                      alt=""
                      width={202}
                      height={61}
                      className="pointer-events-none absolute top-3 right-3 w-20 opacity-70"
                    />
                    <p className="font-note text-brand-orange-deep text-2xl">
                      Related reading
                    </p>
                    {relatedBook ? (
                      <div className="mt-5">
                        <BookCoverPlaceholder
                          book={relatedBook}
                          className="max-w-40"
                        />
                      </div>
                    ) : null}
                    <h2 className="font-display mt-7 text-2xl font-semibold">
                      {article.relatedBook}
                    </h2>
                    <p className="text-ink/65 mt-2 text-sm leading-6">
                      Explore the book that inspired this reflection.
                    </p>
                    <div className="mt-5 grid gap-3">
                      {article.relatedBookSlug &&
                      article.relatedBookSlug === currentCycle.book.slug ? (
                        <LinkButton
                          href={`/cycles/${currentCycle.slug}`}
                          variant="secondary"
                          className="w-full"
                        >
                          View the cycle
                        </LinkButton>
                      ) : null}
                      <LinkButton
                        href={`/books/${article.relatedBookSlug}`}
                        variant="ghost"
                        className="w-full"
                      >
                        Explore the book
                      </LinkButton>
                    </div>
                  </PaperPanel>
                </aside>
              ) : null}
            </div>
          </Container>
        </div>
      </article>

      {relatedVoices.length > 0 && (
        <section className="bg-white pb-6">
          <Container>
            <div className="border-ink/15 mx-auto max-w-5xl border-t pt-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="font-display text-3xl">More from Voices</h2>
                <Link
                  className="text-brand-orange-deep text-sm font-semibold underline underline-offset-4"
                  href="/voices"
                >
                  View all stories
                </Link>
              </div>
              <ul className="mt-3 grid gap-x-8 md:grid-cols-2">
                {relatedVoices.slice(0, 4).map((voice) => (
                  <li key={voice.slug} className="border-ink/10 border-b">
                    <Link
                      href={`/voices/${voice.slug}`}
                      className="group flex items-start gap-4 py-4"
                    >
                      <div className="bg-cream relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg sm:w-32">
                        <Image
                          src={voice.photo?.src ?? coverAssets[voice.cover]}
                          unoptimized={voice.photo?.src?.startsWith("https://")}
                          alt=""
                          fill
                          sizes="128px"
                          className={
                            voice.photo ? "object-cover" : "object-contain p-2"
                          }
                        />
                      </div>
                      <div>
                        <h3 className="font-display text-xl leading-tight group-hover:underline">
                          {voice.title}
                        </h3>
                        <p className="text-ink/65 mt-1 line-clamp-2 text-sm">
                          {voice.subtitle}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
