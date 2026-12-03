import { CurrentCycleHero } from "@/components/cycle/current-cycle-hero";
import { HomeImpactStats, HomePrograms } from "@/components/home/home-impact-programs";
import { HomeTestimonials } from "@/components/home/home-testimonials";
import { HomeShop } from "@/components/home/home-shop";
import { ReaderDoodles } from "@/components/home/reader-doodles";
import { ReadingValues } from "@/components/home/reading-values";
import { WhyAnbabi } from "@/components/home/why-anbabi";
import { BlogCard } from "@/components/voices/blog-card";
import { ArrowIcon, LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";
import type { HomeImpactStat, HomeProgram, MockVoice, ReadingCycle, Testimonial } from "@/lib/content-types";

type HomePageContentProps = {
  cycle: ReadingCycle;
  voices: readonly MockVoice[];
  impactStats: readonly HomeImpactStat[];
  programs: readonly HomeProgram[];
  testimonials: readonly Testimonial[];
};

export function HomePageContent({
  cycle,
  voices,
  impactStats,
  programs,
  testimonials,
}: HomePageContentProps) {
  const [featuredVoice, ...otherVoices] = voices;

  return (
    <>
      <section className="home-hero relative overflow-hidden bg-paper">
        <Container className="grid items-center gap-6 md:grid-cols-[1.3fr_1fr] md:gap-4 lg:gap-10">
          <div className="relative z-10">
            <h1 className="home-hero-heading font-display font-semibold">
              <span className="home-hero-line home-hero-line-first block">Reviving</span>{" "}
              <span className="home-hero-line home-hero-line-second mt-2 block whitespace-nowrap">
                Reading <span className="home-hero-culture font-note text-brand-orange">Culture</span>
              </span>
            </h1>
            <p className="home-hero-tagline mt-6 font-semibold">
              Reading, Sharing, Connecting.
            </p>
            <div className="home-hero-actions mt-7 flex flex-wrap items-center gap-3 sm:gap-5">
              <LinkButton href="/books" className="home-hero-button home-hero-button-orange">
                Explore Books <ArrowIcon />
              </LinkButton>
              <LinkButton href="/voices" variant="secondary" className="home-hero-button home-hero-button-ink">
                Browse Blogs <ArrowIcon />
              </LinkButton>
            </div>
          </div>
          <div className="mx-auto -mb-8 w-full max-w-[22rem] md:mb-0 md:max-w-none">
            <ReaderDoodles />
          </div>
        </Container>
        <Container className="mt-8 sm:mt-10">
          <ReadingValues />
        </Container>
        {impactStats.length > 0 && (
          <div className="mt-8 sm:mt-10">
            <HomeImpactStats stats={impactStats} />
          </div>
        )}
      </section>

      <WhyAnbabi />

      <Section className="relative overflow-hidden bg-cream pt-10 pb-10 sm:pt-12 sm:pb-12 lg:pt-12 lg:pb-12">
        <Container>
          <SectionHeader
            eyebrow="Start here"
            title="The Current Reading Cycle"
          />
          <div className="mt-7">
            <CurrentCycleHero cycle={cycle} compact showStatusBadge={false} />
          </div>
        </Container>
      </Section>

      <HomeShop />

      <HomePrograms programs={programs} />

      <Section className="pt-10 pb-10 sm:pt-12 sm:pb-12 lg:pt-12 lg:pb-12">
        <Container>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-display text-5xl leading-none font-semibold tracking-[-0.03em] sm:text-6xl">
              From the <span className="text-brand-orange">Blog</span>
            </h2>
            <LinkButton href="/voices" variant="ghost">
              Read all posts <ArrowIcon />
            </LinkButton>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
            {featuredVoice ? (
              <div className="md:col-span-2 lg:col-span-1">
                <BlogCard voice={featuredVoice} featured />
              </div>
            ) : null}
            {otherVoices.map((voice) => (
              <BlogCard key={voice.slug} voice={voice} />
            ))}
          </div>
        </Container>
      </Section>

      <HomeTestimonials testimonials={testimonials} />
    </>
  );
}
