import Image from "next/image";
import Link from "next/link";

import { PathProgress } from "@/components/learn/learn-progress";
import { ArrowIcon, LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { assets } from "@/lib/assets";
import {
  getCourseMinutes,
  type Course,
  type LearningPath,
  type Workshop,
} from "@/lib/content/learn-catalog";

export function EditorialPaths({
  paths,
  courses,
}: {
  paths: readonly LearningPath[];
  courses: readonly Course[];
}) {
  if (!paths.length) return null;

  return (
    <section
      id="learning-paths"
      className="scroll-mt-24 bg-[#f4ebdf] py-8 sm:py-11"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-4xl sm:text-5xl">
            Follow a learning path
          </h2>
          <Link
            href="/learn/paths"
            className="text-brand-orange-deep font-bold underline underline-offset-4"
          >
            All learning paths
          </Link>
        </div>
        <ul className="mt-5 grid gap-4 lg:grid-cols-2">
          {paths.map((path) => {
            const sequence = path.courseSlugs.flatMap((slug) =>
              courses.filter((course) => course.slug === slug),
            );
            const minutes = sequence.reduce(
              (total, course) => total + getCourseMinutes(course),
              0,
            );
            const levels = [...new Set(sequence.map((course) => course.level))];

            return (
              <li
                key={path.slug}
                className="border-ink/15 bg-cream rounded-2xl border p-5 sm:p-6"
              >
                <p className="text-brand-orange-deep text-sm font-bold">
                  {sequence.length} courses · {minutes} min ·{" "}
                  {levels.join(" to ")}
                </p>
                <h3 className="font-display mt-2 text-3xl">{path.title}</h3>
                <p className="text-ink/80 mt-2 leading-7">{path.summary}</p>
                <ol className="mt-4 grid gap-2">
                  {sequence.map((course, index) => (
                    <li
                      key={course.slug}
                      className="border-ink/10 flex items-center gap-3 border-t pt-2"
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#f7e7d5] text-sm font-bold">
                        {index + 1}
                      </span>
                      <Link
                        href={`/learn/courses/${course.slug}`}
                        className="hover:text-brand-orange-deep text-sm font-bold underline-offset-4 hover:underline"
                      >
                        {course.title}
                      </Link>
                    </li>
                  ))}
                </ol>
                <details className="mt-3">
                  <summary className="text-ink/80 min-h-11 cursor-pointer py-2 text-sm font-bold">
                    What you’ll practise
                  </summary>
                  <ul className="text-ink/80 list-disc space-y-1 pl-5 text-sm">
                    {path.objectives.map((objective) => (
                      <li key={objective}>{objective}</li>
                    ))}
                  </ul>
                </details>
                <PathProgress courses={sequence} />
                <LinkButton href={`/learn/paths/${path.slug}`} variant="ghost">
                  View learning path <ArrowIcon />
                </LinkButton>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

export function LearnWorkshops({
  workshops: upcoming,
}: {
  workshops: readonly Workshop[];
}) {
  return (
    <section className="border-ink/10 border-y py-7">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <div>
            <h2 className="font-display text-3xl">Workshops and events</h2>
            {!upcoming.length && (
              <p className="text-ink/75 mt-1">
                No upcoming workshops are scheduled.
              </p>
            )}
          </div>
          <LinkButton href="/learn/workshops" variant="ghost">
            View workshops <ArrowIcon />
          </LinkButton>
        </div>
        {upcoming.length > 0 && (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {upcoming.map((workshop) => (
              <li
                key={`${workshop.startsAt}-${workshop.title}`}
                className="border-ink/15 bg-paper rounded-xl border p-5"
              >
                <Image
                  src={
                    workshop.image ?? assets.illustrations.communityDiscussion
                  }
                  alt=""
                  width={400}
                  height={180}
                  className="aspect-[2/1] w-full object-contain"
                />
                <time
                  dateTime={workshop.startsAt}
                  className="text-brand-orange-deep text-sm font-bold"
                >
                  {new Intl.DateTimeFormat("en-ET", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Africa/Addis_Ababa",
                  }).format(new Date(workshop.startsAt))}{" "}
                  EAT
                </time>
                <h3 className="font-display mt-1 text-2xl">{workshop.title}</h3>
                <p className="mt-1">{workshop.instructor.name}</p>
                <p className="text-ink/75 mt-2">{workshop.description}</p>
                {workshop.registration === "Open" && workshop.href && (
                  <LinkButton href={workshop.href} className="mt-3">
                    Register
                  </LinkButton>
                )}
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}
