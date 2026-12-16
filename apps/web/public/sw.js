const CACHE_SHELL = "saferoute-shell-v1";
const CACHE_DATA = "saferoute-data-v1";
const SHELL_URLS = [
  "/",
  "/methodology",
  "/offline",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_SHELL).then((cache) => cache.addAll(SHELL_URLS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_SHELL && k !== CACHE_DATA).map((k) => caches.delete(k))
      )
    )
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // App shell: cache-first
  if (SHELL_URLS.includes(url.pathname) || event.request.destination === "style" || event.request.destination === "script") {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
    return;
  }

  // Neighborhoods API data: cache-first, fallback to network then offline page
  if (url.pathname.startsWith("/api/neighborhoods")) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          const clone = response.clone();
          caches.open(CACHE_DATA).then((cache) => cache.put(event.request, clone));
          return response;
        }).catch(() => caches.match("/offline"));
      })
    );
    return;
  }

  // Mapbox tiles: network only, do not cache aggressively
  if (url.hostname.includes("mapbox")) {
    event.respondWith(fetch(event.request).catch(() => new Response("", { status: 204, statusText: "No Content" })));
    return;
  }

  // Default: network first
  event.respondWith(fetch(event.request).catch(() => caches.match("/offline")));
});
