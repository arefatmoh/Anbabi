import type { Metadata } from "next";

import { ProfileView } from "@/components/app/profile-view";
import { getAppContent } from "@/lib/content/repository";

export const metadata: Metadata = { title: "Profile" };

export default async function AppProfileRoute() {
  const { currentCycle } = await getAppContent();
  return <ProfileView cycle={currentCycle} />;
}
