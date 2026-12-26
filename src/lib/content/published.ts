import { contentSource, contentRequest } from "./supabase";
import type {
  ArticleSection,
  HomeProgram,
  MockBook,
  MockVoice,
} from "@/lib/content-types";

type Row = Record<string, string | null>;
type Media = {
  title: string;
  cover_url?: string | null;
  cover_alt?: string | null;
};

/** A picture the website may show: a secure address or one of its own files. */
export function publicImage(src: string | null | undefined, alt: string) {
  return src && /^(https:\/\/|\/assets\/[\w./-]+$)/.test(src)
    ? { src, alt }
    : undefined;
}

function image(row: Media) {
  return publicImage(row.cover_url, row.cover_alt || row.title);
}

async function rows<T>(query: string): Promise<T[] | null> {
  if (!contentSource()) return null;
  const result: T[] = [];
  for (let offset = 0; ; offset += 100) {
    const page = await contentRequest<T[]>(
      `/rest/v1/${query}&approved_for_production=eq.true&is_mock=eq.false&limit=100&offset=${offset}`,
    );
    result.push(...page);
    if (page.length < 100) return result;
  }
}

export async function publishedBooks(): Promise<MockBook[] | null> {
  type Book = Row &
    Media & {
      slug: string;
      author: string;
      description: string;
      category: string;
      language: string;
      status: "current" | "completed" | "recommended" | "upcoming";
      cover_tone: MockBook["coverTone"];
    };
  return (
    (
      await rows<Book>(
        "books?select=*&status=in.(recommended,current,upcoming,completed)&order=sort_order,slug",
      )
    )?.map((book) => ({
      isMock: false,
      slug: book.slug,
      title: book.title,
      author: book.author,
      category: book.category,
      language: book.language,
      description: book.description,
      longDescription: book.long_description || book.description,
      status: book.status === "completed" ? "completed-cycle" : book.status,
      statusLabel: book.status_label || book.status,
      coverTone: book.cover_tone,
      coverLabel: book.cover_label || book.category,
      coverImage: image(book),
      themes: [],
      readerFit: [],
      discussionPrompts: [],
      readingTime: book.reading_time_label || "",
      whyFeatured: book.why_featured || book.description,
    })) ?? null
  );
}

export async function publishedVoices(): Promise<MockVoice[] | null> {
  type Post = Media & {
    slug: string;
    excerpt: string;
    subtitle: string | null;
    author_display_name: string | null;
    author_note: string | null;
    published_at: string;
    reading_time_label: string | null;
    featured: boolean;
    body: ArticleSection[];
  };
  return (
    (
      await rows<Post>(
        "blog_posts?select=*&status=eq.published&order=featured.desc,published_at.desc,slug",
      )
    )?.map((post) => ({
      isMock: false,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      subtitle: post.subtitle || post.excerpt,
      author: post.author_display_name || "Anbabi",
      authorNote: post.author_note || "",
      category: "Reflections",
      tags: [],
      publishedLabel: new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeZone: "Africa/Addis_Ababa",
      }).format(new Date(post.published_at)),
      readingTime: post.reading_time_label || "Article",
      cover: "voices",
      photo: image(post),
      featured: post.featured,
      sections: Array.isArray(post.body)
        ? post.body.filter(
            (section) => section && Array.isArray(section.paragraphs),
          )
        : [],
    })) ?? null
  );
}

export async function publishedPrograms(): Promise<HomeProgram[] | null> {
  type Program = Media & {
    description: string;
    program_type: string;
    registration_link: string | null;
    status: string;
  };
  return (
    (await rows<Program>("programs?select=*&order=sort_order,slug"))?.map(
      (program) => ({
        title: program.title,
        category: program.program_type,
        description: program.description,
        action: "Apply now",
        status: program.status === "open" ? "open" : "closed",
        href: "/programs",
        applyFormUrl: program.registration_link?.startsWith("https://")
          ? program.registration_link
          : undefined,
        poster: image(program),
      }),
    ) ?? null
  );
}
