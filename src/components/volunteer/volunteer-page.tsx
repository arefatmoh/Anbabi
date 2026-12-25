import Image from "next/image";

import { ArrowIcon, LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { assets } from "@/lib/assets";
import { siteConfig } from "@/lib/site";
import { formatClosingDate } from "@/lib/volunteer";
import type { VolunteerPosition } from "@/lib/volunteer";

export function VolunteerPage({
  positions,
  application,
}: {
  positions: readonly VolunteerPosition[];
  application: { href: string; viaForm: boolean };
}) {
  const steps = [
    "Choose an open position.",
    application.viaForm
      ? "Fill in the short form with your details."
      : "Send us a message on Telegram with your name, the position, and when you are free.",
    "The team contacts you about the next step.",
  ];

  return (
    <>
      <Section className="pt-10 pb-10 sm:pt-14 sm:pb-12 lg:pt-14 lg:pb-14">
        <Container className="grid items-center gap-8 md:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <header>
            <p className="font-note text-brand-orange-deep text-2xl">
              Give your time to reading.
            </p>
            <h1 className="font-display mt-2 text-5xl leading-[0.95] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Volunteer with us
            </h1>
            <p className="text-ink/72 mt-5 max-w-xl text-lg leading-8">
              Anbabi is built by readers, for readers. Pick a position that fits
              you and help more young people read together.
            </p>
            {positions.length > 0 ? (
              <LinkButton href="#positions" size="lg" className="mt-7">
                See open positions
              </LinkButton>
            ) : null}
          </header>
          <Image
            src={assets.illustrations.communityDiscussion}
            alt="Young readers talking together in a circle"
            width={1418}
            height={889}
            sizes="(min-width: 768px) 28rem, 92vw"
            priority
            className="mx-auto h-auto w-full max-w-md object-contain"
          />
        </Container>
      </Section>

      <Section
        id="positions"
        className="bg-cream scroll-mt-20 py-12 sm:py-14 lg:py-16"
      >
        <Container className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-14">
          <div>
            <h2 className="font-display text-4xl leading-tight font-semibold sm:text-5xl">
              Open positions
            </h2>
            {positions.length > 0 ? (
              <ul className="mt-6 grid gap-4">
                {positions.map((position) => (
                  <li
                    key={position.id}
                    className="border-ink/12 bg-paper flex flex-col gap-5 rounded-3xl border p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7"
                  >
                    <div className="min-w-0">
                      <h3 className="font-display text-2xl leading-tight font-semibold sm:text-3xl">
                        {position.title}
                      </h3>
                      <p className="text-ink/72 mt-2 max-w-xl leading-7">
                        {position.summary}
                      </p>
                      {position.time || position.closesOn ? (
                        <p className="text-brand-orange-deep mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
                          {position.time ? <span>{position.time}</span> : null}
                          {position.closesOn ? (
                            <span>
                              Apply by {formatClosingDate(position.closesOn)}
                            </span>
                          ) : null}
                        </p>
                      ) : null}
                    </div>
                    <LinkButton
                      href={application.href}
                      external
                      aria-label={`Apply for ${position.title}${application.viaForm ? "" : " on Telegram"} (opens in a new tab)`}
                      className="shrink-0"
                    >
                      {application.viaForm ? "Apply" : "Apply on Telegram"}{" "}
                      <ArrowIcon />
                    </LinkButton>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-ink/12 bg-paper text-ink/72 mt-6 rounded-3xl border p-6 leading-7 sm:p-7">
                No positions are open right now. Please look again soon, or ask
                us on Telegram.
              </p>
            )}
            <p className="text-ink/72 mt-6 leading-7">
              Can help in another way?{" "}
              <a
                href={siteConfig.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="text-brand-orange-deep font-semibold underline underline-offset-4"
              >
                Tell us on Telegram
              </a>
            </p>
          </div>

          <aside
            aria-labelledby="how-to-apply"
            className="bg-peach h-fit rounded-3xl p-6 sm:p-7"
          >
            <h2
              id="how-to-apply"
              className="font-display text-2xl font-semibold"
            >
              How to apply
            </h2>
            <ol className="mt-4 grid gap-4">
              {steps.map((step, index) => (
                <li key={step} className="flex gap-3 leading-6">
                  <span
                    aria-hidden="true"
                    className="bg-ink font-display inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                  >
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </aside>
        </Container>
      </Section>
    </>
  );
}
