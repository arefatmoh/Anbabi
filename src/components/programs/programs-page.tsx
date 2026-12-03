import { BookCoverImage } from "@/components/books/book-cover-image";
import { ProgramCard } from "@/components/programs/program-card";
import { ArrowIcon, LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { HomeProgram, ReadingCycle } from "@/lib/content-types";

import { siteConfig } from "@/lib/site";

export function ProgramsPage({
  programs,
  currentCycle,
}: {
  programs: readonly HomeProgram[];
  currentCycle: ReadingCycle;
}) {
  return (
    <>
      <Section className="bg-[#fff0e8] pt-10 sm:pt-14">
        <Container>
          <header className="max-w-3xl">
            <p className="font-note text-brand-orange-deep text-2xl sm:text-3xl">
              Get involved
            </p>
            <h1 className="font-display mt-3 text-[clamp(3.2rem,7vw,6rem)] leading-[0.92] font-semibold tracking-[-0.05em] text-balance">
              Programs and Workshops
            </h1>
            <p className="text-ink/72 mt-6 max-w-2xl text-lg leading-8">
              Beyond the reading cycle, these programs help young readers write,
              lead, and read with more skill. Open programs take applications
              through the contact page.
            </p>
          </header>
          <div className="mt-12 grid gap-5 md:grid-cols-3 md:gap-6">
            {programs.map((program, index) => (
              <ProgramCard key={program.title} program={program} tone={index} />
            ))}
          </div>
        </Container>
      </Section>

      <Section
        aria-label="Current reading cycle"
        className="bg-cream pt-8 pb-8 sm:pt-10 sm:pb-10 lg:pt-12 lg:pb-12"
      >
        <Container>
          <div className="border-ink/10 grid gap-5 rounded-3xl border bg-white p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-7 sm:p-7">
            {currentCycle.book.coverImage ? (
              <div className="relative aspect-[2/3] w-20 overflow-hidden rounded-md shadow-md sm:w-28">
                <BookCoverImage
                  {...currentCycle.book.coverImage}
                  sizes="(min-width: 640px) 112px, 80px"
                  className="object-cover"
                />
              </div>
            ) : null}
            <div
              className={
                !currentCycle.book.coverImage ? "sm:col-span-2" : undefined
              }
            >
              <p className="text-brand-orange-deep text-sm font-bold">
                {currentCycle.statusLabel}
              </p>
              <h2 className="font-display mt-2 text-3xl leading-tight sm:text-4xl">
                Bring your take to the circle.
              </h2>
              <p className="text-ink/75 mt-2 text-sm leading-6">
                <cite className="font-semibold not-italic">
                  {currentCycle.book.title}
                </cite>{" "}
                by {currentCycle.book.author}
              </p>
              {currentCycle.prompts[0] ? (
                <p className="border-brand-orange text-ink/80 mt-3 border-l-2 pl-3 text-sm leading-6">
                  {currentCycle.prompts[0]}
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <LinkButton href={siteConfig.telegramUrl} external size="sm">
                  Join the reading circle <ArrowIcon />
                </LinkButton>
                <LinkButton href="/current-cycle" variant="ghost" size="sm">
                  Explore the cycle
                </LinkButton>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
