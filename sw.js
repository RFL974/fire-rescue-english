const CACHE_PREFIX = "fire-rescue-english-";
const VERSION = "5.1.1";
const CACHE = CACHE_PREFIX + VERSION;
const ASSETS = [
  "./",
  "./index.html",
  ...["styles.css", "field.css", "missions.js", "pedagogy.js", "variations.js", "field-content.js", "boards.js", "expanded-bank.js", "glossary.js", "listening-content.js", "body-content.js", "language.js", "review-content.js", "learning.js", "progress.js", "audio.js", "diagram-art.js", "diagrams.js", "immersive.js", "field-practice.js", "pronunciation.js", "app.js"]
    .map((file) => "./" + file + "?v=" + VERSION),
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/field-intervention.jpg",
  "./assets/field-station.jpg",
  "./assets/field-airport.jpg",
  "./assets/field-medical.jpg",
  "./assets/field-comms.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) =>
    cache.addAll(ASSETS.map((file) => new Request(new URL(file, self.registration.scope), { cache: "reload" })))
  ).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  if (event.request.mode !== "navigate" && !ASSETS.some((path) => new URL(path, self.registration.scope).href === url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (event.request.mode !== "navigate") return await cache.match(event.request) || fetch(event.request);
    try { return await fetch(event.request, { cache: "no-cache" }); }
    catch { return await cache.match("./index.html") || Response.error(); }
  })());
});
