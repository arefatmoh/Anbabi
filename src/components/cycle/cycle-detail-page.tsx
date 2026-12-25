import { CurrentCycleHero } from "@/components/cycle/current-cycle-hero";
import {
  CirclesBrowser,
  CirclesPulse,
  StartCircleBanner,
  StartingSoon,
} from "@/components/cycle/reading-circles";
import { MobileJoinBar } from "@/components/cycle/mobile-join-bar";
import { ReadingPerks } from "@/components/cycle/reading-perks";
import { VoiceCard } from "@/components/voices/voice-card";
import { Container } from "@/components/ui/container";
import { SocialBand } from "@/components/layout/social-band";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";
import type {
  MockVoice,
  ReadingCircle,
  ReadingCycle,
} from "@/lib/content-types";
import { siteConfig } from "@/lib/site";

type CycleDetailPageProps = {
  cycle: ReadingCycle;
  voices: readonly MockVoice[];
  /** Other circles reading right now; passed only for the current main cycle. */
  circles?: readonly ReadingCircle[];
};

export function CycleDetailPage({
  cycle,
  voices,
  circles = [],
}: CycleDetailPageProps) {
  return (
    <>
      <Section className="pt-8 pb-10 sm:pt-10 sm:pb-12 lg:pt-10 lg:pb-12">
        <Container>
          <div className="mb-7 max-w-3xl">
            <p className="font-note text-brand-orange-deep text-2xl sm:text-3xl">
              One book. A shared rhythm. Deeper thought.
            </p>
            <h1 className="font-display mt-3 text-5xl leading-[0.98] font-semibold tracking-[-0.045em] text-balance sm:text-6xl lg:text-7xl">
              A reading mission with room to think.
            </h1>
            <p className="text-ink/65 mt-5 leading-8">
              {cycle.shortDescription}
            </p>
          </div>
          <CurrentCycleHero cycle={cycle} />
        </Container>
      </Section>

      {!cycle.isMock && cycle.prompts.length > 0 && (
        <Section className="bg-cream py-10 sm:py-12">
          <Container>
            <SectionHeader title="Discussion prompts" />
            <ol className="text-ink/75 mt-5 max-w-3xl list-decimal space-y-3 pl-6 leading-7">
              {cycle.prompts.map((prompt, index) => (
                <li key={`${index}-${prompt}`}>{prompt}</li>
              ))}
            </ol>
          </Container>
        </Section>
      )}

      {circles.length > 0 ? (
        <Section className="bg-cream pt-10 pb-10 sm:pt-12 sm:pb-12 lg:pt-12 lg:pb-12">
          <Container className="grid gap-9 sm:gap-10">
            <div className="grid gap-6">
              <SectionHeader
                eyebrow="Reading now"
                title="More circles, more books."
                description="Alongside the main cycle, smaller circles read different genres at their own pace. Find one that fits you."
              />
              <CirclesPulse circles={circles} />
            </div>
            <CirclesBrowser circles={circles} />
            <StartingSoon circles={circles} />
            <StartCircleBanner />
          </Container>
        </Section>
      ) : (
        // No other circles yet: still invite readers to propose one.
        // The reflection prompts section below supplies the space under the banner.
        <Section className="pt-10 pb-0 sm:pt-12 sm:pb-0 lg:pt-12 lg:pb-0">
          <Container>
            <StartCircleBanner />
          </Container>
        </Section>
      )}

      {/* How perks and gamification work, and what readers get. */}
      <ReadingPerks />

      {/* Compact banner with every social outlet (links set in src/lib/site.ts). */}
      <SocialBand />

      {voices.length > 0 ? (
        <Section className="bg-cream pt-10 pb-10 sm:pt-12 sm:pb-12 lg:pt-12 lg:pb-12">
          <Container>
            <SectionHeader
              eyebrow="Voices from the Circle"
              title="The reading continues in words of your own."
              description={`Reflections and questions inspired by ${cycle.book.title}.`}
            />
            <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {voices.map((voice) => (
                <VoiceCard key={voice.slug} voice={voice} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      <MobileJoinBar href={siteConfig.telegramUrl} />
    </>
  );
}
