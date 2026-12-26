/*
 * Anbabi service worker: kept small for low-end phones and slow connections.
 * - Pages: network first, falling back to the last copy seen (or the app home).
 * - Build files, images and fonts: cache first (their URLs change when they change).
 * Uploaded books never pass through here; they live in IndexedDB.
 */
const VERSION = "v2";
const PAGES = `anbabi-pages-${VERSION}`;
const STATIC = `anbabi-static-${VERSION}`;
const MAX_PAGES = 40;
const MAX_STATIC = 200;
const PRECACHE = ["/app", "/app/library", "/app/cycle", "/"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => Promise.allSettled(PRECACHE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("anbabi-") && key !== PAGES && key !== STATIC)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((key) => cache.delete(key)));
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
      trim(PAGES, MAX_PAGES);
    }
    return response;
  } catch {
    const cached = (await cache.match(request, { ignoreSearch: true })) ?? (await cache.match("/app"));
    return cached ?? Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.type === "basic") {
    await cache.put(request, response.clone());
    trim(STATIC, MAX_STATIC);
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Emailed account links and saved progress must never be stored in the offline cache.
  if (url.pathname.startsWith("/account/") || url.pathname.startsWith("/api/")) return;
  // Staff pages and drafts must never be stored in the offline cache.
  if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) return;
  // Client-side navigation data is always fetched fresh; offline, Next.js falls back to a full page load.
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/_next/image") ||
    url.pathname.startsWith("/assets/") ||
    url.pathname.startsWith("/pdfjs/") ||
    /\.(?:woff2?|png|webp|avif|svg|jpg|jpeg)$/.test(url.pathname)
  ) {
    event.respondWith(cacheFirst(request));
  }
});
