const CACHE_NAME = "finance-v6";
const ASSETS = [
  "./",
  "./index.html",
  "./app.js",
  "./js/accounts.js",
  "./js/categories.js",
  "./js/db.js",
  "./js/transactions.js",
  "./js/ui.js",
  "./styles.css",
  "./finance-180.png",
  "./finance-192.png",
  "./finance-512.png",
  "./manifest.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)),
  );
});

// Після встановлення новий Service Worker зазвичай чекає, поки стара
// версія перестане керувати відкритими сторінками. Тоді починається activate.
self.addEventListener("activate", (event) => {
  // waitUntil відкладає завершення активації до кінця очищення.
  event.waitUntil(
    caches.keys().then((names) => {
      // Cache Storage спільне для всіх застосунків на одному origin
      // (протокол, домен і порт). Вибираємо лише наші кеші з номером версії.
      const oldCaches = names.filter(
        (name) => /^finance-v\d+$/.test(name) && name !== CACHE_NAME,
      );

      // Кожен delete повертає Promise. Чекаємо на всі видалення.
      // Операції в IndexedDB зберігаються окремо й залишаються без змін.
      return Promise.all(oldCaches.map((name) => caches.delete(name)));
    }),
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.match(event.request))
      .then((cachedResponse) => {
        return cachedResponse || fetch(event.request);
      }),
  );
});
