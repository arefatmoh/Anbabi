import type { CSSProperties } from "react";

import { BookShowcase } from "@/components/books/book-showcase";
import { ReadingPathMap } from "@/components/books/reading-path-map";
import { cycleProgress } from "@/components/cycle/current-cycle-hero";
import { RiseOnView } from "@/components/layout/footer-motion";
import { ShopPromoBanner } from "@/components/shop/shop-promo-banner";
import { Container } from "@/components/ui/container";
import { DecoratedCTASection } from "@/components/ui/decorated-cta-section";
import { LineIcon, type LineIconName } from "@/components/ui/line-icon";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";
import { assets } from "@/lib/assets";
import type {
  MockBook,
  ReadingCircle,
  ReadingCycle,
  ShopItem,
  ShopPromo,
} from "@/lib/content-types";
import { siteConfig } from "@/lib/site";

const readingPath: readonly {
  title: string;
  description: string;
  icon: LineIconName;
}[] = [
  {
    title: "Pick a book",
    description:
      "Start with a question you are carrying, and find the book that meets it.",
    icon: "openBook",
  },
  {
    title: "Read with the circle",
    description:
      "Follow the weekly rhythm, one part at a time, with readers beside you.",
    icon: "people",
  },
  {
    title: "Reflect as you go",
    description:
      "Mark the lines that challenge, confirm, or change how you think.",
    icon: "pen",
  },
  {
    title: "Share your voice",
    description:
      "Bring one thought to the discussion, or write it up for the blog.",
    icon: "chat",
  },
  {
    title: "Add it to your shelf",
    description:
      "Save the books you finish, and the ones you want next, to your shelf in My reading.",
    icon: "shelf",
  },
];

export function BooksListingPage({
  books,
  currentBook,
  currentCycle,
  circles = [],
  shopOffer = null,
}: {
  books: readonly MockBook[];
  currentBook: MockBook;
  currentCycle: ReadingCycle;
  /** A shop offer to promote at the bottom; without one the page invites readers to join. */
  shopOffer?: { promo: ShopPromo; item: ShopItem } | null;
  /** Circles reading alongside the main cycle (sample circles only in development). */
  circles?: readonly ReadingCircle[];
}) {
  const progress = cycleProgress(currentCycle);
  const runningCircles = circles.filter(
    (circle) => circle.status === "running",
  );
  const circleStats =
    runningCircles.length > 0
      ? {
          circles: runningCircles.length,
          readers: runningCircles.reduce(
            (total, circle) => total + circle.members,
            0,
          ),
        }
      : null;

  return (
    <>
      <Section
        className="books-discovery-hero relative overflow-hidden pt-10 sm:pt-14"
        style={
          {
            "--books-wall": `url(${assets.textures.sunlitBooksWall})`,
          } as CSSProperties
        }
      >
        <span className="books-room-light" aria-hidden="true" />
        <Container className="relative">
          <div className="relative z-10 mx-auto max-w-4xl text-center">
            <p className="font-note text-brand-orange-deep text-2xl sm:text-3xl">
              Books that move through the circle.
            </p>
            <h1 className="books-discovery-heading font-display mt-3 font-semibold tracking-[-0.045em] text-balance">
              Explore books that{" "}
              <span className="text-brand-orange-deep">inspire change.</span>
            </h1>
          </div>

          <BookShowcase
            books={books}
            currentBook={currentBook}
            cycleSlug={currentCycle.slug}
            progress={
              progress.total > 0
                ? {
                    week: progress.week,
                    total: progress.total,
                    percent: progress.percent,
                    thisWeek: progress.current?.title,
                  }
                : null
            }
            circleStats={circleStats}
          />
        </Container>
      </Section>

      <Section className="bg-peach/55 overflow-hidden pt-10 pb-12 sm:pt-12 sm:pb-14 lg:pt-12 lg:pb-14">
        <Container className="relative">
          <ReadingPathMap className="pointer-events-none absolute -top-2 right-6 hidden w-48 lg:block" />
          <SectionHeader
            eyebrow="Your reading path"
            title="One book can start a whole journey."
            description="Every book on the shelf follows the same circle rhythm. Here is how a reader goes from picking a book to keeping it on their shelf."
          />
          <RiseOnView>
            <ol className="path-steps relative z-10 mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {readingPath.map((step, index) => (
                <li
                  key={step.title}
                  style={
                    {
                      "--i": index,
                      "--draw-delay": `${index * 120}ms`,
                    } as CSSProperties
                  }
                  className="path-step bg-paper relative flex flex-col rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="path-step-icon">
                      <LineIcon name={step.icon} className="size-6" />
                    </span>
                    <span className="font-display text-brand-orange/35 text-3xl leading-none font-semibold">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="font-display mt-4 text-xl leading-snug font-semibold">
                    {step.title}
                  </h3>
                  <p className="text-ink/65 mt-1.5 text-sm leading-6">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </RiseOnView>
        </Container>
      </Section>

      {shopOffer ? (
        <ShopPromoBanner promo={shopOffer.promo} item={shopOffer.item} />
      ) : (
        <DecoratedCTASection
          accent="books"
          arrowOnly
          eyebrow="One book. Shared questions. Deeper reading."
          title="Ready to read with the circle?"
          action={{
            label: "Join Current Reading Cycle",
            href: siteConfig.telegramUrl,
            external: true,
          }}
        />
      )}
    </>
  );
}
