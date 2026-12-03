import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ArticleReaderView } from "@/components/app/article-reader-view";
import { getVoiceBySlug, getVoiceSlugs, getVoices } from "@/lib/content/repository";

export async function generateStaticParams() {
  const slugs = await getVoiceSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getVoiceBySlug(slug);
  return article ? { title: article.title } : {};
}

export default async function ReadArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, voices] = await Promise.all([getVoiceBySlug(slug), getVoices()]);
  if (!article) notFound();

  const index = voices.findIndex((voice) => voice.slug === article.slug);
  const next = voices.length > 1 ? voices[(index + 1) % voices.length] : null;

  return <ArticleReaderView key={article.slug} article={article} next={next} />;
}
