import { assets } from "@/lib/assets";
import type { Testimonial } from "@/lib/content-types";

export const categories = {
  "islamic-knowledge": "Islamic Knowledge",
  "intellectual-development": "Intellectual Development",
  "personal-development": "Personal Development",
  "reading-writing": "Reading and Writing",
  "leadership-society": "Leadership and Society",
  "digital-skills": "Digital Skills",
  "life-skills": "Life Skills",
} as const;

export type Category = keyof typeof categories;
export type Instructor = { name: string; introduction: string };
export type Assessment = {
  prompt: string;
  choices: readonly string[];
  answerIndex: number;
};
export type Assignment = { prompt: string; criteria: readonly string[] };
export type Lesson = {
  title: string;
  minutes: number;
  content:
    | { format: "text"; body: string }
    | { format: "video" | "audio" | "document" | "external"; href: string }
    | { format: "quiz"; assessment: Assessment };
  assignment?: Assignment;
};
export type Module = { title: string; lessons: readonly Lesson[] };
export type Course = {
  slug: string;
  title: string;
  summary: string;
  category: Category;
  level: "Beginner" | "Intermediate";
  format: "Reading and practice" | "Media and practice";
  access: "Free" | "Paid";
  image: string;
  instructor: Instructor;
  audience: string;
  prerequisites?: string;
  objectives: readonly string[];
  modules: readonly Module[];
  featured?: boolean;
};
export type LearningPath = {
  slug: string;
  title: string;
  summary: string;
  audience: string;
  objectives: readonly string[];
  courseSlugs: readonly string[];
  completion: string;
};
export type Workshop = {
  title: string;
  description: string;
  instructor: Instructor;
  startsAt: string;
  image?: string;
  format: "Live" | "Recorded";
  participation: string;
  registration: "Open" | "Closed";
  href?: string;
};
export type Resource = {
  id: string;
  title: string;
  description: string;
  category: Category;
} & (
  | { format: "Guide"; steps: readonly string[] }
  | {
      format: "Article" | "Book" | "Audio" | "Video" | "Document" | "External";
      href: string;
    }
);
export type Enrollment = {
  learnerId: string;
  courseSlug: string;
  enrolledAt: string;
};
export type LessonProgress = {
  enrollment: Enrollment;
  moduleIndex: number;
  lessonIndex: number;
  completedAt: string;
};

const editorialTeam: Instructor = {
  name: "Anbabi Learn",
  introduction:
    "Self-guided exercises for reading, reflection and discussion, developed for Read & Revive.",
};

const courses: readonly Course[] = [
  {
    slug: "read-with-intention",
    title: "Read with intention",
    summary:
      "Ask better questions, notice the author’s choices, and leave each chapter with an idea you can use.",
    category: "reading-writing",
    level: "Beginner",
    format: "Reading and practice",
    access: "Free",
    image: assets.illustrations.writingReflection,
    instructor: editorialTeam,
    audience:
      "Readers who want to remember and discuss more of what they read.",
    objectives: [
      "Choose a question before reading.",
      "Explain a passage in your own words.",
    ],
    featured: true,
    modules: [
      {
        title: "Before you turn the page",
        lessons: [
          {
            title: "Give the chapter a question",
            minutes: 8,
            content: {
              format: "text",
              body: "Read the chapter title and opening paragraph. Write a question you think the chapter might answer. Keep it beside you as you read, and change it if the author takes you somewhere unexpected.",
            },
          },
        ],
      },
      {
        title: "Make the idea your own",
        lessons: [
          {
            title: "Close the book and explain",
            minutes: 12,
            content: {
              format: "text",
              body: "Choose one passage and close the book. Explain its idea in two sentences without looking back. Compare your explanation with the text and underline where you added an assumption.",
            },
          },
        ],
      },
    ],
  },
  {
    slug: "from-notes-to-reflection",
    title: "From notes to reflection",
    summary:
      "Turn a line that stayed with you into a short reflection someone else can respond to.",
    category: "reading-writing",
    level: "Intermediate",
    format: "Reading and practice",
    access: "Free",
    image: assets.illustrations.voicesFromCircle,
    instructor: editorialTeam,
    audience:
      "Readers and circle members ready to share their thinking in writing.",
    prerequisites: "Bring one passage from a book you have read.",
    objectives: [
      "Connect a passage to an observation.",
      "Revise a reflection around one clear question.",
    ],
    featured: true,
    modules: [
      {
        title: "Draft and revise",
        lessons: [
          {
            title: "Start with one detail",
            minutes: 15,
            content: {
              format: "text",
              body: "Pick a phrase from your passage. Write what it made you notice about a concrete experience. Read the paragraph aloud and remove any sentence that could belong to almost any book.",
            },
          },
          {
            title: "Invite a response",
            minutes: 20,
            content: {
              format: "text",
              body: "End your reflection with an open question. Ask someone to underline one sentence that stayed with them. Use their response to decide what to expand and what to cut.",
            },
          },
        ],
      },
    ],
  },
  {
    slug: "weigh-a-claim",
    title: "Weigh a claim",
    summary:
      "Trace the evidence behind an argument and practise explaining where your confidence comes from.",
    category: "intellectual-development",
    level: "Beginner",
    format: "Reading and practice",
    access: "Free",
    image: assets.illustrations.singleReader,
    instructor: editorialTeam,
    audience:
      "Anyone who wants a repeatable way to examine a claim before sharing it.",
    objectives: [
      "Separate claims from evidence.",
      "Name what would change your mind.",
    ],
    modules: [
      {
        title: "From assertion to evidence",
        lessons: [
          {
            title: "Write down the claim",
            minutes: 15,
            content: {
              format: "text",
              body: "Choose a claim from an article. Put it in one sentence, then list the evidence offered for it. Follow one reference to its original source and check whether it supports the same claim.",
            },
          },
          {
            title: "Decide what would change your mind",
            minutes: 15,
            content: {
              format: "text",
              body: "Write down one possible finding that would lower your confidence. Compare that finding with what you have read. Explain what remains uncertain in one short paragraph.",
            },
          },
        ],
      },
    ],
  },
];

const paths: readonly LearningPath[] = [
  {
    slug: "thoughtful-reader",
    title: "The Thoughtful Reader",
    summary:
      "Move from asking a good question to sharing a reflection of your own.",
    audience: "Readers building a regular reading and writing practice.",
    objectives: [
      "Read a passage closely.",
      "Write a reflection grounded in the text.",
    ],
    courseSlugs: ["read-with-intention", "from-notes-to-reflection"],
    completion:
      "Complete the exercises in order and share one revised reflection with a reading partner.",
  },
  {
    slug: "critical-thinker",
    title: "The Critical Thinker",
    summary:
      "Read carefully, then follow a claim back to the evidence behind it.",
    audience: "Readers who want more confidence in evaluating arguments.",
    objectives: [
      "Summarize a claim fairly.",
      "Evaluate the evidence behind it.",
    ],
    courseSlugs: ["read-with-intention", "weigh-a-claim"],
    completion:
      "Complete the exercises and write a paragraph explaining what you know and what remains uncertain.",
  },
];

const workshops: readonly Workshop[] = [];

export function getCourseLessons(course: Course) {
  return course.modules.flatMap((module) => module.lessons);
}

export function getCourseMinutes(course: Course) {
  return getCourseLessons(course).reduce(
    (total, lesson) => total + lesson.minutes,
    0,
  );
}

const testimonials: readonly Testimonial[] = [
  {
    id: "learn-reading-sample",
    isMock: true,
    quote:
      "Starting a chapter with a question gave me something to look for. By the end, I had a point I wanted to bring to the reading circle.",
    name: "Sample Student",
    role: "Read with intention",
  },
  {
    id: "learn-reflection-sample",
    isMock: true,
    quote:
      "I used to collect pages of notes. Starting with one passage helped me turn those notes into a reflection I could share.",
    name: "Sample Student",
    role: "From notes to reflection",
  },
  {
    id: "learn-claim-sample",
    isMock: true,
    quote:
      "Following a claim back to its source made me slow down and ask what the evidence actually showed.",
    name: "Sample Student",
    role: "Weigh a claim",
  },
  {
    id: "learn-reading-recall-sample",
    isMock: true,
    quote:
      "Closing the book and explaining the passage in my own words showed me which part I needed to read again.",
    name: "Sample Student",
    role: "Read with intention",
  },
  {
    id: "learn-reflection-response-sample",
    isMock: true,
    quote:
      "Ending with a question made it easier for my reading partner to respond. Their answer gave me a clearer idea for the next draft.",
    name: "Sample Student",
    role: "From notes to reflection",
  },
  {
    id: "learn-claim-confidence-sample",
    isMock: true,
    quote:
      "Writing down what would change my mind helped me explain why I was still unsure about the claim.",
    name: "Sample Student",
    role: "Weigh a claim",
  },
];

export const learnCatalog = { courses, paths, workshops, testimonials };
export function getLessonId(
  courseSlug: string,
  moduleIndex: number,
  lessonIndex: number,
) {
  return `lesson-${courseSlug}-${moduleIndex + 1}-${lessonIndex + 1}`;
}
