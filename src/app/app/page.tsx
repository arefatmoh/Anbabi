import type { Metadata } from "next";

import { DashboardView } from "@/components/app/dashboard-view";
import { getAppContent } from "@/lib/content/repository";

// The layout's "%s · Anbabi" template only reaches child folders, so this page sets its full title.
export const metadata: Metadata = { title: { absolute: "My Reading · Anbabi" } };

export default async function AppHomeRoute() {
  const { currentCycle, voices, programs } = await getAppContent();
  return <DashboardView cycle={currentCycle} voices={voices} programs={programs} />;
}
