/** What the site helper knows, gathered on the server from the content repository. */
export type HelperContext = {
  siteName: string;
  description: string;
  telegramUrl: string;
  phone: { display: string; href: string };
  email: string;
  cycle: {
    title: string;
    statusLabel: string;
    bookTitle: string;
    bookAuthor: string;
    dateLabel: string;
    durationLabel: string;
    href: string;
    nextStep: { label: string; title: string; readingTarget: string } | null;
  };
  openPrograms: readonly { title: string; description: string }[];
};

export type HelperLink = { label: string; href: string; external?: boolean };

export type HelperReply = {
  text: string;
  links?: readonly HelperLink[];
  /** Follow-up questions shown as tap-to-ask chips. */
  suggestions?: readonly string[];
};

/**
 * Anything that can answer a visitor. Today this is the local guided engine;
 * an AI engine (e.g. a server route calling Claude) can implement the same
 * signature and be swapped in without touching the chat UI.
 */
export type HelperEngine = (question: string, context: HelperContext) => Promise<HelperReply>;
