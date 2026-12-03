import type { Metadata } from "next";

import { LibraryView } from "@/components/app/library-view";
import { getAppContent } from "@/lib/content/repository";

export const metadata: Metadata = { title: "Library" };

const tabs = ["books", "articles", "uploads"] as const;

export default async function AppLibraryRoute({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tab?: string }>;
}) {
  const [{ books, voices, currentCycle }, params] = await Promise.all([getAppContent(), searchParams]);
  const tab = tabs.find((item) => item === params.tab) ?? "books";

  return (
    <LibraryView
      books={books}
      voices={voices}
      currentBookSlug={currentCycle.book.slug}
      initialQuery={params.q ?? ""}
      initialTab={tab}
    />
  );
}
