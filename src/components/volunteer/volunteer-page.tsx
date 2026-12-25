import Image from "next/image";

import { ArrowIcon, Button, LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { assets } from "@/lib/assets";
import { formatClosingDate } from "@/lib/volunteer";
import type { VolunteerPosition } from "@/lib/volunteer";

function Position({
  position,
  formUrl,
}: {
  position: VolunteerPosition;
  formUrl: string;
}) {
  const { title, summary, needs, time, closesOn } = position;
  return (
    <li className="border-ink/12 bg-paper rounded-3xl border p-6 sm:p-8">
      <h3 className="font-display text-3xl leading-tight font-semibold sm:text-4xl">
        {title}
      </h3>
      <p className="text-ink/72 mt-2 text-lg leading-8">{summary}</p>
      {time || closesOn ? (
        <p className="text-brand-orange-deep mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
          {time ? <span>{time}</span> : null}
          {closesOn ? (
            <span>Apply by {formatClosingDate(closesOn)}</span>
          ) : null}
        </p>
      ) : null}

      <h4 className="mt-6 text-lg font-bold">What we need</h4>
      <ul className="mt-3 grid gap-2.5">
        {needs.map((need) => (
          <li key={need} className="text-ink/80 flex gap-3 leading-7">
            <span
              aria-hidden="true"
              className="bg-brand-orange mt-2.5 size-2 shrink-0 rounded-full"
            />
            {need}
          </li>
        ))}
      </ul>

      <div className="mt-7">
        {formUrl ? (
          <LinkButton
            href={formUrl}
            external
            size="lg"
            aria-label={`Click here to apply for ${title} (opens a Google Form in a new tab)`}
            className="w-full sm:w-auto"
          >
            Click here to apply <ArrowIcon />
          </LinkButton>
        ) : (
          <>
            <Button size="lg" disabled className="w-full sm:w-auto">
              Click here to apply <ArrowIcon />
            </Button>
            <p className="text-ink/60 mt-2 text-sm">
              The application form opens soon.
            </p>
          </>
        )}
      </div>
    </li>
  );
}

export function VolunteerPage({
  positions,
  formUrl,
}: {
  positions: readonly VolunteerPosition[];
  formUrl: string;
}) {
  return (
    <Section className="pt-10 sm:pt-14 lg:pt-14">
      <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <header>
          <p className="font-note text-brand-orange-deep text-2xl">
            Give your time to reading.
          </p>
          <h1 className="font-display mt-2 text-5xl leading-[0.95] font-semibold tracking-tight text-balance sm:text-6xl">
            Volunteer with us
          </h1>
          <p className="text-ink/72 mt-5 max-w-xl text-lg leading-8">
            Anbabi is built by readers, for readers. Help more young people read
            together.
          </p>
          <Image
            src={assets.illustrations.communityDiscussion}
            alt="Young readers talking together in a circle"
            width={1418}
            height={889}
            sizes="(min-width: 1024px) 28rem, 92vw"
            priority
            className="mt-6 h-auto w-full max-w-md object-contain"
          />
        </header>

        <div>
          <h2 className="font-note text-brand-orange-deep text-2xl">
            {positions.length === 1 ? "Open position" : "Open positions"}
          </h2>
          {positions.length > 0 ? (
            <ul className="mt-3 grid gap-5">
              {positions.map((position) => (
                <Position
                  key={position.id}
                  position={position}
                  formUrl={formUrl}
                />
              ))}
            </ul>
          ) : (
            <p className="border-ink/12 bg-paper text-ink/72 mt-3 rounded-3xl border p-6 leading-7 sm:p-8">
              No positions are open right now. Please look again soon.
            </p>
          )}
        </div>
      </Container>
    </Section>
  );
}
