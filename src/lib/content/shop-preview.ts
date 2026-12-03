import { mockBooks } from "@/lib/mock-content";
import { readingCircleBooks } from "@/lib/reading-circle-books";
import type {
  ShopCollection,
  ShopProduct,
  ShopVariant,
} from "@/lib/content/shop-types";

const photo = (name: string, alt = "") => ({
  src: `/assets/shop/${name}.webp`,
  alt,
});

export const shopPhotos = {
  story: photo(
    "reading-story",
    "A reader turning a book page at a wooden table",
  ),
  hero: photo(
    "editorial-shelf",
    "Concept photograph of books, a reading journal and a canvas tote",
  ),
  journal: photo(
    "journal",
    "Anbabi reading journal concept in rust-colored linen",
  ),
  journalOpen: photo("journal-open", "Open ruled reading journal concept"),
  bookmarks: photo(
    "bookmarks",
    "Orange, cream and ink paper bookmarks concept",
  ),
  sleeve: photo("sleeve", "Olive cloth book sleeve concept"),
  tote: photo("tote", "Natural canvas Anbabi tote concept"),
  shirt: photo("shirt", "Cream Anbabi T-shirt concept"),
  notebook: photo("notebook", "Ivory spiral notebook concept"),
  planner: photo("planner", "Printed weekly planning sheets concept"),
  digital: photo("digital", "Tablet displaying a reading worksheet concept"),
  starter: photo(
    "starter-bundle",
    "Concept arrangement of an Anbabi tote, journal and bookmark",
  ),
  productive: photo(
    "productive-bundle",
    "Concept arrangement of a book, notebook and planner sheets",
  ),
  thoughtful: photo(
    "thoughtful-bundle",
    "Concept arrangement of reading books, journal and bookmarks",
  ),
};

function variant(sku: string, price: number, name = "Standard"): ShopVariant {
  return {
    sku,
    name,
    price_minor: price * 100,
    compare_at_minor: null,
    stock: null,
  };
}

const bookPrices: Record<string, number> = {
  "deep-work": 1450,
  "atomic-habits": 1650,
  "the-productive-muslim": 1300,
  "principles-of-state-and-government-in-islam": 950,
  "animal-farm": 780,
  "eat-that-frog": 1050,
  "who-moved-my-cheese": 990,
};

const bookEditions: Partial<Record<string, Record<string, string>>> = {
  "deep-work": {
    Publisher: "Grand Central Publishing",
    ISBN: "9781455586691",
    Year: "2016",
  },
  "atomic-habits": { Publisher: "Avery", ISBN: "9780735211292", Year: "2018" },
  "animal-farm": { ISBN: "9780141182704" },
  "eat-that-frog": {
    ISBN: "9781576754221",
    Pages: "128",
    Format: "Paperback",
    Year: "2007",
  },
  "who-moved-my-cheese": {
    ISBN: "9780399144462",
    Pages: "96",
    Format: "Hardcover",
    Year: "1998",
  },
  "the-productive-muslim": { ISBN: "9781905837380" },
};

const catalogBooks = new Map(
  [...mockBooks, ...readingCircleBooks].map((book) => [book.slug, book]),
);
const books: ShopProduct[] = [...catalogBooks.values()].flatMap((book) => {
  const price = bookPrices[book.slug];
  if (!price || !book.coverImage) return [];
  const slug =
    book.slug === "principles-of-state-and-government-in-islam"
      ? "cycle-book-copy"
      : book.slug;
  return [
    {
      slug,
      title: book.title,
      category_slug: "books",
      type: "physical",
      description: book.longDescription ?? book.description,
      specifications: {
        Author: book.author,
        Language: book.language ?? "English",
        ...bookEditions[book.slug],
      },
      images: [
        {
          ...book.coverImage,
          src:
            book.slug === "principles-of-state-and-government-in-islam"
              ? book.coverImage.src
              : `/assets/shop/${book.slug}.jpg`,
        },
      ],
      variants: [variant(slug.toUpperCase(), price)],
      featured: [
        "atomic-habits",
        "deep-work",
        "the-productive-muslim",
      ].includes(book.slug),
      published_at: slug === "cycle-book-copy" ? "2026-11-19" : null,
      is_mock: true,
    },
  ];
});

type Concept = {
  slug: string;
  title: string;
  description: string;
  category_slug: string;
  type?: ShopProduct["type"];
  specifications: ShopProduct["specifications"];
  images: ShopProduct["images"];
  price: number;
  featured?: boolean;
  published_at?: string;
  variants?: ShopProduct["variants"];
};

const concepts: readonly Concept[] = [
  {
    slug: "reading-tracker",
    title: "Anbabi Reading Tracker",
    description:
      "A pocket-sized log for book titles, reading dates, and the books you want to revisit.",
    category_slug: "reading-essentials",
    specifications: { Size: "A6", Format: "Printed booklet", Pages: "48" },
    images: [
      photo("tracker", "Concept reading tracker with a book and date grid"),
    ],
    price: 290,
  },
  {
    slug: "anbabi-notebook",
    title: "Anbabi Clothbound Notebook",
    description:
      "An ivory clothbound notebook with an orange spine for ideas worth keeping.",
    category_slug: "merchandise",
    specifications: {
      Size: "A5",
      Binding: "Clothbound hardcover",
      Colour: "Ivory and orange",
    },
    images: [
      photo(
        "anbabi-notebook",
        "Concept clothbound notebook with the Anbabi wordmark",
      ),
    ],
    price: 520,
    published_at: "2026-11-30",
  },
  {
    slug: "collector-bookmarks",
    title: "Anbabi Collector Bookmark Set",
    description:
      "Four patterned bookmarks presented together in a cream gift sleeve.",
    category_slug: "merchandise",
    specifications: {
      Contents: "Four bookmarks and a presentation sleeve",
      Finish: "Gold-tone geometric details",
    },
    images: [
      photo(
        "collector-bookmarks",
        "Four concept bookmarks in a cream presentation sleeve",
      ),
    ],
    price: 420,
  },
  {
    slug: "reflection-journal",
    title: "Anbabi Reading Journal",
    description:
      "Keep the line that stays with you, then turn it into a question for your next reading circle.",
    category_slug: "reading-essentials",
    specifications: {
      Size: "A5",
      Pages: "120",
      Binding: "Linen hardcover",
      Colour: "Rust",
    },
    images: [shopPhotos.journal, shopPhotos.journalOpen],
    price: 450,
    featured: true,
    published_at: "2026-11-28",
  },
  {
    slug: "bookmark-set",
    title: "Minimalist Bookmarks",
    description:
      "Three thick matte bookmarks in orange, cream and ink for the books you keep returning to.",
    category_slug: "reading-essentials",
    specifications: {
      Material: "Matte card",
      Contents: "Three paper bookmarks",
    },
    images: [shopPhotos.bookmarks],
    price: 150,
  },
  {
    slug: "book-sleeve",
    title: "Canvas Book Sleeve",
    description:
      "An olive sleeve with a soft lining for keeping a paperback in good shape on the move.",
    category_slug: "reading-essentials",
    specifications: {
      Colour: "Olive",
      Material: "Cotton canvas",
      Fit: "Standard paperback",
    },
    images: [shopPhotos.sleeve],
    price: 620,
    published_at: "2026-11-29",
  },
  {
    slug: "study-notebook",
    title: "Field Notes Study Notebook",
    description:
      "An ivory spiral notebook for reading notes, lectures, and ideas you want to revisit.",
    category_slug: "reading-essentials",
    specifications: { Size: "A5", Pages: "96", Binding: "Spiral" },
    images: [shopPhotos.notebook],
    price: 360,
  },
  {
    slug: "reading-planner",
    title: "Reading Planner Pad",
    description:
      "Undated tear-off sheets with a weekly reading plan and space for one thing to look up.",
    category_slug: "reading-essentials",
    specifications: { Sheets: "40", Size: "A5" },
    images: [shopPhotos.planner],
    price: 330,
  },
  {
    slug: "reading-tote",
    title: "Anbabi Canvas Tote",
    description:
      "A natural cotton carryall for a book, a journal, and the things you bring to a circle.",
    category_slug: "merchandise",
    specifications: {
      Material: "Cotton canvas",
      Colour: "Natural",
      Print: "Anbabi wordmark",
    },
    images: [shopPhotos.tote],
    price: 600,
    featured: true,
  },
  {
    slug: "anbabi-tee",
    title: "Anbabi Reading T-shirt",
    description:
      "A relaxed cream cotton T-shirt with a small terracotta Anbabi print.",
    category_slug: "merchandise",
    specifications: {
      Material: "Cotton jersey",
      Colour: "Cream",
      Fit: "Relaxed",
    },
    images: [shopPhotos.shirt],
    price: 950,
    published_at: "2026-12-02",
    variants: ["S", "M", "L", "XL"].map((size) =>
      variant(`ANBABI-TEE-${size}`, 950, `Cream · ${size}`),
    ),
  },
  {
    slug: "digital-reading-planner",
    title: "Digital Reading Planner",
    description:
      "Track books, reading time, and reflections in a weekly, undated planner.",
    category_slug: "digital",
    type: "digital",
    specifications: {
      Format: "PDF",
      Print: "A4 or A5",
      License: "Personal use",
    },
    images: [shopPhotos.planner],
    price: 220,
    published_at: "2026-12-01",
  },
  {
    slug: "book-review-template",
    title: "Book Review Template",
    description:
      "A guided worksheet for writing a concise review grounded in the text.",
    category_slug: "digital",
    type: "digital",
    specifications: { Format: "PDF", Print: "A4", License: "Personal use" },
    images: [shopPhotos.digital],
    price: 140,
  },
  {
    slug: "weekly-study-planner",
    title: "Weekly Study Planner",
    description:
      "An undated weekly worksheet with space for priorities, sessions, and a short review.",
    category_slug: "digital",
    type: "digital",
    specifications: { Format: "PDF", Print: "A4", License: "Personal use" },
    images: [shopPhotos.planner],
    price: 180,
  },
  {
    slug: "reader-starter-kit",
    title: "Reader’s Starter Kit",
    description: "The pieces you need to carry your reading habit with you.",
    category_slug: "bundles",
    type: "bundle",
    specifications: {
      Includes: "Reading Journal, Minimalist Bookmarks, Anbabi Canvas Tote",
    },
    images: [shopPhotos.starter],
    price: 1100,
  },
  {
    slug: "productive-mind-bundle",
    title: "The Productive Mind Bundle",
    description:
      "Create time for concentrated work and turn that time into a plan you can follow.",
    category_slug: "bundles",
    type: "bundle",
    specifications: {
      Includes: "Deep Work, Study Notebook, Reading Planner Pad",
    },
    images: [shopPhotos.productive],
    price: 1950,
  },
  {
    slug: "thoughtful-reader-bundle",
    title: "The Thoughtful Reader Collection",
    description:
      "Two short books for a discussion, plus room to write what you think.",
    category_slug: "bundles",
    type: "bundle",
    specifications: {
      Includes:
        "Animal Farm, Who Moved My Cheese?, Reading Journal, Minimalist Bookmarks",
    },
    images: [shopPhotos.thoughtful],
    price: 2200,
    featured: true,
  },
];

export const previewProducts: readonly ShopProduct[] = [
  ...books,
  ...concepts.map(({ price, ...item }): ShopProduct => ({
    ...item,
    type: item.type ?? "physical",
    variants: item.variants ?? [variant(item.slug.toUpperCase(), price)],
    featured: item.featured ?? false,
    published_at: item.published_at ?? null,
    is_mock: true,
  })),
];

export const previewCollections: readonly ShopCollection[] = [
  {
    slug: "thoughtful-reader",
    title: "The Thoughtful Reader",
    description:
      "Short books and tools for reading closely, writing in the margins, and talking things through.",
    product_slugs: [
      "thoughtful-reader-bundle",
      "animal-farm",
      "reflection-journal",
      "bookmark-set",
    ],
    featured: true,
    image: shopPhotos.thoughtful,
  },
  {
    slug: "productive-mind",
    title: "The Productive Mind",
    description:
      "Protect your attention and make time for the work that matters.",
    product_slugs: [
      "productive-mind-bundle",
      "deep-work",
      "atomic-habits",
      "eat-that-frog",
    ],
    featured: true,
    image: shopPhotos.productive,
  },
  {
    slug: "islamic-knowledge",
    title: "Islamic Knowledge",
    description:
      "Read about faith, purpose, and the responsibilities we owe each other.",
    product_slugs: ["cycle-book-copy", "the-productive-muslim"],
    featured: true,
  },
  {
    slug: "young-leader",
    title: "The Young Leader",
    description:
      "Stories about power and change, with room to work through what they ask of you.",
    product_slugs: ["animal-farm", "who-moved-my-cheese", "study-notebook"],
    featured: true,
    image: shopPhotos.notebook,
  },
  {
    slug: "reading-essentials",
    title: "Reading Essentials",
    description:
      "Everything you need to keep your place, carry your book, and take useful notes.",
    product_slugs: ["reader-starter-kit", "book-sleeve", "reading-tote"],
    featured: true,
    image: shopPhotos.starter,
  },
];
