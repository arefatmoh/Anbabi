import type { ReactNode } from "react";

import { SiteHelper } from "@/components/helper/site-helper";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getAnnouncements, getCurrentCycleContent, getProgramsContent } from "@/lib/content/repository";
import type { HelperContext } from "@/lib/helper/types";
import { siteConfig } from "@/lib/site";

/** Public-website frame: news bar, header, footer, and the helper. The /app area uses AppShell instead. */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const [announcements, { currentCycle }, { programs }] = await Promise.all([
    getAnnouncements(),
    getCurrentCycleContent(),
    getProgramsContent(),
  ]);

  const nextStep =
    currentCycle.schedule.find((step) => step.state === "current") ??
    currentCycle.schedule.find((step) => step.state === "upcoming") ??
    null;

  const helperContext: HelperContext = {
    siteName: siteConfig.name,
    description: siteConfig.description,
    telegramUrl: siteConfig.telegramUrl,
    phone: siteConfig.contactPhone,
    email: siteConfig.contactEmail,
    cycle: {
      title: currentCycle.title,
      statusLabel: currentCycle.statusLabel,
      bookTitle: currentCycle.book.title,
      bookAuthor: currentCycle.book.author,
      dateLabel: currentCycle.dateLabel,
      durationLabel: currentCycle.durationLabel,
      href: `/cycles/${currentCycle.slug}`,
      nextStep: nextStep
        ? { label: nextStep.label, title: nextStep.title, readingTarget: nextStep.readingTarget }
        : null,
    },
    openPrograms: programs
      .filter((program) => program.status === "open")
      .map((program) => ({ title: program.title, description: program.description })),
  };

  return (
    <>
      <AnnouncementBar items={announcements} />
      <SiteHeader />
      <main id="main-content">{children}</main>
      <SiteFooter />
      <SiteHelper context={helperContext} />
    </>
  );
}
