import type { Metadata } from "next";

import { ShopPage } from "@/components/shop/shop-page";
import { getShopContent } from "@/lib/content/repository";
import { getStorefront } from "@/lib/content/shop-repository";

export const metadata: Metadata = {
  title: "Shop",
  description: "Explore books, journals, and reading essentials from Anbabi.",
  alternates: { canonical: "/shop" },
};

export default async function ShopRoute() {
  const [{ currentCycle }, catalog] = await Promise.all([
    getShopContent(),
    getStorefront(),
  ]);
  const subscription = process.env.SHOP_NEWSLETTER_URL;
  const newsletterUrl = subscription?.startsWith("https://")
    ? subscription
    : undefined;
  return (
    <ShopPage
      catalog={catalog}
      currentCycle={currentCycle}
      newsletterUrl={newsletterUrl}
    />
  );
}
