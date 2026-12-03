import type { Metadata } from "next";

import { ProgramsPage } from "@/components/programs/programs-page";
import { getProgramsContent } from "@/lib/content/repository";

export const metadata: Metadata = {
  title: "Programs",
  description:
    "Read & Revive programs and workshops for young readers: writing, leadership, and the art of reading.",
  alternates: { canonical: "/programs" },
};

export default async function ProgramsRoute() {
  const content = await getProgramsContent();
  return <ProgramsPage {...content} />;
}
