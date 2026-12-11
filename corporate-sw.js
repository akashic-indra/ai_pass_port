// The build replaces this revision with a digest of the complete corporate shell.
const REVISION = "development";
const CACHE = `aipass-corporate-shell-${REVISION}`;
const PAGES = ["/", "/index.html", "/en/", "/en/index.html", "/zh/", "/zh/index.html"];
const SHELL = [
  ...PAGES,
  "/src/corporate/app.js", "/src/corporate/content.js", "/src/corporate/motion.js", "/src/corporate/pwa.js", "/src/corporate/styles.css",
  "/corporate.webmanifest", "/assets/brand/frozen-mark.svg", "/assets/brand/mark-paths.json", "/assets/brand/favicon.svg",
  "/assets/brand/bird.svg", "/assets/brand/sun.svg", "/assets/brand/rings.svg", "/assets/brand/warrior.svg", "/assets/brand/elephant.svg",
  "/assets/brand/icon-192.png", "/assets/brand/icon-512.png", "/assets/brand/icon-maskable-512.png", "/assets/brand/apple-touch-icon.png",
  "/assets/fonts/IBMPlexMono-ExtraLight.woff2", "/assets/fonts/IBMPlexMono-Light.woff2", "/assets/fonts/IBMPlexMono-Regular.woff2", "/assets/fonts/IBMPlexMono-Medium.woff2",
];
self.addEventListener("install", (event) => {
  // Do not activate an update over an open page until the visitor chooses it.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
});
self.addEventListener("message", (event) => {
  if (event.data?.type === "ACTIVATE_UPDATE") self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => (key.startsWith("aipass-corporate-shell-") && key !== CACHE) || key.startsWith("aipass-pilot-")).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  // Explicit public shell only. Product routes, APIs, callbacks, private sources,
  // arbitrary queries, third-party requests and writes always use the network.
  const launch = PAGES.includes(url.pathname) && url.search === "?source=pwa";
  if (request.method !== "GET" || url.origin !== self.location.origin || (url.search && !launch) || !SHELL.includes(url.pathname)) return;
  const key = new URL(url.pathname, self.location.origin).href;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected && response.type !== "opaque") {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then((cache) => cache.put(key, copy)));
      }
      return response;
    } catch {
      return (await caches.match(key, { cacheName: CACHE })) || Response.error();
    }
  })());
});
