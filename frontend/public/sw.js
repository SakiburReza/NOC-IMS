/**
 * NOC-IMS Service Worker — PWA offline support
 * Caches the shell (HTML/JS/CSS) so the app loads instantly on mobile.
 * API calls always go to the network (inventory data must be fresh).
 */

const CACHE_NAME   = "noc-ims-v1";
const SHELL_ASSETS = ["/", "/index.html", "/static/js/main.js", "/static/css/main.css"];

// Install: cache app shell
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

// Activate: remove old caches
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch strategy:
//   - /api/* → Network only (always fresh)
//   - everything else → Cache first, then network
self.addEventListener("fetch", event => {
  if (event.request.url.includes("/api/")) {
    // Network-only for API
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      });
    })
  );
});
