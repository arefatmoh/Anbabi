import type { Metadata } from "next";

import { CycleView } from "@/components/app/cycle-view";
import { getAppContent } from "@/lib/content/repository";

export const metadata: Metadata = { title: "Cycle" };

export default async function AppCycleRoute() {
  const { currentCycle } = await getAppContent();
  return <CycleView cycle={currentCycle} />;
}
