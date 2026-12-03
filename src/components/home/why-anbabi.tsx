import type { CSSProperties } from "react";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

const reasons = [
  { title: "Relevant", text: "Making reading relevant and part of everyday youth life again." },
  { title: "Together", text: "Creating spaces where young people read, think, and grow together." },
  { title: "Confident", text: "Using knowledge and reflection to build confidence and purpose." },
  { title: "Impact", text: "Turning ideas and stories into shared expression and impact." },
] as const;

// Each note is pinned slightly differently: its own tilt, and tape placed and angled by hand.
const pins = [
  { tilt: "-1.5deg", tapeX: "58%", tapeTilt: "-3deg" },
  { tilt: "1.2deg", tapeX: "50%", tapeTilt: "4deg" },
  { tilt: "1deg", tapeX: "42%", tapeTilt: "-1deg" },
  { tilt: "-1.4deg", tapeX: "47%", tapeTilt: "3deg" },
] as const;

export function WhyAnbabi() {
  return (
    <Section className="pt-10 pb-10 sm:pt-12 sm:pb-12 lg:pt-12 lg:pb-12">
      <Container className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <h2 className="font-display text-5xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-6xl">
          Why
          <span className="text-brand-orange ml-3 inline-block rotate-6 text-[1.35em] leading-none" aria-hidden="true">
            ?
          </span>
          <br />
          Anbabi Exists
        </h2>
        <ul className="grid gap-x-6 gap-y-9 pt-3 sm:grid-cols-2">
          {reasons.map((reason, index) => {
            const pin = pins[index];
            return (
              <li
                key={reason.title}
                className="why-note"
                style={
                  {
                    "--note-tilt": pin.tilt,
                    "--tape-x": pin.tapeX,
                    "--tape-tilt": pin.tapeTilt,
                  } as CSSProperties
                }
              >
                <h3 className="font-note text-brand-orange-deep text-4xl leading-none font-semibold">{reason.title}</h3>
                <p className="font-display mt-3 text-lg leading-snug font-semibold sm:text-xl">{reason.text}</p>
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}
