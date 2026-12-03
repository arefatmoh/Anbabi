import Image from "next/image";
import Link from "next/link";

import { CourseFacts } from "@/components/learn/catalog-cards";
import { CourseDiscovery } from "@/components/learn/course-discovery";
import { LearnNavigation } from "@/components/learn/learn-navigation";
import { ContinueLearning } from "@/components/learn/learn-progress";
import { LearnTestimonials } from "@/components/learn/learn-testimonials";
import { ArrowIcon, LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { assets } from "@/lib/assets";
import { categories, type Category } from "@/lib/content/learn-catalog";
import type { getLearnCatalog } from "@/lib/content/repository";
import type { ReadingCycle } from "@/lib/content-types";
import {
  EditorialPaths,
  LearnWorkshops,
} from "@/components/learn/learn-editorial";

const interestIcons: Record<Category, string> = {
  "islamic-knowledge": assets.icons.openBook,
  "intellectual-development": assets.icons.lightBulb,
  "personal-development": assets.icons.bookmark,
  "reading-writing": assets.icons.notebook,
  "leadership-society": assets.icons.readingGroup,
  "digital-skills": assets.icons.discussion,
  "life-skills": assets.icons.calendar,
};

export function LearnPage({
  currentCycle,
  catalog,
}: {
  currentCycle: ReadingCycle;
  catalog: Awaited<ReturnType<typeof getLearnCatalog>>;
}) {
  const featured =
    catalog.courses.find((course) => course.featured) ?? catalog.courses[0];

  return (
    <>
      <LearnNavigation current="/learn" />
      <section className="bg-cream py-8 sm:py-11">
        <Container className="grid items-center gap-7 lg:grid-cols-[1fr_0.88fr] lg:gap-12">
          <header>
            <p className="font-note text-brand-orange-deep text-3xl">
              Anbabi Learn
            </p>
            <h1 className="font-display mt-2 max-w-[17ch] text-[clamp(2.8rem,5.5vw,5rem)] leading-[0.98] tracking-[-0.045em] text-balance">
              Read deeply. Ask better questions.
            </h1>
            <p className="text-ink/75 mt-4 max-w-lg text-base leading-7 sm:text-lg">
              Take a short course, follow a learning path, or bring a new idea
              to your next reading circle.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton href="#discover-courses">
                Explore courses <ArrowIcon />
              </LinkButton>
              <LinkButton href="#learning-paths" variant="secondary">
                Discover learning paths
              </LinkButton>
            </div>
          </header>
          {featured && (
            <Link
              href={`/learn/courses/${featured.slug}`}
              className="group border-ink/15 block overflow-hidden rounded-3xl border bg-[#f7e7d5]"
            >
              <div className="relative aspect-[2/1]">
                <Image
                  src={featured.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 44vw, 100vw"
                  className="object-contain p-3 motion-safe:transition-transform motion-safe:group-hover:scale-[1.03] sm:p-5"
                  preload
                />
              </div>
              <div className="border-ink/10 bg-paper border-t px-5 py-4 sm:px-6">
                <p className="text-brand-orange-deep text-sm font-bold">
                  Featured course
                </p>
                <p className="font-display mt-1 flex items-center justify-between gap-2 text-3xl group-hover:underline">
                  {featured.title}
                  <ArrowIcon />
                </p>
                <CourseFacts course={featured} />
              </div>
            </Link>
          )}
        </Container>
      </section>

      <Container>
        <ContinueLearning courses={catalog.courses} />
      </Container>

      <section className="border-ink/10 border-y py-8 sm:py-10">
        <Container>
          <h2 className="font-display text-3xl">Explore by interest</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {(Object.entries(categories) as [Category, string][]).map(
              ([key, label]) => (
                <li key={key}>
                  <Link
                    href={`/learn/courses?category=${key}`}
                    className="border-ink/10 bg-paper hover:bg-peach flex h-full items-center gap-2 rounded-xl border p-2.5 text-sm leading-snug font-bold lg:flex-col lg:items-start lg:p-3"
                  >
                    <Image
                      src={interestIcons[key]}
                      alt=""
                      width={40}
                      height={40}
                      className="size-8 shrink-0 object-contain"
                    />
                    {label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </Container>
      </section>

      <EditorialPaths paths={catalog.paths} courses={catalog.courses} />

      <section className="py-9 sm:py-12">
        <Container>
          <CourseDiscovery courses={catalog.courses} />
        </Container>
      </section>

      <section className="bg-[#f7e7d5] py-8 sm:py-11">
        <Container className="grid items-center gap-5 md:grid-cols-[0.75fr_1fr]">
          <Image
            src={assets.illustrations.communityDiscussion}
            alt=""
            width={640}
            height={360}
            className="mx-auto max-h-52 w-full object-contain md:max-h-64"
          />
          <div>
            <h2 className="font-display text-4xl sm:text-5xl">
              Learning together
            </h2>
            <p className="text-ink/80 mt-3 max-w-lg leading-7">
              Bring a question from your course into a reading-circle
              discussion. See what the circle is reading and find a conversation
              to join.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
              <LinkButton href={`/cycles/${currentCycle.slug}`} variant="ghost">
                See the Current Cycle
              </LinkButton>
              <LinkButton href="/community" variant="ghost">
                Find a reading circle
              </LinkButton>
            </div>
          </div>
        </Container>
      </section>

      <LearnWorkshops workshops={catalog.workshops} />

      {catalog.testimonials.length > 0 && (
        <section
          aria-labelledby="student-testimonials"
          className="bg-cream py-8 sm:py-10"
        >
          <Container>
            <LearnTestimonials items={catalog.testimonials} />
          </Container>
        </section>
      )}

      <section className="bg-ink text-cream py-8 sm:py-11">
        <Container className="flex flex-wrap items-center justify-between gap-5">
          <h2 className="font-display text-4xl sm:text-5xl">
            Start with one good question.
          </h2>
          <LinkButton href="#discover-courses" variant="inverse">
            Find your first course <ArrowIcon />
          </LinkButton>
        </Container>
      </section>
    </>
  );
}
