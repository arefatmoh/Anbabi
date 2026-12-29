import type { CycleGoal } from "@/lib/reader/counting";

export type ListedReader = {
  place: number;
  name: string;
  avatar: string | null;
  points: number;
  you: boolean;
};

/** One book's list, as the reader who asked for it may see it. */
export type TopReadersList = {
  joined: boolean;
  total: number;
  me: { place: number; points: number } | null;
  readers: ListedReader[];
};

export type TopReadersBook = { slug: CycleGoal["slug"]; title: string };
