import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import * as model from "../src/pilot-state.js";
import { createMirrorClient } from "../src/mirror-client.js";

const html = await readFile(new URL("../aipassport/index.html", import.meta.url), "utf8");
const source = (
  await readFile(new URL("../src/app.js", import.meta.url), "utf8")
).replace(/^import[\s\S]*?from\s*["'][^"']+["'];\s*/gm, "");

function setup({
  endpoint = "",
  stored,
  fetchImpl = async () => {
    throw new Error("network");
  },
} = {}) {
  const dom = new JSDOM(html, {
    url: "https://www.aipass.io.vn/aipassport/",
    runScripts: "outside-only",
  });
  const w = dom.window;
  const errors = [];
  w.addEventListener("error", (event) => {
    event.preventDefault();
    errors.push(event.error);
  });
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.document.querySelector('meta[name="aipass-mirror-endpoint"]').content =
    endpoint;
  if (stored) w.localStorage.setItem(model.DRAFT_KEY, stored);
  Object.assign(w, model);
  w.loadDraft = () => model.loadDraft(w.localStorage);
  w.saveDraft = (draft) => model.saveDraft(draft, w.localStorage);
  w.deleteDraft = () => model.deleteDraft(w.localStorage);
  w.createMirrorClient = (options) =>
    createMirrorClient({ ...options, fetchImpl });
  w.eval(source);
  const $ = (selector) => w.document.querySelector(selector);
  const click = (selector) => $(selector).click();
  const fill = (id, value) => {
    $(id).value = value;
    $(id).dispatchEvent(new w.Event("input", { bubbles: true }));
  };
  const submit = (selector) =>
    $(selector).dispatchEvent(
      new w.Event("submit", { bubbles: true, cancelable: true }),
    );
  return {
    w,
    $,
    click,
    fill,
    submit,
    close: () => {
      w.close();
      assert.deepEqual(errors, [], "UI must not throw uncaught errors");
    },
  };
}
const settle = () => new Promise((resolve) => setImmediate(resolve));

function enterProfile(ui) {
  ui.fill("#businessName", "Quán A");
  ui.fill("#area", "Nhà Bè");
  ui.submit("#seedForm");
}
function completeProfile(ui) {
  ui.fill("#profile-address", "123 Đường A, Nhà Bè");
  ui.fill("#profile-services", "Món quê\nLẩu cá");
  ui.fill("#profile-contact", "0900123456");
  ui.submit("#profileForm");
}

test("intake is the first main section and manual owner flow yields matching approved outputs", async () => {
  const ui = setup();
  try {
    assert.equal(ui.$("main > section").id, "pilot");
    assert.ok(ui.$("#businessName"));
    enterProfile(ui);
    await settle();
    assert.match(ui.$("#pilotView").textContent, /Chưa đủ nguồn/);
    ui.click('[data-action="confirm-candidate"]');
    assert.equal(ui.$("#profile-businessName").value, "Quán A");
    completeProfile(ui);
    ui.click('[data-action="approve"]');
    assert.match(ui.$("#pilotNotice").textContent, /đồng ý duyệt/);
    assert.equal(ui.$("#gbpOutput"), null);
    ui.$("#ownerConsent").checked = true;
    ui.click('[data-action="approve"]');
    for (const id of ["#gbpOutput", "#passportOutput"]) {
      assert.match(ui.$(id).textContent, /Quán A/);
      assert.match(ui.$(id).textContent, /Lẩu cá/);
      assert.match(ui.$(id).textContent, /0900123456/);
    }
    ui.click('[data-action="save-approved"]');
    const stored = ui.w.localStorage.getItem(model.DRAFT_KEY);
    assert.equal(JSON.parse(stored).step, "outputs");
    const reloaded = setup({ stored });
    try {
      assert.ok(reloaded.$("#gbpOutput"));
      reloaded.click('[data-action="edit-profile"]');
      reloaded.fill("#profile-services", "Dịch vụ mới");
      reloaded.submit("#profileForm");
      reloaded.click('[data-action="approve"]');
      assert.equal(reloaded.$("#gbpOutput"), null);
    } finally {
      reloaded.close();
    }
  } finally {
    ui.close();
  }
});

test("saved unfinished profile resumes the same step and source responses never enter local storage", async () => {
  const ui = setup();
  try {
    enterProfile(ui);
    await settle();
    ui.click('[data-action="confirm-candidate"]');
    ui.fill("#profile-services", "Đang điền món");
    ui.click('[data-action="save-draft"]');
    const stored = ui.w.localStorage.getItem(model.DRAFT_KEY);
    assert.equal("review" in JSON.parse(stored), false);
    const reloaded = setup({ stored });
    try {
      assert.equal(reloaded.$("#profile-services").value, "Đang điền món");
    } finally {
      reloaded.close();
    }
  } finally {
    ui.close();
  }
});

test("explicit demo stays labelled demo even with a configured live endpoint", async () => {
  let calls = 0;
  const ui = setup({
    endpoint: "/api/mirror",
    fetchImpl: async () => {
      calls++;
      throw new Error("unused");
    },
  });
  try {
    ui.click('[data-action="demo"]');
    await settle();
    assert.match(ui.$("#modeBadge").textContent, /Ví dụ/);
    assert.doesNotMatch(ui.$("#pilotView").textContent, /Nguồn trực tiếp/);
    assert.equal(calls, 0);
  } finally {
    ui.close();
  }
});

test("failed live review sends once and never renders demo or success", async () => {
  let calls = 0;
  const ui = setup({
    endpoint: "/api/mirror",
    fetchImpl: async () => {
      calls++;
      throw new Error("offline");
    },
  });
  try {
    enterProfile(ui);
    ui.submit("#seedForm");
    await settle();
    assert.equal(calls, 1);
    assert.match(ui.$("#pilotNotice").textContent, /Chưa mở được/);
    assert.equal(ui.$('[data-action="confirm-candidate"]'), null);
  } finally {
    ui.close();
  }
});

test("concierge with no configured route never claims team delivery or persists a lead", () => {
  const ui = setup();
  try {
    ui.click('[data-action="concierge"]');
    assert.match(ui.$("#pilotNotice").textContent, /Chưa gửi hoặc ghi nhận/);
    assert.equal(ui.w.localStorage.getItem("aipass:pilot:concierge:v1"), null);
  } finally {
    ui.close();
  }
});

test("a source status injection is rejected before review rendering", async () => {
  const response = {
    ok: true,
    session_id: "s",
    server_state: "SHOW_RESULT",
    assistant_message: "",
    render_blocks: [],
    quick_replies: [],
    review: {
      mode: "live",
      sourceStatus: "available",
      summary: "",
      candidate: { name: "A", area: "B", confidence: "low" },
      signals: [
        {
          status: '\"><img src=x onerror=alert(1)>',
          label: "x",
          copy: "y",
          url: "",
          observedAt: null,
        },
      ],
    },
  };
  const ui = setup({
    endpoint: "/api/mirror",
    fetchImpl: async () =>
      new Response(JSON.stringify(response), {
        headers: { "Content-Type": "application/json" },
      }),
  });
  try {
    enterProfile(ui);
    await settle();
    assert.equal(ui.$("#pilotView img"), null);
    assert.match(ui.$("#pilotNotice").textContent, /không đúng định dạng/);
  } finally {
    ui.close();
  }
});
