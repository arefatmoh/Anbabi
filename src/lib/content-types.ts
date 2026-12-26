import type { LineIconName } from "@/components/ui/line-icon";

export type CycleStatus =
  "draft" | "upcoming" | "active" | "closing" | "completed" | "archived";

export type TimelineState =
  "completed" | "current" | "upcoming" | "missed" | "closing";

export type BookStatus =
  "current" | "completed-cycle" | "recommended" | "upcoming";
export type BookCoverTone = "charcoal" | "orange" | "paper";

export type BookCoverImage = {
  src: string;
  alt: string;
  sourceLabel?: string;
};

export type BookAuthorProfile = {
  name: string;
  photo?: { src: string; alt: string };
  /** Short introduction, one entry per paragraph. */
  bio: readonly string[];
};

export type BookChapter = { label: string; title: string };

export type MockBook = {
  isMock: boolean;
  slug: string;
  title: string;
  author: string;
  coverLabel: string;
  coverTone: BookCoverTone;
  coverImage?: BookCoverImage;
  description: string;
  longDescription: string;
  themes: readonly string[];
  category: string;
  status: BookStatus;
  statusLabel: string;
  language: string;
  readingTime: string;
  whyFeatured: string;
  readerFit: readonly string[];
  discussionPrompts: readonly string[];
  authorProfile?: BookAuthorProfile;
  chapters?: readonly BookChapter[];
};

export type ScheduleStep = {
  id: string;
  label: string;
  title: string;
  readingTarget: string;
  prompt: string;
  state: TimelineState;
};

export type ReadingCycle = {
  isMock: boolean;
  slug: string;
  status: CycleStatus;
  statusLabel: string;
  title: string;
  /** Genre the circle is reading in this cycle, shown as "Reading in {genre}". */
  genre?: string;
  shortDescription: string;
  book: MockBook;
  image?: BookCoverImage;
  /** First reading day (ISO date); the countdown line fills from here to `endDate`. */
  startDate?: string;
  /** Last reading day (ISO date, e.g. "2027-01-15"); starts the live countdown. */
  endDate?: string;
  dateLabel: string;
  durationLabel: string;
  targetLabel: string;
  /** Pages in the book. Lets readers log the page they reached. */
  pageCount?: number;
  whySelected: string;
  readerFit: readonly string[];
  schedule: readonly ScheduleStep[];
  prompts: readonly string[];
};

export type JourneyStep = {
  title: string;
  description: string;
};

export type HomeImpactStat = {
  value: number;
  suffix: string;
  label: string;
};

export type HomeProgram = {
  category: string;
  title: string;
  description: string;
  action: string;
  status: "open" | "closed";
  href: string;
  /** Last day to apply (ISO date, e.g. "2026-12-15"). For closed programs, the day it closed. */
  deadline?: string;
  /** Two or three short facts shown as chips, e.g. length, schedule, who it's for. */
  details?: readonly string[];
  /** Program poster, shown in the apply window when there is one (portrait works best). */
  poster?: { src: string; alt: string };
  /**
   * Google Form link for applications (the "Send → link" URL). Full
   * docs.google.com/forms links are shown inside the apply window; short
   * forms.gle links open in a new tab. Without one, the window says the form opens soon.
   */
  applyFormUrl?: string;
  /** Longer description for the apply window. */
  about?: string;
  /** The training content, step by step (e.g. week by week). */
  training?: readonly { label: string; title: string; description: string }[];
  /** What participants come away with. */
  outcomes?: readonly string[];
  /** Who the program is for. */
  audience?: string;
};

export type ArticleSection = {
  heading?: string;
  paragraphs: readonly string[];
  pullQuote?: string;
};

export type MockVoice = {
  section?: "youth" | "letters";
  isMock: boolean;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  author: string;
  authorNote: string;
  category: string;
  tags: readonly string[];
  publishedLabel: string;
  readingTime: string;
  /** The book the post reflects on, when there is one. */
  relatedBook?: string;
  relatedBookSlug?: string;
  featured: boolean;
  /** Illustration shown when the post has no photo. */
  cover: "voices" | "notebook" | "reader";
  /** Post photo (a file under /public). When set, it replaces the illustration. */
  photo?: { src: string; alt: string; caption?: string; credit?: string };
  sections: readonly ArticleSection[];
};

/**
 * A reading circle running alongside the main Anbabi cycle: a genre group led by the
 * team or a reader, with its own book and pace. `isMock` marks sample circles.
 */
export type ReadingCircle = {
  isMock: boolean;
  id: string;
  name: string;
  genre: string;
  ledBy: "team" | "reader";
  bookTitle: string;
  /** Optional subtitle, printed small on the drawn cover. */
  bookSubtitle?: string;
  bookAuthor: string;
  status: "running" | "starting";
  totalWeeks: number;
  /** Set while the circle is running. */
  currentWeek?: number;
  members: number;
  /** Shown while the circle is still open to join. */
  spotsLeft?: number;
  /** e.g. "Starts 15 Dec". */
  startLabel?: string;
  /** Leader's display name. */
  leader: string;
  /** e.g. "Saturdays · online". */
  rhythmLabel: string;
  /** One-line motto shown in the circle details. */
  tagline: string;
  /** Short description of the book and what the circle will explore. */
  about: string;
  /** The circle's ground rules. */
  rules: readonly string[];
  /** What the circle expects from each member. */
  expectations: readonly string[];
  /** Colour of the drawn cover when there is no cover image. */
  coverTone: "orange" | "charcoal" | "paper";
  coverImage?: { src: string; alt: string };
};

/** A perk or benefit Anbabi gives readers (shown in circle details and the perks section). */
export type ReaderPerk = {
  title: string;
  description: string;
  /** Line-art icon shown with the perk. */
  icon: LineIconName;
};

/** A short quote from a reader. `isMock` marks sample quotes that must be replaced with real, permissioned ones. */
export type Testimonial = {
  isMock: boolean;
  id: string;
  quote: string;
  name: string;
  /** Short context shown under the name, e.g. "Reader since 2025". */
  role: string;
};

export type CommunityPlatform = {
  isMock: true;
  id: "telegram" | "website" | "facebook";
  name: string;
  role: string;
  description: string;
  highlights: readonly string[];
  actionLabel?: string;
  actionHref?: string;
  external?: boolean;
  featured?: boolean;
  icon: "discussion" | "book" | "share";
};

export type CommunityRhythmStep = {
  id: string;
  label: string;
  title: string;
  description: string;
};

export type CommunityPrinciple = {
  title: string;
  description: string;
};

export type AboutValue = {
  title: string;
  description: string;
};

export type AboutTrustMarker = {
  title: string;
  description: string;
  href: string;
  actionLabel: string;
};

export type AboutCopy = {
  isMock: true;
  definition: string;
  problem: readonly string[];
  mission: string;
  vision: string;
};

export type ContactInquiry = {
  isMock: true;
  id:
    | "general"
    | "partnership"
    | "volunteer"
    | "book-suggestion"
    | "article-interest"
    | "program";
  title: string;
  label: string;
  description: string;
  details: readonly string[];
  actionLabel: string;
  actionHref: string;
  external?: boolean;
  icon: "envelope" | "discussion" | "book" | "notebook";
};

export type ContactPrinciple = {
  title: string;
  description: string;
};

export type ShopItem = {
  isMock: true;
  id: string;
  name: string;
  category: string;
  priceLabel: string;
  description: string;
  details: readonly string[];
  icon: "notebook" | "bookmark" | "bookStack" | "openBook";
};

/**
 * A time-limited offer on one shop item, shown as a promo banner (for example
 * at the bottom of the Books page). `isMock` marks a sample offer, which only
 * shows in development so no invented discount reaches the live site.
 */
export type ShopPromo = {
  isMock: boolean;
  /** The shop item's id; the banner links to it on the shop page. */
  itemId: string;
  eyebrow: string;
  title: string;
  /** A word or phrase from the title to highlight. */
  titleHighlight?: string;
  description: string;
  priceLabel: string;
  originalPriceLabel: string;
  /** e.g. "20%". */
  discountLabel: string;
  /** e.g. "Ends 31 Dec". */
  endsLabel: string;
  /** When the offer ends (ISO date-time), for the live countdown. */
  endsAt: string;
  /** e.g. "Save 90 ETB". */
  savingLabel: string;
  /** Optional code readers mention when ordering. */
  code?: string;
  /** Short line on the drawn product, e.g. "A5 · 120 pages". */
  productNote: string;
  perks: readonly string[];
};

export type ShopOrderStep = {
  title: string;
  description: string;
};

export type Announcement = {
  id: string;
  label: string;
  text: string;
  href: string;
};

export type LearnGuide = {
  isMock: true;
  id: string;
  title: string;
  category: string;
  readingTime: string;
  description: string;
  steps: readonly string[];
  icon: "openBook" | "notebook" | "discussion" | "lightBulb";
};

export type PolicySection = {
  title: string;
  body: readonly string[];
  bullets?: readonly string[];
};

export type PolicyPageContent = {
  isMock: true;
  slug: "privacy" | "community-guidelines";
  eyebrow: string;
  title: string;
  description: string;
  intro: readonly string[];
  sections: readonly PolicySection[];
  closingTitle: string;
  closingBody: string;
};
