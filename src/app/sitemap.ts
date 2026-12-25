import type { MetadataRoute } from "next";

import {
  getBookSlugs,
  getCycleSlugs,
  getLearnCatalog,
  getVoiceSlugs,
} from "@/lib/content/repository";
import { siteConfig } from "@/lib/site";
import { getStorefront } from "@/lib/content/shop-repository";

const staticRoutes = [
  "",
  "/books",
  "/voices",
  "/community",
  "/programs",
  "/learn",
  "/learn/courses",
  "/learn/paths",
  "/learn/workshops",
  "/learn/resources",
  "/shop",
  "/shop/catalog",
  "/shop/collections",
  "/about",
  "/contact",
  "/volunteer",
  "/privacy",
  "/community-guidelines",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cycleSlugs, voiceSlugs, bookSlugs, learn, shop] = await Promise.all([
    getCycleSlugs(),
    getVoiceSlugs(),
    getBookSlugs(),
    getLearnCatalog(),
    getStorefront(),
  ]);
  const dynamicRoutes = [
    ...cycleSlugs.map((slug) => `/cycles/${slug}`),
    ...voiceSlugs.map((slug) => `/voices/${slug}`),
    ...bookSlugs.map((slug) => `/books/${slug}`),
    ...learn.courses.map(({ slug }) => `/learn/courses/${slug}`),
    ...learn.paths.map(({ slug }) => `/learn/paths/${slug}`),
    ...shop.products
      .filter((product) => !product.is_mock)
      .map(({ slug }) => `/shop/products/${slug}`),
    ...shop.collections
      .filter((collection) =>
        collection.product_slugs.some((slug) =>
          shop.products.some(
            (product) => product.slug === slug && !product.is_mock,
          ),
        ),
      )
      .map(({ slug }) => `/shop/collections/${slug}`),
  ];

  return [...staticRoutes, ...dynamicRoutes].map((route) => ({
    url: `${siteConfig.siteUrl}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority:
      route === ""
        ? 1
        : route.includes("current-cycle") || route.includes("/cycles/")
          ? 0.9
          : 0.6,
  }));
}
