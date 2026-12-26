import type { Metadata } from "next";

import { BookReaderView } from "@/components/app/book-reader-view";
import { getAppContent } from "@/lib/content/repository";

export const metadata: Metadata = { title: "Read the book" };

export default async function CycleBookRoute() {
  const { currentCycle } = await getAppContent();
  return <BookReaderView cycle={currentCycle} />;
}
