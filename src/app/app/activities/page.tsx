import type { Metadata } from "next";

import { ActivitiesView } from "@/components/app/activities-view";
import { getAppContent } from "@/lib/content/repository";

export const metadata: Metadata = { title: "Activities" };

export default async function AppActivitiesRoute() {
  const { currentCycle } = await getAppContent();
  return (
    <ActivitiesView
      bookTitle={currentCycle.book.title}
      cycle={{
        slug: currentCycle.book.slug,
        pages: currentCycle.pageCount,
        stepIds: currentCycle.schedule.map((step) => step.id),
      }}
    />
  );
}
