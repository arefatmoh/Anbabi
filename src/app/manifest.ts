import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: "Anbabi · Read & Revive",
    short_name: "Anbabi",
    description: siteConfig.description,
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#fffdf9",
    theme_color: "#fffdf9",
    lang: "en",
    categories: ["books", "education"],
    icons: [
      { src: "/assets/app/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/assets/app/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/assets/app/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/assets/app/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Library", url: "/app/library", icons: [{ src: "/assets/app/icon-192.png", sizes: "192x192" }] },
      { name: "Reading cycle", url: "/app/cycle", icons: [{ src: "/assets/app/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
