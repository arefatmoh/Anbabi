import { endLabel, getPublishedCycles } from "@/lib/content/published-cycles";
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
  readerAccountPrivacySection,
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
import { readerAccountsEnabled } from "@/lib/reader/account-config";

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
async function getCurrentCycle() {
  const cycles = await getPublishedCycles();
  return (
    cycles.find(
      ({ cycle, featured }) =>
        featured && (cycle.status === "active" || cycle.status === "closing"),
    )?.cycle ?? mockCurrentCycle
  );
}

/** Published cycles, plus the built-in one, which is past once another is current. */
async function getCycles(): Promise<ReadingCycle[]> {
  const cycles = (await getPublishedCycles()).map(({ cycle }) => cycle);
  if (cycles.some(({ slug }) => slug === mockCurrentCycle.slug)) return cycles;
  const { slug } = await getCurrentCycle();
  if (slug === mockCurrentCycle.slug) return [mockCurrentCycle, ...cycles];
  return [
    ...cycles,
    {
      ...mockCurrentCycle,
      status: "completed",
      statusLabel: "Completed",
      dateLabel: endLabel(mockCurrentCycle.endDate ?? "", true),
      endDate: undefined,
      book: {
        ...mockCurrentCycle.book,
        status: "completed-cycle",
        statusLabel: "Completed cycle",
        coverLabel: "Past Reading Cycle",
      },
    },
  ];
}

export async function getHomeContent(): Promise<HomeContent> {
  return {
    currentCycle: await getCurrentCycle(),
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
  const currentCycle = await getCurrentCycle();
  return {
    currentCycle,
    relatedVoices: (await getVoices()).filter(
      (voice) => voice.relatedBookSlug === currentCycle.book.slug,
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
  return (await getCycles()).find((cycle) => cycle.slug === slug) ?? null;
}

export async function getCycleSlugs(): Promise<readonly string[]> {
  return (await getCycles()).map((cycle) => cycle.slug);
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
  const currentCycle = await getCurrentCycle();
  return {
    books: await getBooks(),
    currentBook: currentCycle.book,
    currentCycle,
    voices: await getVoices(),
  };
}

export async function getBooks(): Promise<readonly MockBook[]> {
  // The cycles know their own books best, with the one being read now first.
  const { slug } = await getCurrentCycle();
  const read = (await getCycles())
    .map(({ book }) => book)
    .sort((a, b) => Number(b.slug === slug) - Number(a.slug === slug));
  const known = new Set(read.map((book) => book.slug));
  const others = (await publishedBooks()) ?? mockBooks;
  return [...read, ...others.filter((book) => !known.has(book.slug))];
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

  const currentCycle = await getCurrentCycle();
  return {
    book,
    currentCycle,
    relatedCycle: currentCycle.book.slug === book.slug ? currentCycle : null,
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
    currentCycle: await getCurrentCycle(),
  };
}

export async function getAboutContent(): Promise<AboutContent> {
  return {
    copy: aboutCopy,
    values: aboutValues,
    trustMarkers: aboutTrustMarkers,
    journey: readingJourney,
    currentCycle: await getCurrentCycle(),
  };
}
export async function getContactContent(): Promise<ContactContent> {
  return {
    inquiries: contactInquiries,
    principles: contactPrinciples,
    currentCycle: await getCurrentCycle(),
  };
}

/** Rotating top-bar news, derived from the newest published content. */
export async function getAnnouncements(): Promise<readonly Announcement[]> {
  const currentCycle = await getCurrentCycle();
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
      id: `cycle:${currentCycle.slug}`,
      label: "Now reading",
      text: currentCycle.title,
      href: `/cycles/${currentCycle.slug}`,
    },
    {
      id: `book:${currentCycle.book.slug}`,
      label: "Get the book",
      text: `${currentCycle.book.title} by ${currentCycle.book.author}, order your copy`,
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
    currentCycle: await getCurrentCycle(),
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
    currentCycle: await getCurrentCycle(),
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
  return { currentCycle: await getCurrentCycle(), upcomingWorkshops };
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
    currentCycle: await getCurrentCycle(),
  };
}

export async function getPrivacyContent(): Promise<PolicyPageContent> {
  if (!readerAccountsEnabled) return privacyPolicy;
  const [browsing, ...rest] = privacyPolicy.sections;
  return {
    ...privacyPolicy,
    sections: [browsing, readerAccountPrivacySection, ...rest],
  };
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
