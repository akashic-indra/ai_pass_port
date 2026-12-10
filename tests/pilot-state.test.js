import test from "node:test";
import assert from "node:assert/strict";
import {
  approveDraft,
  buildOutputs,
  confirmIdentity,
  createDemoReview,
  createDraft,
  DRAFT_KEY,
  isApproved,
  loadDraft,
  normalizeProfile,
  persistableDraft,
  profileCompleteness,
  saveDraft,
  seedIsValid,
  updateDraftProfile,
} from "../src/pilot-state.js";

function storage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) || null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
}

test("seed requires a name plus area or a safe public source", () => {
  assert.equal(seedIsValid({ businessName: "", area: "" }).ok, false);
  assert.equal(seedIsValid({ businessName: "Quán A", area: "" }).ok, false);
  assert.equal(
    seedIsValid({
      businessName: "Quán A",
      mapsUrl: "https://maps.google.com/a",
    }).ok,
    true,
  );
  assert.equal(
    seedIsValid({
      businessName: "Quán A",
      area: "Nhà Bè",
      mapsUrl: "javascript:alert(1)",
    }).ok,
    false,
  );
  assert.equal(
    seedIsValid({
      businessName: "Quán A",
      area: "Nhà Bè",
      mapsUrl: "https://user:pass@example.test",
    }).ok,
    false,
  );
});

test("identity confirmation and profile approval are separate", () => {
  const draft = createDraft({ businessName: "Quán A", area: "Nhà Bè" });
  const identified = confirmIdentity(draft, { name: "Quán A", area: "Nhà Bè" });
  assert.equal(identified.identityConfirmed, true);
  assert.equal(isApproved(identified), false);
  assert.equal(profileCompleteness(identified.profile).canApprove, false);
});

test("approval requires owner consent and required profile fields", () => {
  let draft = confirmIdentity(
    createDraft({ businessName: "Quán A", area: "Nhà Bè" }),
    { name: "Quán A", area: "Nhà Bè" },
  );
  draft = updateDraftProfile(draft, {
    businessName: "Quán A",
    address: "Nhà Bè",
    services: "Món quê",
  });
  assert.throws(() => approveDraft(draft, false), /duyệt hồ sơ/);
  draft = approveDraft(draft, true);
  assert.equal(isApproved(draft), true);
  const outputs = buildOutputs(draft);
  assert.match(outputs.gbpText, /Quán A/);
  assert.match(outputs.gbpText, /Món quê/);
});

test("editing an approved profile invalidates its approval snapshot", () => {
  let draft = confirmIdentity(
    createDraft({ businessName: "Quán A", area: "Nhà Bè" }),
    { name: "Quán A", area: "Nhà Bè" },
  );
  draft = updateDraftProfile(draft, {
    businessName: "Quán A",
    address: "Nhà Bè",
    services: "Món quê",
  });
  draft = approveDraft(draft, true);
  draft = updateDraftProfile(draft, {
    ...draft.profile,
    services: "Món quê và lẩu",
  });
  assert.equal(isApproved(draft), false);
  assert.throws(() => buildOutputs(draft), /duyệt lại/);
});

test("local draft storage expires and strips source observations", () => {
  const store = storage();
  let draft = confirmIdentity(
    createDraft({ businessName: "Quán A", area: "Nhà Bè" }),
    { name: "Quán A", area: "Nhà Bè" },
  );
  draft = updateDraftProfile(draft, {
    businessName: "Quán A",
    address: "Nhà Bè",
    services: "Món quê",
  });
  saveDraft(
    { ...draft, review: { rawHtml: "should not persist" } },
    store,
    "2026-01-01T00:00:00.000Z",
  );
  const persisted = JSON.parse(store.getItem(DRAFT_KEY));
  assert.equal("review" in persisted, false);
  assert.ok(loadDraft(store, Date.parse("2026-01-02T00:00:00.000Z")));
  assert.equal(loadDraft(store, Date.parse("2026-02-01T00:00:00.000Z")), null);
});

test("demo review labels uncertainty and does not claim live evidence", () => {
  const review = createDemoReview({ businessName: "Demo", area: "Nhà Bè" });
  assert.equal(review.mode, "demo");
  assert.ok(
    review.signals.some((signal) => signal.status === "missing_signal"),
  );
  assert.match(review.summary, /không phải phân tích/);
});

test("storage failures are reported and source/identity session metadata are not persisted", () => {
  const blocked = {
    setItem() {
      throw new Error("blocked");
    },
    getItem() {
      throw new Error("blocked");
    },
  };
  assert.equal(saveDraft(createDraft(), blocked).ok, false);
  assert.equal(loadDraft(blocked), null);
  const clean = persistableDraft({
    ...createDraft(),
    sessionId: "private",
    review: { provider: "raw" },
    candidate: { inferred: true },
  });
  assert.equal("sessionId" in clean, false);
  assert.equal("candidate" in clean, false);
  assert.equal("review" in clean, false);
});

test("an approved snapshot round trips with identical data, and a tampered snapshot requires approval", () => {
  const store = storage();
  let draft = confirmIdentity(
    createDraft({ businessName: "Quán A", area: "Nhà Bè" }),
    { name: "Quán A", area: "Nhà Bè" },
  );
  draft = updateDraftProfile(draft, {
    businessName: "Quán A",
    address: "Nhà Bè",
    services: "Món quê",
  });
  draft = approveDraft(draft, true);
  saveDraft(draft, store);
  const loaded = loadDraft(store);
  assert.equal(isApproved(loaded), true);
  assert.deepEqual(buildOutputs(loaded), buildOutputs(draft));
  const edited = JSON.parse(store.getItem(DRAFT_KEY));
  edited.profile.services = "Changed behind approval";
  store.setItem(DRAFT_KEY, JSON.stringify(edited));
  assert.equal(isApproved(loadDraft(store)), false);
});
