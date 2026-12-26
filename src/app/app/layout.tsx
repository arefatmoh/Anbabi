import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { Welcome } from "@/components/app/welcome";
import { ReaderSync } from "@/components/account/reader-sync";
import { getAppContent } from "@/lib/content/repository";

export const metadata: Metadata = {
  title: { default: "My Reading", template: "%s · Anbabi" },
  description:
    "Your Anbabi reading space: the current cycle, your library, progress, and achievements.",
  robots: { index: false, follow: false },
};

export default async function ReaderAppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { currentCycle, announcements } = await getAppContent();

  return (
    <>
      <Welcome />
      <AppShell
        notifications={announcements}
        cycleTitle={currentCycle.book.title}
        cycleStepIds={currentCycle.schedule.map((step) => step.id)}
      >
        <ReaderSync />
        {children}
      </AppShell>
    </>
  );
}
