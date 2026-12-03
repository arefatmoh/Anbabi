import type { Metadata } from "next";

import { VoicesListingPage } from "@/components/voices/voices-listing-page";
import { getVoices } from "@/lib/content/repository";

export const metadata: Metadata = {
  title: "Voices from the Circle",
  alternates: { canonical: "/voices" },
  description:
    "Read reflections, reader stories, and practical ideas shaped by books and conversation in the Read & Revive circle.",
};

export default async function VoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string | string[] }>;
}) {
  const [voices, { section }] = await Promise.all([getVoices(), searchParams]);
  const activeSection =
    section === "youth" || section === "letters" ? section : "all";
  return <VoicesListingPage voices={voices} activeSection={activeSection} />;
}
