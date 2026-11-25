// YeahTube Lightweight Service Worker — CacheFirst for versioned static assets, NetworkFirst for HTML
const CACHE_NAME = "yeahtube-v2";
const STATIC_CACHE = "yeahtube-static-v2";
const MAX_STATIC_ENTRIES = 60;

const APP_SHELL_ASSETS = [
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png",
  "/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== STATIC_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
  }
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept API, media streams, or storage proxy
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/storage/")) {
    return;
  }

  // Immutable hashed Next.js static chunks & fonts: CacheFirst
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response.ok && response.type === "basic") {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => {
              cache.put(event.request, clone).then(() => trimCache(STATIC_CACHE, MAX_STATIC_ENTRIES));
            });
          }
          return response;
        });
      })
    );
    return;
  }

  // Navigation & other same-origin GETs: NetworkFirst with cache fallback
  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(event.request).then((response) => {
        if (response) return response;
        return new Response("Offline", { status: 503, statusText: "Offline" });
      })
    )
  );
});
