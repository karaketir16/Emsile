const prefix = "emsile-web-";
const name = prefix + release.build;
const root = self.registration.scope;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      const requests = release.assets.map(
        (file) => new Request(new URL(file, root), { cache: "reload" }),
      );
      await cache.addAll(requests);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== name) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(root)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(name);
      if (request.mode === "navigate") {
        try {
          const live = await fetch(request, { cache: "no-cache" });
          if (live.ok) return live;
        } catch {}
        return (await cache.match(root)) ?? Response.error();
      }
      return (await cache.match(request)) ?? fetch(request);
    })(),
  );
});
