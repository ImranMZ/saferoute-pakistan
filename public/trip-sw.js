const CACHE = "safepath-trip-shell-v1";

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const response = await fetch("/trip", { cache: "reload" });
    if (response.ok) {
      await cache.put("/trip", response.clone());
      const html = await response.text();
      const refs = html.match(/(?:src|href)="[^"]+"/g) || [];
      const assets = refs.map((ref) => ref.slice(ref.indexOf("\"") + 1, -1))
        .filter((path) => path.includes("/_next/static/"))
        .map((path) => new URL(path, self.location.origin).href);
      if (assets.length) await cache.addAll([...new Set(assets)]).catch(() => undefined);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("safepath-trip-shell-") && key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate" && url.pathname === "/trip") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match("/trip")) || fetch(request);
    })());
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })());
  }
});
