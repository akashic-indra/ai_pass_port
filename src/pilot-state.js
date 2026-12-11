export const DRAFT_KEY = "aipass:pilot:draft:v1";
export const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
export const PROFILE_FIELDS = [
  ["businessName", "Tên business", 160],
  ["branch", "Chi nhánh", 240],
  ["address", "Địa chỉ / khu vực phục vụ", 320],
  ["contact", "Liên hệ được phép public", 180],
  ["hours", "Giờ hoạt động", 180],
  ["services", "Dịch vụ / món chính", 1600],
  ["conditions", "Điều kiện phục vụ", 1200],
];
const record = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const bounded = (value, max) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export function safePublicUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value.trim());
    if (
      !["https:", "http:"].includes(url.protocol) ||
      url.username ||
      url.password
    )
      return "";
    return url.href;
  } catch {
    return "";
  }
}
export function normalizeProfile(value = {}) {
  const profile = record(value) ? value : {};
  return Object.fromEntries(
    PROFILE_FIELDS.map(([key, , max]) => [key, bounded(profile[key], max)]),
  );
}
export function normalizeSeed(value = {}) {
  const seed = record(value) ? value : {};
  return {
    businessName: bounded(seed.businessName, 160),
    area: bounded(seed.area, 260),
    mapsUrl: bounded(seed.mapsUrl, 700),
  };
}
export function seedIsValid(seed = {}) {
  const value = normalizeSeed(seed);
  if (!value.businessName)
    return { ok: false, message: "Nhập tên business để bắt đầu." };
  if (!value.area && !safePublicUrl(value.mapsUrl))
    return {
      ok: false,
      message: "Thêm khu vực hoặc link Maps để tránh nhầm chi nhánh.",
    };
  if (value.mapsUrl && !safePublicUrl(value.mapsUrl))
    return {
      ok: false,
      message:
        "Link nguồn cần là URL http(s) hợp lệ, không chứa thông tin đăng nhập.",
    };
  return { ok: true };
}
export function createDraft(seed = {}, demo = false) {
  return {
    version: 1,
    seed: normalizeSeed(seed),
    profile: normalizeProfile(),
    identityConfirmed: false,
    approval: null,
    step: "seed",
    demo,
    updatedAt: null,
  };
}
export function updateDraftProfile(draft, value) {
  const profile = normalizeProfile(value);
  const changed =
    JSON.stringify(profile) !== JSON.stringify(normalizeProfile(draft.profile));
  return {
    ...draft,
    profile,
    approval: changed ? null : draft.approval,
    step: changed ? "profile" : draft.step,
  };
}
export function confirmIdentity(draft, identity) {
  // Only the owner's explicit identity confirmation becomes owner data. Source
  // observations, provider responses and inferred business facts stay in memory.
  const profile = normalizeProfile({
    ...draft.profile,
    businessName: bounded(identity.name, 160) || draft.seed.businessName,
    branch: bounded(identity.area, 240) || draft.seed.area,
  });
  return {
    ...draft,
    profile,
    identityConfirmed: true,
    approval: null,
    step: "profile",
  };
}
export function profileCompleteness(value = {}) {
  const profile = normalizeProfile(value);
  const missing = PROFILE_FIELDS.filter(([key]) => !profile[key]);
  const required = ["businessName", "address", "services"];
  return {
    completed: PROFILE_FIELDS.length - missing.length,
    total: PROFILE_FIELDS.length,
    missingLabel: missing.map(([, label]) => label).join(", "),
    canApprove: required.every((key) => Boolean(profile[key])),
  };
}
export function approveDraft(
  draft,
  ownerConsent,
  now = new Date().toISOString(),
) {
  if (
    !draft.identityConfirmed ||
    !ownerConsent ||
    !profileCompleteness(draft.profile).canApprove
  ) {
    throw new Error(
      "Cần xác nhận đúng địa điểm, bổ sung tên, địa chỉ/khu vực và dịch vụ, rồi đồng ý duyệt hồ sơ.",
    );
  }
  return {
    ...draft,
    profile: normalizeProfile(draft.profile),
    step: "outputs",
    approval: {
      approvedAt: now,
      snapshot: JSON.stringify(normalizeProfile(draft.profile)),
    },
  };
}
export function isApproved(draft) {
  return Boolean(
    draft.identityConfirmed &&
      draft.approval?.approvedAt &&
      draft.approval.snapshot ===
        JSON.stringify(normalizeProfile(draft.profile)) &&
      profileCompleteness(draft.profile).canApprove,
  );
}
export function buildOutputs(draft) {
  if (!isApproved(draft))
    throw new Error("Hồ sơ này cần được chủ business duyệt lại.");
  const p = normalizeProfile(draft.profile);
  // A GBP business name must stay the owner-entered name, without appending area,
  // keywords or a branch suffix that may violate Google's naming guidelines.
  const fields = Object.fromEntries(
    PROFILE_FIELDS.map(([key, label]) => [label, p[key] || "Chưa cung cấp"]),
  );
  const gbpText = [
    "BẢN NHÁP CẬP NHẬT GBP — cần người có quyền kiểm tra",
    ...Object.entries(fields).map(([label, value]) => `${label}: ${value}`),
  ].join("\n");
  const passport = {
    title: p.businessName,
    items: Object.entries(fields)
      .slice(1)
      .map(([label, value]) => `${label}: ${value}`),
  };
  return {
    profile: p,
    approvedAt: draft.approval.approvedAt,
    gbpText,
    passport,
    passportText: [passport.title, ...passport.items].join("\n"),
  };
}
export function createDemoReview(seed = {}) {
  const value = normalizeSeed(seed);
  return {
    mode: "demo",
    sourceStatus: "insufficient",
    candidate: {
      name: value.businessName || "Quán Đồng Quê Ven Kênh",
      area: value.area || "Chưa rõ chi nhánh",
      category: "",
      confidence: "low",
    },
    signals: [
      {
        label: "Giờ hoạt động chưa xác nhận",
        status: "conflict",
        copy: "Ví dụ: hai nơi ghi giờ khác nhau. Chưa khẳng định business này có mâu thuẫn thật.",
        question: "Giờ hiện tại của chi nhánh là gì?",
        url: "",
        observedAt: null,
      },
      {
        label: "Dịch vụ / món chính còn thiếu",
        status: "missing_signal",
        copy: "Chưa tra cứu nguồn live. Bạn có thể bổ sung nội dung chính chủ trong hồ sơ.",
        question: "Business cung cấp những gì?",
        url: "",
        observedAt: null,
      },
      {
        label: "Điều kiện phục vụ cần hỏi chủ",
        status: "inference_needs_confirmation",
        copy: "Ví dụ câu hỏi về nhóm đông, đặt trước hoặc chỗ đậu xe; chưa xem là dữ kiện.",
        question: "Những điều kiện nào được phép công khai?",
        url: "",
        observedAt: null,
      },
    ],
    summary:
      "Chưa đủ dữ kiện để kết luận. Các nhận xét là ví dụ minh họa, không phải phân tích business bạn nhập.",
  };
}

export function persistableDraft(draft, now = new Date().toISOString()) {
  const profile = normalizeProfile(draft.profile);
  const step = ["profile", "preview", "outputs"].includes(draft.step)
    ? draft.step
    : "seed";
  return {
    version: 1,
    seed: normalizeSeed(draft.seed),
    profile,
    identityConfirmed: draft.identityConfirmed === true,
    approval: isApproved(draft)
      ? {
          approvedAt: draft.approval.approvedAt,
          snapshot: JSON.stringify(profile),
        }
      : null,
    step,
    demo: draft.demo === true,
    updatedAt: now,
  };
}
export function saveDraft(draft, storage, now = new Date().toISOString()) {
  try {
    const value = persistableDraft(draft, now);
    (storage || globalThis.localStorage).setItem(
      DRAFT_KEY,
      JSON.stringify(value),
    );
    return { ok: true, updatedAt: now };
  } catch {
    return {
      ok: false,
      message: "Trình duyệt chưa lưu được. Hãy tải gói hồ sơ để giữ bản sao.",
    };
  }
}
export function loadDraft(storage, now = Date.now()) {
  try {
    storage ||= globalThis.localStorage;
    const value = JSON.parse(storage.getItem(DRAFT_KEY) || "null");
    if (!record(value) || value.version !== 1) return null;
    const updated = Date.parse(value.updatedAt);
    if (
      !Number.isFinite(updated) ||
      now - updated >= RETENTION_MS ||
      updated > now + 60000
    ) {
      storage.removeItem(DRAFT_KEY);
      return null;
    }
    const draft = {
      ...createDraft(value.seed, value.demo === true),
      profile: normalizeProfile(value.profile),
      identityConfirmed: value.identityConfirmed === true,
      step: ["profile", "preview", "outputs"].includes(value.step)
        ? value.step
        : "seed",
      updatedAt: value.updatedAt,
      approval: record(value.approval)
        ? {
            approvedAt: bounded(value.approval.approvedAt, 80),
            snapshot: bounded(value.approval.snapshot, 10000),
          }
        : null,
    };
    if (!draft.identityConfirmed) draft.step = "seed";
    if (!isApproved(draft)) {
      draft.approval = null;
      if (draft.step === "outputs") draft.step = "profile";
    }
    return draft;
  } catch {
    return null;
  }
}
export function deleteDraft(storage) {
  try {
    (storage || globalThis.localStorage).removeItem(DRAFT_KEY);
    return true;
  } catch {
    return false;
  }
}
