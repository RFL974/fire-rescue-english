const CACHE_PREFIX = "fire-rescue-english-";
const CACHE = CACHE_PREFIX + "v1";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./missions.js",
  "./app.js",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  if (event.request.mode !== "navigate" && !ASSETS.some((path) => new URL(path, self.registration.scope).href === url.href)) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok && event.request.mode !== "navigate") {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {}));
        }
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE);
        const cached = await cache.match(event.request);
        return cached || (event.request.mode === "navigate" && await cache.match("./index.html")) || Response.error();
      })
  );
});
