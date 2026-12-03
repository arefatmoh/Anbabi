import Image from "next/image";
import Link from "next/link";

import {
  categories,
  getCourseLessons,
  getCourseMinutes,
  type Course,
  type LearningPath,
} from "@/lib/content/learn-catalog";

export function CourseFacts({ course }: { course: Course }) {
  return (
    <p className="text-ink/70 text-sm leading-6">
      {course.level} · {getCourseMinutes(course)} min ·{" "}
      {getCourseLessons(course).length} lessons · {course.access}
    </p>
  );
}

export function CourseCard({
  course,
  previewCurriculum = false,
}: {
  course: Course;
  previewCurriculum?: boolean;
}) {
  return (
    <li className="border-ink/15 bg-cream flex flex-col overflow-hidden rounded-2xl border">
      <Link
        href={`/learn/courses/${course.slug}`}
        className="group block flex-1 focus-visible:outline-offset-[-4px]"
      >
        <div className="bg-paper relative aspect-[2/1]">
          <Image
            src={course.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-contain p-5"
          />
        </div>
        <div className="grid gap-2 p-5">
          <p className="text-brand-orange-deep text-sm font-bold">
            {categories[course.category]}
          </p>
          <h3 className="font-display text-2xl leading-tight group-hover:underline">
            {course.title}
          </h3>
          <p className="text-ink/75 leading-7">{course.summary}</p>
          <p className="text-sm font-semibold">{course.instructor.name}</p>
          <CourseFacts course={course} />
        </div>
      </Link>
      {previewCurriculum && (
        <details className="border-ink/10 border-t px-5">
          <summary className="text-brand-orange-deep min-h-11 cursor-pointer py-3 text-sm font-bold">
            Preview curriculum
          </summary>
          <ol className="text-ink/80 list-decimal space-y-1 pb-4 pl-5 text-sm">
            {course.modules.map((module) => (
              <li key={module.title}>{module.title}</li>
            ))}
          </ol>
        </details>
      )}
    </li>
  );
}

export function CourseGrid({ courses }: { courses: readonly Course[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <CourseCard key={course.slug} course={course} />
      ))}
    </ul>
  );
}

export function PathGrid({ paths }: { paths: readonly LearningPath[] }) {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {paths.map((path) => (
        <li
          key={path.slug}
          className="border-ink/15 bg-paper rounded-2xl border"
        >
          <Link
            href={`/learn/paths/${path.slug}`}
            className="group block h-full p-6"
          >
            <p className="text-brand-orange-deep text-sm font-bold">
              {path.courseSlugs.length} courses in sequence
            </p>
            <h3 className="font-display mt-2 text-3xl group-hover:underline">
              {path.title}
            </h3>
            <p className="text-ink/75 mt-2 leading-7">{path.summary}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
