import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CycleDetailPage } from "@/components/cycle/cycle-detail-page";
import {
  getCurrentCycleContent,
  getCycleBySlug,
  getCycleSlugs,
  getReadingCircles,
  getVoices,
} from "@/lib/content/repository";

export async function generateStaticParams() {
  const slugs = await getCycleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cycle = await getCycleBySlug(slug);

  if (!cycle) return {};

  return {
    title: cycle.title,
    description: cycle.shortDescription,
    alternates: { canonical: `/cycles/${cycle.slug}` },
  };
}

export default async function CyclePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [cycle, voices, { currentCycle }, circles] = await Promise.all([
    getCycleBySlug(slug),
    getVoices(),
    getCurrentCycleContent(),
    getReadingCircles(),
  ]);

  if (!cycle) notFound();

  return (
    <CycleDetailPage
      cycle={cycle}
      voices={voices.filter(
        (voice) => voice.relatedBookSlug === cycle.book.slug,
      )}
      // Other circles are shown alongside the current main cycle only.
      circles={cycle.slug === currentCycle.slug ? circles : []}
    />
  );
}
