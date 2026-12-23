import Image from "next/image";
import Link from "next/link";

import { ArrowIcon, LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { assets } from "@/lib/assets";
import type { MockVoice } from "@/lib/content-types";
import { siteConfig } from "@/lib/site";

const sections = [
  {
    id: "youth",
    title: "Youth Voices",
    description: "Stories, reflections, and ideas in young readers’ own words.",
  },
  {
    id: "letters",
    title: "Dear Young Reader",
    description:
      "Letters from elders and mentors about lessons they’ve learned along the way.",
  },
] as const;

const covers = {
  voices: assets.illustrations.voicesFromCircle,
  notebook: assets.illustrations.writingReflection,
  reader: assets.illustrations.singleReader,
};

export type VoicesSection = "all" | "youth" | "letters";

function StoryImage({ voice, sizes }: { voice: MockVoice; sizes: string }) {
  return (
    <div className="bg-cream relative aspect-[3/2] overflow-hidden rounded-2xl">
      <Image
        src={voice.photo?.src ?? covers[voice.cover]}
        unoptimized={voice.photo?.src?.startsWith("https://")}
        alt={voice.photo?.alt ?? ""}
        fill
        sizes={sizes}
        className={voice.photo ? "object-cover" : "object-contain p-4"}
      />
    </div>
  );
}

export function VoicesListingPage({
  voices,
  activeSection,
}: {
  voices: readonly MockVoice[];
  activeSection: VoicesSection;
}) {
  const featured =
    voices.find(
      (voice) =>
        voice.slug === "reading-one-book-changed-how-i-see-climate-anxiety",
    ) ??
    voices.find((voice) => voice.featured) ??
    voices[0];
  const selected = sections.find((section) => section.id === activeSection);
  const stories =
    activeSection === "all"
      ? voices.filter((voice) => voice.slug !== featured?.slug)
      : voices.filter((voice) => (voice.section ?? "youth") === activeSection);

  return (
    <>
      <Section className="bg-white pt-8 pb-10 sm:pt-10 sm:pb-12 lg:pt-12 lg:pb-14">
        <Container>
          <div className="border-ink/15 flex flex-wrap items-end justify-between gap-4 border-b pb-5">
            <h1 className="font-display text-4xl leading-tight tracking-tight sm:text-6xl">
              Voices from the{" "}
              <span className="text-brand-orange-deep">Circle</span>
            </h1>
            <LinkButton href="#write-for-us" variant="secondary" size="sm">
              Write for us <ArrowIcon />
            </LinkButton>
          </div>
          <nav
            aria-label="Blog sections"
            className="border-ink/15 flex flex-wrap gap-x-5 border-b"
          >
            {[{ id: "all", title: "All stories" }, ...sections].map(
              (section) => (
                <Link
                  key={section.id}
                  href={
                    section.id === "all"
                      ? "/voices"
                      : `/voices?section=${section.id}`
                  }
                  aria-current={
                    activeSection === section.id ? "page" : undefined
                  }
                  className="hover:text-brand-orange-deep aria-[current=page]:border-brand-orange aria-[current=page]:text-brand-orange-deep inline-flex min-h-11 items-center border-b-2 border-transparent text-sm font-semibold"
                >
                  {section.title}
                </Link>
              ),
            )}
          </nav>
          {activeSection === "all" && featured ? (
            <article className="border-ink/15 grid items-center gap-6 border-b py-7 md:grid-cols-2 md:gap-9 lg:py-10">
              <div>
                <p className="text-brand-orange-deep text-sm font-semibold">
                  Featured story
                </p>
                <h2 className="font-display mt-3 text-3xl leading-tight text-balance lg:text-5xl">
                  <Link
                    href={`/voices/${featured.slug}`}
                    className="hover:underline"
                  >
                    {featured.title}
                  </Link>
                </h2>
                <p className="text-ink/75 mt-4 max-w-xl leading-7">
                  {featured.excerpt}
                </p>
                <p className="text-ink/65 mt-4 text-sm">
                  {featured.publishedLabel} · {featured.readingTime}
                </p>
                <p className="mt-2 text-sm font-semibold">
                  By {featured.author}
                </p>
                <LinkButton
                  href={`/voices/${featured.slug}`}
                  variant="secondary"
                  size="sm"
                  className="mt-5"
                >
                  Read the story <ArrowIcon />
                </LinkButton>
              </div>
              <div className="max-md:row-start-1">
                <StoryImage
                  voice={featured}
                  sizes="(min-width: 768px) 50vw, 100vw"
                />
              </div>
            </article>
          ) : null}

          <div className="pt-7">
            <h2 className="font-display text-3xl">
              {selected?.title ?? "Latest stories"}
            </h2>
            {selected ? (
              <p className="text-ink/70 mt-2">{selected.description}</p>
            ) : null}
            {stories.length ? (
              <ul
                className={
                  activeSection === "all"
                    ? "divide-ink/10 mt-4 divide-y"
                    : "mt-6 grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-4"
                }
              >
                {stories.map((voice) => (
                  <li key={voice.slug}>
                    <Link
                      href={`/voices/${voice.slug}`}
                      className={
                        activeSection === "all"
                          ? "group grid grid-cols-[minmax(0,1fr)_5.5rem] items-start gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-6"
                          : "group flex flex-col gap-3"
                      }
                    >
                      <div
                        className={
                          activeSection === "all"
                            ? "col-start-2 row-start-1"
                            : undefined
                        }
                      >
                        <StoryImage
                          voice={voice}
                          sizes={
                            activeSection === "all"
                              ? "(min-width: 640px) 176px, 88px"
                              : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                          }
                        />
                      </div>
                      <div
                        className={
                          activeSection === "all"
                            ? "col-start-1 row-start-1"
                            : undefined
                        }
                      >
                        <h3 className="font-display text-xl leading-tight group-hover:underline">
                          {voice.title}
                        </h3>
                        {activeSection === "all" ? (
                          <p className="text-ink/70 mt-2 hidden max-w-2xl text-sm leading-6 sm:line-clamp-2">
                            {voice.excerpt}
                          </p>
                        ) : null}
                        <p className="text-ink/65 mt-2 text-xs">
                          {voice.author} · {voice.publishedLabel}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : activeSection === "letters" ? (
              <LinkButton href="#write-for-us" variant="ghost" className="mt-3">
                Write a letter <ArrowIcon />
              </LinkButton>
            ) : (
              <p className="text-ink/70 mt-3">
                More stories will appear here as they’re published.
              </p>
            )}
          </div>
        </Container>
      </Section>
      <Section
        id="write-for-us"
        className="border-ink/10 scroll-mt-24 border-t bg-white pt-8 pb-8 sm:pt-10 sm:pb-10 lg:pt-12 lg:pb-12"
      >
        <Container>
          <h2 className="font-display text-3xl sm:text-4xl">Write for us</h2>
          <p className="text-ink/75 mt-2 max-w-xl">
            Send the editorial team your idea or draft and tell us a little
            about yourself.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <LinkButton
              href={`mailto:${siteConfig.contactEmail}?subject=Youth%20Voices%20submission`}
              size="sm"
            >
              Submit a youth story <ArrowIcon />
            </LinkButton>
            <LinkButton
              href={`mailto:${siteConfig.contactEmail}?subject=Dear%20Young%20Reader%20submission`}
              size="sm"
              variant="secondary"
            >
              Send a letter <ArrowIcon />
            </LinkButton>
          </div>
        </Container>
      </Section>
    </>
  );
}
