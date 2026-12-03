import Image from "next/image";
import type { CSSProperties } from "react";

import { RiseOnView } from "@/components/layout/footer-motion";
import { Container } from "@/components/ui/container";
import { LineIcon } from "@/components/ui/line-icon";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";
import { assets } from "@/lib/assets";
import { perkSteps, readerBenefits } from "@/lib/reader-perks";

/** Staggers when each icon's lines start drawing. */
function drawDelay(index: number): CSSProperties {
  return { "--draw-delay": `${index * 150}ms` } as CSSProperties;
}

/** How Anbabi's perks and gamification work, and the benefits readers get. */
export function ReadingPerks() {
  return (
    <Section className="pt-10 pb-10 sm:pt-12 sm:pb-12 lg:pt-12 lg:pb-12">
      <Container>
        <SectionHeader
          eyebrow="Perks and rewards"
          title="Read, grow, and get rewarded."
          description="Every week you read with a circle counts. Here is how points, streaks and badges turn into real benefits."
        />

        <RiseOnView>
          <ol className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {perkSteps.map((step, index) => (
              <li
                key={step.title}
                style={drawDelay(index)}
                className="bg-paper border-ink/10 group relative flex flex-col rounded-2xl border p-5 transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between">
                  <span className="bg-peach text-brand-orange-deep inline-flex size-14 items-center justify-center rounded-2xl">
                    <LineIcon name={step.icon} className="size-8" />
                  </span>
                  <span className="text-ink/35 text-xs font-bold tracking-[0.14em] uppercase">
                    Step {index + 1}
                  </span>
                </div>
                <h3 className="font-display mt-5 text-xl font-semibold">
                  {step.title}
                </h3>
                <p className="text-ink/70 mt-2 text-sm leading-6">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </RiseOnView>

        {/* Warm, light benefits panel */}
        <RiseOnView className="border-brand-orange/20 bg-peach relative mt-6 overflow-hidden rounded-3xl border px-5 py-7 sm:px-9 sm:py-8">
          <Image
            src={assets.doodles.sparkleOrange}
            alt=""
            width={120}
            height={120}
            className="pointer-events-none absolute top-6 right-6 hidden w-16 opacity-70 sm:block"
          />
          <p className="font-note text-brand-orange-deep text-2xl">
            What you get
          </p>
          <h3 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">
            Benefits for Anbabi readers
          </h3>
          <ul className="relative mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {readerBenefits.map((benefit, index) => (
              <li
                key={benefit.title}
                style={drawDelay(index)}
                className="bg-paper flex gap-4 rounded-2xl p-5 shadow-[0_1px_0_rgb(17_17_17/6%)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgb(249_115_22/18%)]"
              >
                <span className="bg-brand-orange inline-flex size-12 shrink-0 items-center justify-center rounded-full text-white">
                  <LineIcon name={benefit.icon} className="size-6" />
                </span>
                <span>
                  <span className="font-display block text-lg leading-snug font-semibold">
                    {benefit.title}
                  </span>
                  <span className="text-ink/65 mt-1 block text-sm leading-6">
                    {benefit.description}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </RiseOnView>
      </Container>
    </Section>
  );
}
