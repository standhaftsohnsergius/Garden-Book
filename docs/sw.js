const CACHE_NAME = "garden-book-v1.24.0";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./favicon.ico",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML/navigation and webmanifest so new releases and orientation settings land immediately
  const isNav = req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/");
  const isManifest = url.pathname.endsWith(".webmanifest");
  if (isNav || isManifest) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => {
              if (isManifest) {
                cache.put(req, copy);
              } else {
                cache.put("./index.html", copy.clone());
                cache.put("./", copy);
              }
            });
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((r) => {
            if (r) return r;
            if (isManifest) return new Response("", { status: 503 });
            return caches.match("./index.html").then((h) => h || new Response("", { status: 503 }));
          })
        )
    );
    return;
  }

  // Cache-first with background refresh for images, icons, and static assets (manifest is handled network-first above)
  event.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached || new Response("", { status: 503 }));
      return cached || net;
    })
  );
});
