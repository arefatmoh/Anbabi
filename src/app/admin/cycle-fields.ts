export const bookLanguages = [
  "Amharic",
  "English",
  "Arabic",
  "Afaan Oromo",
  "Tigrinya",
] as const;

/** What the form shows, for a saved cycle or the website's built-in one. */
export type CycleFields = {
  slug: string;
  title: string;
  author: string;
  description: string;
  genre: string;
  language: string;
  pageCount?: number;
  startDate: string;
  endDate: string;
  cover: string;
  authorPhoto: string;
  authorBio: string;
  chapters: string;
  whySelected: string;
  prompts: string;
};

export const emptyCycle: CycleFields = {
  slug: "",
  title: "",
  author: "",
  description: "",
  genre: "",
  language: bookLanguages[0],
  startDate: "",
  endDate: "",
  cover: "",
  authorPhoto: "",
  authorBio: "",
  chapters: "",
  whySelected: "",
  prompts: "",
};
