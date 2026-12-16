const CACHE_NAME = "finance-v2";
const ASSETS = ["./", "./index.html", "./app.js", "./styles.css", "./finance-180.png", "./finance-192.png", "./finance-512.png", "./manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)),
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.open(CACHE_NAME).then(cache => cache.match(event.request)).then((cachedResponse) => {
      return cachedResponse || fetch(event.request);
    }),
  );
});
