const CACHE = "aipassport-shell-v3";
const APP_SHELL = [
  "/aipassport/",
  "/aipassport/index.html",
  "/src/styles.css",
  "/src/app.js",
  "/src/pilot-state.js",
  "/src/mirror-client.js",
  "/src/sw-migration.js",
  "/aipassport/site.webmanifest",
  "/favicon-32x32.png",
  "/android-chrome-192x192.png",
  "/android-chrome-512x512.png",
];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(APP_SHELL)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith("aipassport-shell-") && key !== CACHE,
            )
            .map((key) => caches.delete(key)),
        ),
      ),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.search ||
    !APP_SHELL.includes(url.pathname)
  )
    return;
  // API, source evidence and arbitrary GET responses never enter this cache.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && !response.redirected) {
          const copy = response.clone();
          event.waitUntil(
            caches.open(CACHE).then((cache) => cache.put(request, copy)),
          );
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request, { cacheName: CACHE });
        if (cached) return cached;
        if (request.mode === "navigate")
          return caches.match("/aipassport/index.html", { cacheName: CACHE });
        return Response.error();
      }),
  );
});
