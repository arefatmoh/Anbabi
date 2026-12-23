import {
  publishedBooks,
  publishedPrograms,
  publishedVoices,
} from "@/lib/content/published";
import { learnCatalog, type Resource } from "@/lib/content/learn-catalog";
import type {
  Announcement,
  AboutCopy,
  AboutTrustMarker,
  AboutValue,
  CommunityPlatform,
  CommunityPrinciple,
  CommunityRhythmStep,
  ContactInquiry,
  ContactPrinciple,
  JourneyStep,
  HomeImpactStat,
  HomeProgram,
  MockBook,
  MockVoice,
  PolicyPageContent,
  ReadingCycle,
  ShopItem,
  ShopOrderStep,
  ShopPromo,
  ReadingCircle,
  Testimonial,
} from "@/lib/content-types";
import {
  aboutCopy,
  aboutTrustMarkers,
  aboutValues,
  communityGuidelinesPolicy,
  communityPlatforms,
  communityPrinciples,
  communityRecognition,
  communityRhythm,
  contactInquiries,
  contactPrinciples,
  mockBooks,
  privacyPolicy,
  mockCurrentCycle,
  mockVoices,
  readingJourney,
  homeImpactStats,
  homePrograms,
  learnGuides,
  shopItems,
  shopOrderSteps,
  shopPromo,
  readingCircles,
  testimonials,
} from "@/lib/mock-content";

export type HomeContent = {
  currentCycle: ReadingCycle;
  featuredVoices: readonly MockVoice[];
  journey: readonly JourneyStep[];
  impactStats: readonly HomeImpactStat[];
  programs: readonly HomeProgram[];
  testimonials: readonly Testimonial[];
};

export type CurrentCycleContent = {
  currentCycle: ReadingCycle;
  relatedVoices: readonly MockVoice[];
};

export type BooksContent = {
  books: readonly MockBook[];
  currentBook: MockBook;
  currentCycle: ReadingCycle;
  voices: readonly MockVoice[];
};

export type ContactContent = {
  inquiries: readonly ContactInquiry[];
  principles: readonly ContactPrinciple[];
  currentCycle: ReadingCycle;
};
export type AboutContent = {
  copy: AboutCopy;
  values: readonly AboutValue[];
  trustMarkers: readonly AboutTrustMarker[];
  journey: readonly JourneyStep[];
  currentCycle: ReadingCycle;
};
export type CommunityContent = {
  platforms: readonly CommunityPlatform[];
  rhythm: readonly CommunityRhythmStep[];
  principles: readonly CommunityPrinciple[];
  recognition: readonly string[];
  currentCycle: ReadingCycle;
};
export type ShopContent = {
  items: readonly ShopItem[];
  orderSteps: readonly ShopOrderStep[];
  currentCycle: ReadingCycle;
};
export type BookDetailContent = {
  book: MockBook;
  currentCycle: ReadingCycle;
  relatedCycle: ReadingCycle | null;
  relatedVoices: readonly MockVoice[];
  recommendations: readonly MockBook[];
};

/**
 * Public content access boundary.
 *
 * Development currently resolves from centralized mock records. During the
 * Supabase phase, these functions become server-side database queries backed
 * by the same records and managed through the admin dashboard. Page components
 * must not import the mock dataset directly.
 */
export async function getHomeContent(): Promise<HomeContent> {
  return {
    currentCycle: mockCurrentCycle,
    featuredVoices: (await getVoices()).slice(0, 3),
    journey: readingJourney,
    // Figures confirmed by the project owner for public use (Nov 2026).
    impactStats: homeImpactStats,
    programs: (await publishedPrograms()) ?? homePrograms,
    // Sample quotes appear only in development; the live site shows real (isMock: false) ones only.
    testimonials:
      process.env.NODE_ENV === "development"
        ? testimonials
        : testimonials.filter((item) => !item.isMock),
  };
}

export async function getCurrentCycleContent(): Promise<CurrentCycleContent> {
  return {
    currentCycle: mockCurrentCycle,
    relatedVoices: (await getVoices()).filter(
      (voice) => voice.relatedBookSlug === mockCurrentCycle.book.slug,
    ),
  };
}

/** Circles reading alongside the main cycle. Sample circles appear only in development. */
export async function getReadingCircles(): Promise<readonly ReadingCircle[]> {
  return process.env.NODE_ENV === "development"
    ? readingCircles
    : readingCircles.filter((circle) => !circle.isMock);
}

export async function getCycleBySlug(
  slug: string,
): Promise<ReadingCycle | null> {
  return slug === mockCurrentCycle.slug ? mockCurrentCycle : null;
}

export async function getCycleSlugs(): Promise<readonly string[]> {
  return [mockCurrentCycle.slug];
}

export async function getVoices(): Promise<readonly MockVoice[]> {
  return (await publishedVoices()) ?? mockVoices;
}

export async function getVoiceBySlug(slug: string): Promise<MockVoice | null> {
  return (await getVoices()).find((voice) => voice.slug === slug) ?? null;
}

export async function getVoiceSlugs(): Promise<readonly string[]> {
  return (await getVoices()).map((voice) => voice.slug);
}

export async function getBooksContent(): Promise<BooksContent> {
  return {
    books: await getBooks(),
    currentBook: mockCurrentCycle.book,
    currentCycle: mockCurrentCycle,
    voices: await getVoices(),
  };
}

export async function getBooks(): Promise<readonly MockBook[]> {
  return (await publishedBooks()) ?? mockBooks;
}

export async function getBookBySlug(slug: string): Promise<MockBook | null> {
  return (await getBooks()).find((book) => book.slug === slug) ?? null;
}

export async function getBookSlugs(): Promise<readonly string[]> {
  return (await getBooks()).map((book) => book.slug);
}

export async function getBookDetailContent(
  slug: string,
): Promise<BookDetailContent | null> {
  const books = await getBooks();
  const book = books.find((item) => item.slug === slug);
  if (!book) return null;

  return {
    book,
    currentCycle: mockCurrentCycle,
    relatedCycle:
      mockCurrentCycle.book.slug === book.slug ? mockCurrentCycle : null,
    relatedVoices: (await getVoices()).filter(
      (voice) => voice.relatedBookSlug === book.slug,
    ),
    recommendations: books.filter((item) => item.slug !== book.slug),
  };
}

export async function getCommunityContent(): Promise<CommunityContent> {
  return {
    platforms: communityPlatforms,
    rhythm: communityRhythm,
    principles: communityPrinciples,
    recognition: communityRecognition,
    currentCycle: mockCurrentCycle,
  };
}

export async function getAboutContent(): Promise<AboutContent> {
  return {
    copy: aboutCopy,
    values: aboutValues,
    trustMarkers: aboutTrustMarkers,
    journey: readingJourney,
    currentCycle: mockCurrentCycle,
  };
}
export async function getContactContent(): Promise<ContactContent> {
  return {
    inquiries: contactInquiries,
    principles: contactPrinciples,
    currentCycle: mockCurrentCycle,
  };
}

/** Rotating top-bar news, derived from the newest published content. */
export async function getAnnouncements(): Promise<readonly Announcement[]> {
  const latestVoice = (await getVoices())[0];
  const openPrograms = homePrograms.filter(
    (program) => program.status === "open",
  );
  const pricedShopItems = shopItems.filter(
    (item) =>
      process.env.NODE_ENV === "development" && /\d/.test(item.priceLabel),
  );

  return [
    {
      id: `cycle:${mockCurrentCycle.slug}`,
      label: "Now reading",
      text: mockCurrentCycle.title,
      href: `/cycles/${mockCurrentCycle.slug}`,
    },
    {
      id: `book:${mockCurrentCycle.book.slug}`,
      label: "Get the book",
      text: `${mockCurrentCycle.book.title} by ${mockCurrentCycle.book.author}, order your copy`,
      href: "/shop",
    },
    ...pricedShopItems.map((item) => ({
      id: `shop:${item.id}`,
      label: "In the shop",
      text: `${item.name}, ${item.priceLabel}`,
      href: "/shop",
    })),
    ...(latestVoice
      ? [
          {
            id: `voice:${latestVoice.slug}`,
            label: "New on the blog",
            text: latestVoice.title,
            href: `/voices/${latestVoice.slug}`,
          },
        ]
      : []),
    ...openPrograms.map((program) => ({
      id: `program:${program.title}`,
      label: "Applications open",
      text: program.title,
      href: "/programs",
    })),
  ];
}

export type AppContent = {
  currentCycle: ReadingCycle;
  voices: readonly MockVoice[];
  books: readonly MockBook[];
  programs: readonly HomeProgram[];
  announcements: readonly Announcement[];
};

/** Everything the reader app (/app) needs from the shared content source. */
export async function getAppContent(): Promise<AppContent> {
  return {
    currentCycle: mockCurrentCycle,
    voices: await getVoices(),
    books: await getBooks(),
    programs: (await publishedPrograms()) ?? homePrograms,
    announcements: await getAnnouncements(),
  };
}

export type ProgramsContent = {
  programs: readonly HomeProgram[];
  currentCycle: ReadingCycle;
};

export async function getProgramsContent(): Promise<ProgramsContent> {
  return {
    programs: (await publishedPrograms()) ?? homePrograms,
    currentCycle: mockCurrentCycle,
  };
}

export async function getLearnContent() {
  const now = Date.now();
  const upcomingWorkshops = learnCatalog.workshops
    .filter(
      (workshop) =>
        workshop.format === "Live" && Date.parse(workshop.startsAt) >= now,
    )
    .sort(
      (first, second) =>
        Date.parse(first.startsAt) - Date.parse(second.startsAt),
    )
    .slice(0, 2);
  return { currentCycle: mockCurrentCycle, upcomingWorkshops };
}

/**
 * The current shop offer with its item, or null. Sample offers appear only in
 * development, so the live site never shows an invented discount.
 */
export async function getShopPromo(): Promise<{
  promo: ShopPromo;
  item: ShopItem;
} | null> {
  if (
    shopPromo.isMock &&
    (process.env.NODE_ENV !== "development" ||
      process.env.NEXT_PUBLIC_SUPABASE_URL)
  )
    return null;
  const item = shopItems.find((entry) => entry.id === shopPromo.itemId);
  return item ? { promo: shopPromo, item } : null;
}

export async function getShopContent(): Promise<ShopContent> {
  return {
    items: shopItems,
    orderSteps: shopOrderSteps,
    currentCycle: mockCurrentCycle,
  };
}

export async function getPrivacyContent(): Promise<PolicyPageContent> {
  return privacyPolicy;
}

export async function getCommunityGuidelinesContent(): Promise<PolicyPageContent> {
  return communityGuidelinesPolicy;
}

export async function getLearnCatalog() {
  const resources: Resource[] = learnGuides.map((guide) => ({
    id: guide.id,
    title: guide.title,
    description: guide.description,
    category: "reading-writing",
    format: "Guide",
    steps: guide.steps,
  }));

  return {
    ...learnCatalog,
    resources,
    testimonials: learnCatalog.testimonials.filter(
      (item) => !item.isMock || process.env.NODE_ENV === "development",
    ),
  };
}
