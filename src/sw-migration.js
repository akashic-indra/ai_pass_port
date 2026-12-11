// Retire only the historical AIPassport root registration, never unrelated workers.
export async function retireLegacyWorker() {
  if (!("serviceWorker" in navigator)) return;
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations.map(async (registration) => {
        const worker =
          registration.active ||
          registration.waiting ||
          registration.installing;
        const url = worker && new URL(worker.scriptURL);
        if (
          url?.origin === location.origin &&
          url.pathname === "/sw.js" &&
          new URL(registration.scope).pathname === "/"
        ) {
          // Prefer the no-fetch retirement worker when the host serves it, but
          // some existing hosts rewrite unknown JS paths to index.html. Do not
          // let migration depend on an update response with the right MIME.
          try {
            await registration.update();
          } catch {
            /* Offline: this online-first worker does not block the current page. */
          }
          try {
            await registration.unregister();
          } catch {
            /* Browser can deny the request; other migration work remains safe. */
          }
        }
      }),
    );
  } catch {
    /* Browser can deny SW access; product still works online. */
  }
  try {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith("aipass-pilot-"))
        .map((key) => caches.delete(key)),
    );
  } catch {
    /* Cache Storage can be unavailable in private or restricted contexts. */
  }
}
