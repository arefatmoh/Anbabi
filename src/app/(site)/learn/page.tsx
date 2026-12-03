import type { Metadata } from "next";

import { LearnPage } from "@/components/learn/learn-page";
import { getLearnCatalog, getLearnContent } from "@/lib/content/repository";

export const metadata: Metadata = {
  title: "Learn",
  description:
    "Explore Anbabi courses, learning paths, and practical guides for reading, thinking, and writing.",
  alternates: { canonical: "/learn" },
};

export default async function LearnRoute() {
  const [content, catalog] = await Promise.all([
    getLearnContent(),
    getLearnCatalog(),
  ]);
  return (
    <LearnPage
      currentCycle={content.currentCycle}
      catalog={{ ...catalog, workshops: content.upcomingWorkshops }}
    />
  );
}
