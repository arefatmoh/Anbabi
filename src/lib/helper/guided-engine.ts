import type { HelperContext, HelperEngine, HelperReply } from "@/lib/helper/types";

/** Tap-to-ask topics shown when the helper opens. */
export const starterQuestions = [
  "What are we reading now?",
  "How do I join the circle?",
  "Where can I get the book?",
  "What programs are open?",
  "How can I volunteer?",
  "How do I contact the team?",
] as const;

type Intent = {
  id: string;
  /** Lower-case words or phrases; each one found adds to the score. */
  keywords: readonly string[];
  reply: (context: HelperContext) => HelperReply;
};

const intents: readonly Intent[] = [
  {
    id: "greeting",
    keywords: ["hi", "hello", "hey", "selam", "salam", "ሰላም", "good morning", "good evening"],
    reply: () => ({
      text: "Hello and welcome! I can help you find the current book, join the reading circle, or reach the team. What would you like to do?",
      suggestions: ["What are we reading now?", "How do I join the circle?"],
    }),
  },
  {
    id: "thanks",
    keywords: ["thank", "thanks", "አመሰግናለሁ", "great", "perfect"],
    reply: () => ({
      text: "You're welcome! Happy reading. I'm here if you need anything else.",
      suggestions: ["What are we reading now?", "How do I contact the team?"],
    }),
  },
  {
    id: "cycle",
    keywords: [
      "reading now", "current", "cycle", "this month", "which book", "what book", "reading",
      "schedule", "chapter", "week", "animal farm", "መጽሐፍ",
    ],
    reply: ({ cycle }) => ({
      text:
        `Right now the circle is reading ${cycle.bookTitle} by ${cycle.bookAuthor} together, in the ${cycle.title}.` +
        (cycle.nextStep
          ? ` Up next: ${cycle.nextStep.label}, "${cycle.nextStep.title}" (${cycle.nextStep.readingTarget}).`
          : ""),
      links: [
        { label: "See the cycle plan", href: cycle.href },
        { label: "Track my reading", href: "/app/cycle" },
      ],
      suggestions: ["How do I join the circle?", "Where can I get the book?"],
    }),
  },
  {
    id: "join",
    keywords: ["join", "sign up", "signup", "register", "member", "community", "telegram", "circle", "start", "participate", "group"],
    reply: ({ telegramUrl }) => ({
      text: "Joining is free. The circle meets on Telegram: join the group, say hello, and read along with the current cycle at your own pace. Weekly check-ins keep everyone on track.",
      links: [
        { label: "Join on Telegram", href: telegramUrl, external: true },
        { label: "How the community works", href: "/community" },
      ],
      suggestions: ["What are we reading now?", "Where can I get the book?"],
    }),
  },
  {
    id: "book",
    keywords: ["get the book", "buy", "copy", "order", "shop", "price", "where can i get", "purchase", "pdf", "store"],
    reply: ({ cycle }) => ({
      text: `You can order ${cycle.bookTitle} and other reading goods from our shop. Browse the full book list too, to see what the circle has read and recommends.`,
      links: [
        { label: "Visit the shop", href: "/shop" },
        { label: "Browse books", href: "/books" },
      ],
      suggestions: ["How do I join the circle?", "How do I contact the team?"],
    }),
  },
  {
    id: "programs",
    keywords: ["program", "programs", "workshop", "training", "apply", "application", "course", "event", "events"],
    reply: ({ openPrograms }) => ({
      text: openPrograms.length
        ? `Open right now: ${openPrograms.map((program) => program.title).join(", ")}. Each program page explains who it's for and how to apply.`
        : "No programs are taking applications right now. Check the programs page for what's coming next.",
      links: [{ label: "See all programs", href: "/programs" }],
      suggestions: ["How can I volunteer?", "What are we reading now?"],
    }),
  },
  {
    id: "volunteer",
    keywords: ["volunteer", "help out", "contribute", "moderate", "translate", "design", "support the", "get involved"],
    reply: () => ({
      text: "We'd love your help with discussions, design, writing, translation, moderation, or events. Tell us the skill you can offer and when you're available.",
      links: [{ label: "Volunteer with us", href: "/contact#volunteer" }],
      suggestions: ["How do I contact the team?", "What programs are open?"],
    }),
  },
  {
    id: "write",
    keywords: ["write", "writer", "article", "blog", "publish", "submit", "essay", "story", "voices"],
    reply: () => ({
      text: "Readers share reflections on our blog. Read a few posts for the tone, then reach out with your idea and the book it connects to.",
      links: [
        { label: "Read the blog", href: "/voices" },
        { label: "Pitch an article", href: "/contact" },
      ],
      suggestions: ["How do I contact the team?"],
    }),
  },
  {
    id: "contact",
    keywords: ["contact", "email", "phone", "call", "reach", "talk to", "question", "support", "number", "message"],
    reply: ({ phone, email, telegramUrl }) => ({
      text: `You can reach the team by phone at ${phone.display}, by email at ${email}, or on Telegram.`,
      links: [
        { label: `Call ${phone.display}`, href: phone.href, external: true },
        { label: `Email ${email}`, href: `mailto:${email}`, external: true },
        { label: "Message on Telegram", href: telegramUrl, external: true },
      ],
      suggestions: ["How can I volunteer?"],
    }),
  },
  {
    id: "app",
    keywords: ["track", "progress", "my reading", "points", "achievement", "streak", "upload", "my books", "app", "install"],
    reply: () => ({
      text: "Your reading space tracks weekly check-ins, points, and achievements, and lets you read articles or your own books full screen. It saves on your device and can be installed like an app.",
      links: [{ label: "Open my reading space", href: "/app" }],
      suggestions: ["What are we reading now?"],
    }),
  },
  {
    id: "learn",
    keywords: ["learn", "tips", "how to read", "habit", "focus", "guide", "improve", "read better", "notes"],
    reply: () => ({
      text: "Our Learn page has short guides on building a reading habit, taking notes, and joining discussions with confidence.",
      links: [{ label: "Open Learn", href: "/learn" }],
      suggestions: ["What are we reading now?"],
    }),
  },
  {
    id: "about",
    keywords: ["what is", "about", "who are", "anbabi", "read & revive", "read and revive", "mission", "አንባቢ"],
    reply: ({ description }) => ({
      text: `${description} Everyone reads the same book in cycles, shares ideas, and grows together.`,
      links: [{ label: "Our story", href: "/about" }],
      suggestions: ["How do I join the circle?", "What are we reading now?"],
    }),
  },
];

function score(question: string, intent: Intent) {
  // Short words must match whole words ("hi" should not match "this").
  return intent.keywords.reduce((total, keyword) => {
    if (keyword.length <= 3 && /^[a-z]+$/.test(keyword)) {
      return new RegExp(`\\b${keyword}\\b`).test(question) ? total + 1 : total;
    }
    return question.includes(keyword) ? total + keyword.split(" ").length + 1 : total;
  }, 0);
}

/** Matches the question to the closest topic using the site's own content. */
export const guidedEngine: HelperEngine = async (question, context) => {
  const normalized = question.toLowerCase().replace(/[’']/g, "'").trim();
  let best: { intent: Intent; points: number } | null = null;
  for (const intent of intents) {
    const points = score(normalized, intent);
    if (points > 0 && (!best || points > best.points)) best = { intent, points };
  }

  if (best) return best.intent.reply(context);

  return {
    text: "I'm not sure about that one yet. Here's what I can help with, or you can ask the team directly.",
    links: [{ label: "Contact the team", href: "/contact" }],
    suggestions: starterQuestions.slice(0, 4),
  };
};
