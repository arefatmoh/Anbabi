import type { Metadata } from "next";

import { BooksListingPage } from "@/components/books/books-listing-page";
import {
  getBooksContent,
  getReadingCircles,
  getShopPromo,
} from "@/lib/content/repository";

export const metadata: Metadata = {
  title: "Books",
  alternates: { canonical: "/books" },
  description:
    "Explore books connected to Read & Revive reading cycles, reflections, and conversations.",
};

export default async function BooksPage() {
  const [content, circles, shopOffer] = await Promise.all([
    getBooksContent(),
    getReadingCircles(),
    getShopPromo(),
  ]);

  return (
    <BooksListingPage {...content} circles={circles} shopOffer={shopOffer} />
  );
}
