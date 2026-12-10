import test from "node:test";
import assert from "node:assert/strict";
import { createMirrorClient, validateEnvelope } from "../src/mirror-client.js";

const origin = "https://www.aipass.io.vn";
const envelope = () => ({
  ok: true,
  session_id: "server-session",
  server_state: "SHOW_RESULT",
  assistant_message: "Kết quả",
  render_blocks: [{ type: "score_ring", data: { total_score: 0 } }],
  quick_replies: [],
});
const response = (value = envelope()) =>
  new Response(JSON.stringify(value), {
    headers: { "Content-Type": "application/json;charset=utf-8" },
  });

test("same-origin JSON transport preserves a zero score and sends cookies", async () => {
  let call;
  const client = createMirrorClient({
    endpoint: "/api/mirror",
    origin,
    fetchImpl: async (...args) => {
      call = args;
      return response();
    },
  });
  const request = { session_id: null, user_action: "open_mirror", payload: {} };
  assert.equal(
    (await client.post(request)).render_blocks[0].data.total_score,
    0,
  );
  assert.equal(call[0], origin + "/api/mirror");
  assert.equal(call[1].credentials, "same-origin");
  assert.equal(call[1].headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(call[1].body), request);
});

test("blank demo config and invalid/external API URLs send no request", async () => {
  let calls = 0;
  for (const endpoint of [
    "",
    "https://script.google.com/macros/s/example/exec",
    "//other.example/api/mirror",
    "javascript:alert(1)",
    "/not-an-api",
    "/api/mirror#x",
    "/api/mirror?key=x",
  ]) {
    const client = createMirrorClient({
      endpoint,
      origin,
      fetchImpl: async () => {
        calls++;
        return response();
      },
    });
    assert.equal(client.configured, Boolean(endpoint));
    await assert.rejects(client.post({}));
  }
  assert.equal(calls, 0);
});

test("network failures and HTTP errors never trigger automatic mutation retries", async () => {
  for (const failure of [
    () => {
      throw new Error("network");
    },
    () => new Response("", { status: 429 }),
    () => new Response("", { status: 500 }),
  ]) {
    let calls = 0;
    const client = createMirrorClient({
      endpoint: "/api/mirror",
      origin,
      fetchImpl: async () => {
        calls++;
        return failure();
      },
    });
    await assert.rejects(client.post({ user_action: "request_full_draft" }));
    assert.equal(calls, 1);
  }
});

test("HTML login pages, invalid JSON and malformed envelopes are rejected", async () => {
  for (const make of [
    () =>
      new Response("<html>Sign in</html>", {
        headers: { "Content-Type": "text/html" },
      }),
    () =>
      new Response("{", { headers: { "Content-Type": "application/json" } }),
    () => response({ ok: true }),
    () =>
      response({
        ...envelope(),
        render_blocks: [{ type: "raw_html", data: {} }],
      }),
    () => response({ ...envelope(), session_id: null }),
    () => response({ ...envelope(), quick_replies: [null] }),
  ]) {
    const client = createMirrorClient({
      endpoint: "/api/mirror",
      origin,
      fetchImpl: async () => make(),
    });
    await assert.rejects(client.post({}));
  }
});

test("timeout aborts the request once without retry", async () => {
  let calls = 0;
  const client = createMirrorClient({
    endpoint: "/api/mirror",
    origin,
    timeoutMs: 10,
    fetchImpl: async (_url, { signal }) => {
      calls++;
      return new Promise((_resolve, reject) =>
        signal.addEventListener(
          "abort",
          () => {
            reject(new DOMException("aborted", "AbortError"));
          },
          { once: true },
        ),
      );
    },
  });
  await assert.rejects(client.post({}), /quá lâu/);
  assert.equal(calls, 1);
});

test("application errors remain errors rather than successful analysis", () => {
  const data = {
    ...envelope(),
    ok: false,
    session_id: null,
    server_state: "COLLECT_SEED",
  };
  assert.throws(() => validateEnvelope(data), /quota|Kết quả/);
});

test("application errors and malformed review payloads are rejected by transport", async () => {
  const values = [
    {
      ...envelope(),
      ok: false,
      session_id: null,
      server_state: "COLLECT_SEED",
      assistant_message: "quota",
    },
    { ...envelope(), review: { candidate: {}, signals: [] } },
    {
      ...envelope(),
      review: {
        candidate: { name: "A", area: "B", confidence: "low" },
        signals: [
          { label: "x", copy: "y", status: "ok", url: "javascript:bad" },
        ],
      },
    },
  ];
  for (const value of values) {
    const client = createMirrorClient({
      endpoint: "/api/mirror",
      origin,
      fetchImpl: async () => response(value),
    });
    await assert.rejects(client.post({ user_action: "review_business" }));
  }
});
