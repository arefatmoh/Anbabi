import type { Metadata } from "next";

import { ActivitiesView } from "@/components/app/activities-view";
import { getAppContent } from "@/lib/content/repository";

export const metadata: Metadata = { title: "Activities" };

export default async function AppActivitiesRoute() {
  const { currentCycle } = await getAppContent();
  return <ActivitiesView cycleSteps={currentCycle.schedule.length} />;
}
