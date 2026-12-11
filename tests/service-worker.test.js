import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";
const source = await readFile(
  new URL("../aipassport/sw.js", import.meta.url),
  "utf8",
);
function setup({ offline = false } = {}) {
  const handlers = {};
  const stored = [];
  const deleted = [];
  const cached = new Response("cached shell");
  const context = vm.createContext({
    URL,
    Response,
    self: {
      location: { origin: "https://www.aipass.io.vn" },
      addEventListener: (name, handler) => {
        handlers[name] = handler;
      },
    },
    fetch: async () => {
      if (offline) throw new Error("offline");
      return new Response("network shell");
    },
    caches: {
      open: async () => ({
        addAll: async (paths) => stored.push(...paths),
        put: async (request) => stored.push(request.url),
      }),
      keys: async () => [
        "unrelated-cache",
        "aipass-pilot-shell-v2",
        "aipassport-shell-v2",
      ],
      delete: async (key) => deleted.push(key),
      match: async () => cached,
    },
  });
  vm.runInContext(source, context);
  function request(path, method = "GET", mode = "cors") {
    let response;
    const promises = [];
    handlers.fetch({
      request: { url: "https://www.aipass.io.vn" + path, method, mode },
      respondWith: (promise) => {
        response = promise;
      },
      waitUntil: (promise) => promises.push(promise),
    });
    return { response, promises };
  }
  return { handlers, stored, deleted, request };
}
test("SW excludes API GET/POST, evidence and query-bearing requests from cache handling", () => {
  const sw = setup();
  for (const [path, method] of [
    ["/api/mirror", "POST"],
    ["/api/profile", "GET"],
    ["/docs/secret", "GET"],
    ["/src/app.js?token=x", "GET"],
    ["/", "GET"],
    ["/index.html", "GET"],
    ["/research/", "GET"],
  ]) {
    assert.equal(sw.request(path, method).response, undefined);
  }
});
test("SW serves shell offline and only refreshes allowlisted assets", async () => {
  const sw = setup();
  const request = sw.request("/src/app.js");
  assert.equal(await (await request.response).text(), "network shell");
  await Promise.all(request.promises);
  assert.deepEqual(sw.stored, ["https://www.aipass.io.vn/src/app.js"]);
  const offline = setup({ offline: true });
  assert.equal(
    await (
      await offline.request("/aipassport/", "GET", "navigate").response
    ).text(),
    "cached shell",
  );
});
test("SW activation removes only older app caches", async () => {
  const sw = setup();
  let completion;
  sw.handlers.activate({
    waitUntil: (promise) => {
      completion = promise;
    },
  });
  await completion;
  assert.deepEqual(sw.deleted, ["aipassport-shell-v2"]);
});

test("root retirement worker removes only old pilot caches and unregisters without intercepting fetch", async () => {
  const handlers = {},
    deleted = [];
  let claimed = false,
    unregistered = false,
    skipped = false,
    completion;
  const source = await readFile(new URL("../sw.js", import.meta.url), "utf8");
  vm.runInNewContext(source, {
    self: {
      addEventListener: (name, handler) => {
        handlers[name] = handler;
      },
      skipWaiting: () => {
        skipped = true;
      },
      clients: {
        claim: async () => {
          claimed = true;
        },
      },
      registration: {
        unregister: async () => {
          unregistered = true;
        },
      },
    },
    caches: {
      keys: async () => [
        "unrelated",
        "aipass-pilot-shell-v2",
        "aipassport-shell-v3",
      ],
      delete: async (name) => {
        deleted.push(name);
      },
    },
  });
  handlers.install();
  handlers.activate({
    waitUntil: (promise) => {
      completion = promise;
    },
  });
  await completion;
  assert.equal(handlers.fetch, undefined);
  assert.deepEqual(deleted, ["aipass-pilot-shell-v2"]);
  assert.ok(claimed && unregistered && skipped);
});
