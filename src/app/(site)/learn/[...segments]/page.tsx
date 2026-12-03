import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";

import {
  CourseFacts,
  CourseGrid,
  PathGrid,
} from "@/components/learn/catalog-cards";
import {
  CatalogFilters,
  matchesSearch,
  readFilter,
  type LearnQuery,
} from "@/components/learn/catalog-filters";
import { LearnNavigation, learnNav } from "@/components/learn/learn-navigation";
import { LessonCompletion } from "@/components/learn/learn-progress";
import { LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  categories,
  getCourseMinutes,
  type Course,
  type Lesson,
} from "@/lib/content/learn-catalog";
import { getLessonId } from "@/lib/content/learn-catalog";
import { getLearnCatalog } from "@/lib/content/repository";

type RouteProps = {
  params: Promise<{ segments: string[] }>;
  searchParams: Promise<LearnQuery>;
};

async function resolvePage(segments: string[]) {
  const [section, slug] = segments;
  const href = `/learn/${section}`;
  const nav = learnNav.find((entry) => entry[1] === href);
  if (!nav || segments.length > 2) notFound();

  const catalog = await getLearnCatalog();
  if (!slug) return { section, href, title: nav[0], catalog };

  const course =
    section === "courses"
      ? catalog.courses.find((entry) => entry.slug === slug)
      : undefined;
  const path =
    section === "paths"
      ? catalog.paths.find((entry) => entry.slug === slug)
      : undefined;
  if (!course && !path) notFound();
  return {
    section,
    href,
    title: (course ?? path)!.title,
    catalog,
    course,
    path,
  };
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { segments } = await params;
  const page = await resolvePage(segments);
  return {
    title: `${page.title} | Anbabi Learn`,
    description: page.course?.summary ?? page.path?.summary,
    alternates: { canonical: `/learn/${segments.join("/")}` },
  };
}

function LessonContent({ lesson }: { lesson: Lesson }) {
  const { content } = lesson;
  if (content.format === "text")
    return <p className="leading-7">{content.body}</p>;
  if (content.format === "quiz")
    return (
      <div>
        <p>{content.assessment.prompt}</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          {content.assessment.choices.map((choice) => (
            <li key={choice}>{choice}</li>
          ))}
        </ol>
        <details className="mt-2">
          <summary className="cursor-pointer font-semibold">
            Reveal answer
          </summary>
          <p>{content.assessment.choices[content.assessment.answerIndex]}</p>
        </details>
      </div>
    );
  return (
    <a className="underline" href={content.href}>
      Open {content.format} material
    </a>
  );
}

function CourseOverview({ course }: { course: Course }) {
  return (
    <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
      <div className="space-y-8">
        <div>
          <h2 className="font-display text-3xl">What you’ll learn</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {course.objectives.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </div>
        <section id="curriculum" className="scroll-mt-24">
          <h2 className="font-display text-3xl">Curriculum</h2>
          <p className="text-ink/70 mt-2">
            {course.modules.length} modules · {course.format}
          </p>
          <div className="mt-4 grid gap-3">
            {course.modules.map((module, moduleIndex) => (
              <details
                key={module.title}
                className="border-ink/15 bg-cream rounded-xl border px-4"
              >
                <summary className="cursor-pointer py-4 font-bold">
                  {module.title} · {module.lessons.length}{" "}
                  {module.lessons.length === 1 ? "lesson" : "lessons"}
                </summary>
                <ol className="border-ink/10 grid gap-5 border-t py-4">
                  {module.lessons.map((lesson, lessonIndex) => (
                    <li
                      key={lesson.title}
                      id={getLessonId(course.slug, moduleIndex, lessonIndex)}
                      className="scroll-mt-24"
                    >
                      <h3 className="font-bold">
                        {lesson.title}{" "}
                        <span className="text-ink/65 text-sm font-normal">
                          · {lesson.minutes} min
                        </span>
                      </h3>
                      <div className="text-ink/80 mt-2">
                        <LessonContent lesson={lesson} />
                        <LessonCompletion
                          id={getLessonId(
                            course.slug,
                            moduleIndex,
                            lessonIndex,
                          )}
                        />
                      </div>
                    </li>
                  ))}
                </ol>
              </details>
            ))}
          </div>
        </section>
      </div>
      <aside className="border-ink/15 bg-paper space-y-4 rounded-2xl border p-5">
        <div className="relative aspect-[2/1]">
          <Image
            src={course.image}
            alt=""
            fill
            sizes="(min-width: 768px) 288px, 90vw"
            className="object-contain"
          />
        </div>
        <CourseFacts course={course} />
        <div>
          <h2 className="font-bold">Who it’s for</h2>
          <p>{course.audience}</p>
        </div>
        {course.prerequisites && (
          <div>
            <h2 className="font-bold">Before you begin</h2>
            <p>{course.prerequisites}</p>
          </div>
        )}
        <div>
          <h2 className="font-bold">Instructor</h2>
          <p>{course.instructor.name}</p>
          <p className="text-ink/70 mt-1 text-sm">
            {course.instructor.introduction}
          </p>
        </div>
        {course.access === "Free" && (
          <LinkButton href="#curriculum">Open the lessons</LinkButton>
        )}
      </aside>
    </div>
  );
}

export default async function LearnSectionRoute({
  params,
  searchParams,
}: RouteProps) {
  const page = await resolvePage((await params).segments);
  const { catalog, course, path } = page;
  const query = await searchParams;
  const category = readFilter(query, "category");
  const keywords = readFilter(query, "q");
  const level = readFilter(query, "level");
  const format = readFilter(query, "format");
  const duration = readFilter(query, "duration");
  const filteredCourses = catalog.courses.filter(
    (entry) =>
      (!category || entry.category === category) &&
      (!level || entry.level === level) &&
      (!format || entry.format === format) &&
      (duration !== "short" || getCourseMinutes(entry) <= 30) &&
      (duration !== "long" || getCourseMinutes(entry) > 30) &&
      (readFilter(query, "collection") !== "featured" || entry.featured) &&
      matchesSearch(
        keywords,
        entry.title,
        entry.summary,
        entry.instructor.name,
        categories[entry.category],
      ),
  );
  const resources = catalog.resources.filter(
    (entry) =>
      (!category || entry.category === category) &&
      matchesSearch(
        keywords,
        entry.title,
        entry.description,
        categories[entry.category],
      ),
  );
  const pathCourses = path?.courseSlugs.flatMap((slug) => {
    const match = catalog.courses.find((entry) => entry.slug === slug);
    return match ? [match] : [];
  });
  const intro = {
    courses:
      "Explore short courses and find something you can put into practice today.",
    paths: "Follow a sequence of courses toward a skill you want to develop.",
    workshops: "Find opportunities to learn and practise together.",
    resources: "Find guides for reading, discussion and reflection.",
  }[page.section];

  return (
    <>
      <LearnNavigation current={page.href} />
      <Container className="py-10 sm:py-14">
        <header className="mb-8 max-w-3xl">
          {(course || path) && (
            <Link
              href={page.href}
              className="text-brand-orange-deep text-sm font-bold underline underline-offset-4"
            >
              {course ? "All courses" : "All learning paths"}
            </Link>
          )}
          <h1 className="font-display mt-2 text-5xl tracking-tight sm:text-6xl">
            {page.title}
          </h1>
          <p className="text-ink/75 mt-3 text-lg leading-8">
            {course?.summary ?? path?.summary ?? intro}
          </p>
        </header>

        {course ? (
          <>
            <CourseOverview course={course} />
            <section className="mt-12">
              <h2 className="font-display mb-4 text-3xl">Keep learning</h2>
              <CourseGrid
                courses={catalog.courses.filter(
                  (entry) => entry.slug !== course.slug,
                )}
              />
              <LinkButton
                href="/learn/resources"
                variant="ghost"
                className="mt-4"
              >
                Browse learning resources
              </LinkButton>
            </section>
          </>
        ) : path && pathCourses ? (
          <div className="max-w-3xl space-y-8">
            <p>
              {path.audience} The courses take about{" "}
              {pathCourses.reduce(
                (total, entry) => total + getCourseMinutes(entry),
                0,
              )}{" "}
              minutes.
            </p>
            <section>
              <h2 className="font-display text-3xl">What you’ll practise</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {path.objectives.map((goal) => (
                  <li key={goal}>{goal}</li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="font-display text-3xl">Follow this path</h2>
              <ol className="mt-4 list-decimal space-y-4 pl-7">
                {pathCourses.map((entry) => (
                  <li
                    key={entry.slug}
                    className="border-ink/15 bg-paper rounded-xl border p-4"
                  >
                    <Link
                      href={`/learn/courses/${entry.slug}`}
                      className="font-bold underline underline-offset-4"
                    >
                      {entry.title}
                    </Link>
                    <CourseFacts course={entry} />
                  </li>
                ))}
              </ol>
            </section>
            <section>
              <h2 className="font-display text-3xl">
                How to complete the path
              </h2>
              <p className="mt-2">{path.completion}</p>
            </section>
          </div>
        ) : page.section === "courses" ? (
          <>
            <CatalogFilters query={query} courses />
            <h2 className="font-display mt-8 mb-4 text-3xl">
              Courses{" "}
              <span className="text-ink/60 text-xl">
                ({filteredCourses.length})
              </span>
            </h2>
            {filteredCourses.length ? (
              <CourseGrid courses={filteredCourses} />
            ) : (
              <p>No courses match these filters.</p>
            )}
          </>
        ) : page.section === "paths" ? (
          <PathGrid paths={catalog.paths} />
        ) : page.section === "resources" ? (
          <>
            <CatalogFilters query={query} />
            <h2 className="font-display mt-8 mb-4 text-3xl">
              Resources{" "}
              <span className="text-ink/60 text-xl">({resources.length})</span>
            </h2>
            {resources.length ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {resources.map((resource) => (
                  <li
                    key={resource.id}
                    className="border-ink/15 bg-paper rounded-xl border p-5"
                  >
                    <p className="text-brand-orange-deep text-sm font-bold">
                      {resource.format} · {categories[resource.category]}
                    </p>
                    <h3 className="font-display mt-2 text-2xl">
                      {resource.format === "Guide" ? (
                        resource.title
                      ) : (
                        <Link
                          href={resource.href}
                          className="underline underline-offset-4"
                        >
                          {resource.title}
                        </Link>
                      )}
                    </h3>
                    <p className="text-ink/75 mt-2">{resource.description}</p>
                    {resource.format === "Guide" && (
                      <details className="mt-3">
                        <summary className="text-brand-orange-deep min-h-11 cursor-pointer py-2 font-semibold">
                          Read the guide
                        </summary>
                        <ol className="text-ink/80 list-decimal space-y-2 pl-5">
                          {resource.steps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      </details>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No resources match these filters.</p>
            )}
          </>
        ) : (
          <section className="border-ink/15 bg-paper rounded-2xl border p-6">
            {catalog.workshops.length ? (
              <ul className="space-y-6">
                {catalog.workshops.map((workshop) => (
                  <li key={`${workshop.title}-${workshop.startsAt}`}>
                    <p className="text-brand-orange-deep text-sm font-bold">
                      {workshop.format} · Registration{" "}
                      {workshop.registration.toLowerCase()}
                    </p>
                    <h2 className="font-display mt-1 text-2xl">
                      {workshop.title}
                    </h2>
                    <time dateTime={workshop.startsAt}>
                      {new Intl.DateTimeFormat("en-ET", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Africa/Addis_Ababa",
                      }).format(new Date(workshop.startsAt))}{" "}
                      EAT
                    </time>
                    <p>{workshop.instructor.name}</p>
                    <p>{workshop.description}</p>
                    <p>{workshop.participation}</p>
                    {workshop.href &&
                      (workshop.format === "Recorded" ||
                        workshop.registration === "Open") && (
                        <LinkButton href={workshop.href} className="mt-3">
                          {workshop.format === "Recorded"
                            ? "Watch recording"
                            : "Register"}
                        </LinkButton>
                      )}
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <h2 className="font-display text-3xl">
                  No workshops scheduled
                </h2>
                <p className="mt-2">
                  Join the reading circle for community updates and discussions.
                </p>
                <LinkButton href="/community" variant="ghost" className="mt-2">
                  Visit the community
                </LinkButton>
              </>
            )}
          </section>
        )}
      </Container>
    </>
  );
}
