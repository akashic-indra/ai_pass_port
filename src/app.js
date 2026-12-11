import { createMirrorClient } from "./mirror-client.js";
import { retireLegacyWorker } from "./sw-migration.js";
import {
  approveDraft,
  buildOutputs,
  confirmIdentity,
  createDemoReview,
  createDraft,
  deleteDraft,
  isApproved,
  loadDraft,
  normalizeProfile,
  profileCompleteness,
  safePublicUrl,
  saveDraft,
  updateDraftProfile,
  seedIsValid,
  PROFILE_FIELDS,
} from "./pilot-state.js";

const $ = (selector, root = document) => root.querySelector(selector);
const view = $("#pilotView");
const notice = $("#pilotNotice");
const client = createMirrorClient({
  endpoint: $('meta[name="aipass-mirror-endpoint"]')?.content?.trim() || "",
  origin: window.location.origin,
});
const conciergeUrl = safePublicUrl(
  $('meta[name="aipass-concierge-url"]')?.content || "",
);
const recovered = loadDraft();
let state = {
  step: recovered?.step || "seed",
  draft: recovered || createDraft(),
  review: null,
  busy: false,
  generation: 0,
};
let installPrompt = null;

const text = (value) => String(value ?? "").trim();
function escapeHtml(value) {
  return text(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}
function formatTime(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return "Chưa rõ thời điểm";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
function scrollToPilot() {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  $("#pilot")?.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
}
function setNotice(message = "", kind = "") {
  notice.hidden = !message;
  notice.className = `notice ${kind}`.trim();
  notice.textContent = message;
}
function setStep(step) {
  state.step = step;
  const index = ["seed", "review", "profile", "outputs"].indexOf(
    step === "preview" ? "profile" : step,
  );
  $("#progressFill").style.width = `${((index + 1) / 4) * 100}%`;
  $("#stepLabel").textContent =
    `Bước ${index + 1}/4 · ${["Nhập business", "Đối chiếu nguồn", "Duyệt hồ sơ gốc", "Tạo hai đầu ra"][index]}`;
}
function updateMode() {
  const demo = state.review?.mode === "demo" || state.draft.demo;
  $("#modeBadge").textContent = demo
    ? "Ví dụ minh họa"
    : client.configured
      ? "Chờ nguồn trực tiếp"
      : "Chưa nối nguồn live";
}
function render({ focus = false } = {}) {
  updateMode();
  setStep(state.step);
  (
    ({
      seed: renderSeed,
      review: renderReview,
      profile: renderProfile,
      preview: renderOwnerPreview,
      outputs: renderOutputs,
    })[state.step] || renderSeed
  )();
  if (focus) {
    const heading = $("h3", view);
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }
}
function navigate(step) {
  state.draft.step = step;
  setStep(step);
  render({ focus: true });
}
function saveLocal() {
  const result = saveDraft(state.draft);
  if (!result.ok) {
    setNotice(result.message, "error");
    return false;
  }
  state.draft.updatedAt = result.updatedAt;
  $("#installHelp").hidden = false;
  return true;
}
function persistMessage() {
  if (saveLocal())
    setNotice(
      "Đã lưu trên thiết bị này trong 30 ngày. Chưa gửi cho team hoặc lưu lên server.",
      "success",
    );
}
function profileFromForm() {
  return normalizeProfile(
    Object.fromEntries(new FormData($("#profileForm")).entries()),
  );
}
function captureProfile() {
  state.draft = updateDraftProfile(state.draft, profileFromForm());
}

function renderSeed() {
  const seed = state.draft.seed;
  view.innerHTML = `<div class="view-card"><h3>Tên business và đúng chi nhánh</h3>
    <p>${client.configured ? "Lượt soi nguồn mới cần mạng. Xác nhận địa điểm trước khi duyệt dữ kiện." : "Chưa nối nguồn trực tiếp. Bạn có thể xem ví dụ có nhãn hoặc tự hoàn thiện hồ sơ."}</p>
    <form id="seedForm" class="field-grid">
      <div class="field"><label for="businessName">Tên business *</label><input id="businessName" name="businessName" maxlength="160" autocomplete="organization" required value="${escapeHtml(seed.businessName)}" placeholder="Ví dụ: Quán Đồng Quê Ven Kênh" /></div>
      <div class="field"><label for="area">Khu vực / chi nhánh</label><input id="area" name="area" maxlength="260" autocomplete="street-address" value="${escapeHtml(seed.area)}" placeholder="Ví dụ: Nhà Bè, TP.HCM" /><small>Cần khu vực nếu chưa có link Maps.</small></div>
      <div class="field"><label for="mapsUrl">Link Maps hoặc website chính chủ</label><input id="mapsUrl" name="mapsUrl" maxlength="700" inputmode="url" value="${escapeHtml(seed.mapsUrl)}" placeholder="https://maps.google.com/..." /></div>
      <div class="form-actions"><button class="button primary" type="submit">${client.configured ? "Mở phiếu soi" : "Mở phiếu chưa đủ nguồn"} →</button>
      <button class="button secondary" type="button" data-action="demo">Xem ví dụ có nhãn</button></div>
    </form>
    <p class="storage-note">Chỉ lưu trên thiết bị này khi bạn chọn lưu. Bản nháp hết hạn sau 30 ngày; có thể xóa bất kỳ lúc nào. Không lưu quan sát nguồn công khai hay phản hồi model offline.</p>
    ${state.draft.updatedAt ? `<p class="step-label">Lần lưu gần nhất: ${escapeHtml(formatTime(state.draft.updatedAt))}</p>` : ""}
    </div>`;
  $("#seedForm").addEventListener("submit", handleSeed);
}
async function handleSeed(event) {
  event.preventDefault();
  if (state.busy) return;
  const form = new FormData(event.currentTarget);
  const seed = {
    businessName: text(form.get("businessName")),
    area: text(form.get("area")),
    mapsUrl: text(form.get("mapsUrl")),
  };
  const validation = seedIsValid(seed);
  if (!validation.ok) {
    setNotice(validation.message, "error");
    return;
  }
  state.draft = createDraft(seed);
  state.review = null;
  await runReview();
}
async function runReview({ demo = false } = {}) {
  if (state.busy) return;
  const generation = ++state.generation;
  state.busy = true;
  const seed = { ...state.draft.seed };
  view.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
  });
  setNotice(demo ? "Đang mở ví dụ minh họa." : "Đang chuẩn bị phiếu soi…");
  try {
    let review;
    if (client.configured && !demo) {
      if (navigator.onLine === false)
        throw new Error(
          "Cần mạng để soi nguồn mới. Bản nháp đã lưu vẫn mở được.",
        );
      const response = await client.post({
        session_id: null,
        user_action: "review_business",
        client_state: "COLLECT_SEED",
        payload: { seed },
        metadata: {
          page_url: location.origin + location.pathname,
          locale: navigator.language || "vi-VN",
        },
      });
      if (!response.review)
        throw new Error("Máy chủ chưa trả phiếu soi hợp lệ.");
      review = response.review;
    } else {
      review = createDemoReview(seed);
      if (!demo) {
        review.mode = "manual";
        review.candidate = {
          name: seed.businessName,
          area: seed.area,
          category: "",
          confidence: "low",
        };
        review.signals = [];
        review.summary =
          "Chưa đủ nguồn để kết luận. Chưa có quan sát hoặc phân tích trực tiếp về business này.";
      }
    }
    if (generation !== state.generation) return;
    state.review = review;
    state.draft.demo = review.mode === "demo";
    setNotice(
      review.mode === "demo"
        ? "Ví dụ có nhãn; không phải tra cứu business bạn nhập."
        : review.sourceStatus === "insufficient"
          ? "Chưa đủ dữ kiện nguồn. Có thể tiếp tục bằng thông tin chính chủ."
          : "Kiểm tra đúng chi nhánh và từng nguồn trước khi tiếp tục.",
    );
    navigate("review");
  } catch (error) {
    if (generation === state.generation)
      setNotice(`Chưa mở được phiếu soi: ${error.message}`, "error");
  } finally {
    if (generation === state.generation) {
      state.busy = false;
      view.querySelectorAll("button").forEach((button) => {
        button.disabled = false;
      });
    }
  }
}
function renderSignal(signal) {
  const allowed = [
    "confirmed_fact",
    "public_observation",
    "missing_signal",
    "inference_needs_confirmation",
    "conflict",
  ];
  const status = allowed.includes(signal.status)
    ? signal.status
    : "inference_needs_confirmation";
  const names = {
    confirmed_fact: "Dữ kiện được xác nhận",
    public_observation: "Quan sát công khai",
    missing_signal: "Thiếu dữ kiện",
    inference_needs_confirmation: "Cần chủ xác nhận",
    conflict: "Có mâu thuẫn",
  };
  const url = safePublicUrl(signal.url);
  return `<article class="signal-card"><span class="signal-icon ${status}" aria-hidden="true">${status === "conflict" ? "×" : status === "missing_signal" ? "!" : "?"}</span>
    <div><span class="source-status">${names[status]}</span><strong>${escapeHtml(signal.label)}</strong><p>${escapeHtml(signal.copy)}</p>
    ${signal.question ? `<p><b>Cần hỏi:</b> ${escapeHtml(signal.question)}</p>` : ""}
    ${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Mở nguồn</a>` : "<p>Chưa có nguồn mở được.</p>"}
    <p class="step-label">Thời điểm quan sát: ${escapeHtml(formatTime(signal.observedAt))}</p></div></article>`;
}
function renderReview() {
  const review = state.review;
  if (!review) {
    navigate("seed");
    return;
  }
  const candidate = review.candidate;
  const signals = [...review.signals].sort((a, b) => {
    const order = {
      conflict: 0,
      missing_signal: 1,
      inference_needs_confirmation: 2,
      public_observation: 3,
      confirmed_fact: 4,
    };
    return order[a.status] - order[b.status];
  });
  const mode =
    review.mode === "demo"
      ? "Ví dụ minh họa"
      : review.mode === "live"
        ? "Nguồn trực tiếp"
        : "Thông tin bạn nhập · chưa tra cứu";
  view.innerHTML = `<div class="view-card"><h3>Đúng địa điểm, rồi mới duyệt nội dung</h3>
    <div class="review-summary"><strong>${escapeHtml(review.summary || "Chưa đủ dữ kiện để kết luận.")}</strong><span>Việc tiếp theo: xác nhận đúng chi nhánh, rồi điền các mục thiếu bằng thông tin chính chủ.</span></div>
    <div class="candidate"><strong>${escapeHtml(candidate.name)}</strong><p>${escapeHtml(candidate.area || "Chưa rõ chi nhánh")} ${escapeHtml(candidate.category || "")}</p>
    <div class="chip-row"><span class="chip">${mode}</span><span class="chip">Độ chắc nhận diện: ${escapeHtml(candidate.confidence)}</span></div></div>
    <div class="source-list">${signals.length ? signals.map(renderSignal).join("") : '<p class="empty">Chưa có nguồn đối chiếu. Không tự gán điểm số hoặc kết luận business đang thiếu gì.</p>'}</div>
    <p class="storage-note">Xác nhận địa điểm không đồng nghĩa duyệt mọi nhận xét. Thông tin nguồn chưa được chép vào hồ sơ gốc.</p>
    <div class="form-actions"><button class="button primary" type="button" data-action="confirm-candidate">Đúng địa điểm này →</button><button class="button secondary" type="button" data-action="back-seed">Không đúng / sửa chi nhánh</button></div></div>`;
}
function confirmCandidate() {
  if (!state.review) return;
  state.draft = confirmIdentity(state.draft, state.review.candidate);
  setNotice(
    "Đã xác nhận đúng địa điểm. Hãy bổ sung hồ sơ; nội dung vẫn cần bạn duyệt riêng.",
  );
  navigate("profile");
}
function renderProfile() {
  const p = normalizeProfile(state.draft.profile);
  const completeness = profileCompleteness(p);
  view.innerHTML = `<div class="view-card"><h3>Hồ sơ gốc của business</h3><p>Điền dữ kiện chính chủ. Để trống phần chưa chắc; cả hai output sẽ ghi rõ phần còn thiếu.</p>
    <div class="profile-meter"><span>${completeness.completed}/${completeness.total} trường có dữ liệu · không phải điểm Google/AI</span></div>
    <form id="profileForm" class="field-grid">
    ${PROFILE_FIELDS.map(
      ([
        key,
        label,
        max,
      ]) => `<div class="field"><label for="profile-${key}">${label}${["businessName", "address", "services"].includes(key) ? " *" : ""}</label>
      ${
        ["services", "conditions"].includes(key)
          ? `<textarea id="profile-${key}" name="${key}" maxlength="${max}" ${key === "services" ? "required" : ""}>${escapeHtml(p[key])}</textarea>`
          : `<input id="profile-${key}" name="${key}" maxlength="${max}" ${["businessName", "address"].includes(key) ? "required" : ""} value="${escapeHtml(p[key])}" />`
      }</div>`,
    ).join("")}
    <p class="storage-note">Lưu bản nháp chỉ lưu trên thiết bị này trong 30 ngày. Team chưa nhận được dữ liệu; bạn có thể xóa bản nháp bên dưới.</p>
    <div class="form-actions"><button class="button secondary" type="button" data-action="save-draft">Lưu bản nháp</button><button class="button primary" type="submit">Xem trước để duyệt →</button></div></form></div>`;
  $("#profileForm").addEventListener("input", () => {
    captureProfile();
  });
  $("#profileForm").addEventListener("submit", (event) => {
    event.preventDefault();
    captureProfile();
    if (!profileCompleteness(state.draft.profile).canApprove) {
      setNotice("Cần tên, địa chỉ/khu vực và dịch vụ/món chính.", "error");
      return;
    }
    setNotice("Kiểm tra toàn bộ hồ sơ trước khi đồng ý duyệt.");
    navigate("preview");
  });
}
function renderOwnerPreview() {
  if (!state.draft.identityConfirmed) {
    navigate("seed");
    return;
  }
  view.innerHTML = `<div class="view-card"><h3>Kiểm tra bản hồ sơ gốc</h3>
    <dl class="owner-preview">${PROFILE_FIELDS.map(([key, label]) => `<dt>${label}</dt><dd>${escapeHtml(state.draft.profile[key] || "Chưa cung cấp")}</dd>`).join("")}</dl>
    <label class="consent"><input id="ownerConsent" type="checkbox" /><span>Tôi là chủ hoặc người được phép xác nhận hồ sơ; tôi duyệt dữ kiện trên cho bản nháp GBP và Passport. Chưa đồng ý tự động publish.</span></label>
    <div class="form-actions"><button class="button secondary" type="button" data-action="edit-profile">Sửa hồ sơ</button><button class="button primary" type="button" data-action="approve">Duyệt và tạo hai bản nháp →</button></div></div>`;
}
function approveProfile() {
  try {
    state.draft = approveDraft(
      state.draft,
      $("#ownerConsent")?.checked === true,
    );
  } catch (error) {
    setNotice(error.message, "error");
    return;
  }
  setNotice(
    "Đã duyệt trong phiên này. Hai output dùng cùng snapshot; chưa publish hay gửi cho team.",
    "success",
  );
  navigate("outputs");
}
function renderOutputs() {
  let outputs;
  try {
    outputs = buildOutputs(state.draft);
  } catch (error) {
    setNotice(error.message, "error");
    navigate("profile");
    return;
  }
  view.innerHTML = `<div class="view-card"><h3>Hai bản nháp từ cùng hồ sơ đã duyệt</h3><p>${state.draft.demo ? "Bạn đang thử luồng ví dụ. " : ""}Chưa tự cập nhật GBP hoặc publish Passport. Người có quyền phải kiểm tra trước khi công khai.</p>
    <div class="output-grid"><article class="output-card"><h4>Bản cập nhật GBP</h4><p>Checklist dữ kiện để chủ tự cập nhật hoặc chuyển cho ops có quyền manager.</p><pre id="gbpOutput">${escapeHtml(outputs.gbpText)}</pre><button class="copy-button" type="button" data-copy="gbpOutput">Copy bản GBP</button></article>
    <article class="output-card"><h4>Passport preview</h4><strong>${escapeHtml(outputs.passport.title)}</strong><ul>${outputs.passport.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    <pre id="passportOutput">${escapeHtml(outputs.passportText)}</pre><button class="copy-button" type="button" data-copy="passportOutput">Copy preview</button></article></div>
    <p>Duyệt lúc ${escapeHtml(formatTime(outputs.approvedAt))}. Sửa dữ kiện sẽ hủy approval cũ.</p>
    <div class="form-actions"><button class="button secondary" type="button" data-action="save-approved">Lưu hồ sơ trên thiết bị</button><button class="button secondary" type="button" data-action="download">Tải gói hồ sơ</button><button class="button secondary" type="button" data-action="edit-profile">Chỉnh hồ sơ</button></div></div>`;
}
async function copyOutput(id, button) {
  try {
    await navigator.clipboard.writeText(
      document.getElementById(id)?.textContent || "",
    );
    button.textContent = "Đã copy";
  } catch {
    setNotice(
      "Không copy tự động được. Chọn và copy nội dung trong khung hoặc tải gói hồ sơ.",
      "error",
    );
  }
}
function downloadProfile() {
  const outputs = buildOutputs(state.draft);
  const blob = new Blob(
    [
      JSON.stringify(
        {
          ownerProfile: outputs.profile,
          approval: state.draft.approval,
          gbpDraft: outputs.gbpText,
          passportPreview: outputs.passport,
          demo: state.draft.demo,
        },
        null,
        2,
      ),
    ],
    { type: "application/json" },
  );
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "ai-passport-owner-approved.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function resetDraft() {
  state.generation++;
  state.busy = false;
  state.draft = createDraft();
  state.review = null;
  setNotice(
    "Đã bắt đầu phiên mới. Bản đã lưu vẫn còn cho tới khi bạn chọn xóa.",
  );
  navigate("seed");
}
function openResume() {
  if (state.step === "profile" && $("#profileForm")) captureProfile();
  const draft = loadDraft();
  if (!draft) {
    setNotice("Không có bản nháp đã lưu hoặc bản nháp đã hết hạn.");
    return;
  }
  state.generation++;
  state.busy = false;
  state.draft = draft;
  state.review = null;
  setNotice(
    "Đã mở dữ liệu bạn lưu trên thiết bị. Quan sát nguồn trực tiếp không được lưu offline.",
  );
  navigate(
    isApproved(draft)
      ? "outputs"
      : draft.identityConfirmed
        ? draft.step === "preview"
          ? "preview"
          : "profile"
        : "seed",
  );
  scrollToPilot();
}
function requestConcierge() {
  if (!conciergeUrl) {
    setNotice(
      "Chưa cấu hình kênh hỗ trợ. Chưa gửi hoặc ghi nhận yêu cầu với team. Bạn có thể tải gói hồ sơ để chuyển thủ công.",
    );
    scrollToPilot();
    return;
  }
  window.open(conciergeUrl, "_blank", "noopener,noreferrer");
  setNotice(
    "Đã yêu cầu mở kênh hỗ trợ. Bạn cần tự gửi tin nhắn và nội dung muốn chia sẻ; website chưa xác nhận team đã nhận.",
  );
  scrollToPilot();
}
async function installApp() {
  if (installPrompt) {
    await installPrompt.prompt();
    installPrompt = null;
  } else
    setNotice(
      "Nếu trình duyệt hỗ trợ: Android Chrome → menu → Cài đặt ứng dụng/Thêm vào màn hình chính. iOS Safari → Chia sẻ → Thêm vào MH chính.",
    );
}
document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.copy) {
    copyOutput(button.dataset.copy, button);
    return;
  }
  const action = button.dataset.action;
  if (state.busy && !["start", "resume", "delete-draft"].includes(action))
    return;
  if (action === "start") {
    resetDraft();
    scrollToPilot();
  } else if (action === "resume") openResume();
  else if (action === "concierge") requestConcierge();
  else if (action === "demo") {
    state.draft = createDraft(
      {
        businessName: "Quán Đồng Quê Ven Kênh (ví dụ)",
        area: "Nhà Bè, TP.HCM",
      },
      true,
    );
    runReview({ demo: true });
  } else if (action === "confirm-candidate") confirmCandidate();
  else if (action === "back-seed") navigate("seed");
  else if (action === "save-draft") {
    captureProfile();
    persistMessage();
  } else if (action === "edit-profile") navigate("profile");
  else if (action === "approve") approveProfile();
  else if (action === "save-approved") persistMessage();
  else if (action === "download") downloadProfile();
  else if (action === "install") installApp();
  else if (action === "delete-draft") {
    const deleted = deleteDraft();
    resetDraft();
    $("#installHelp").hidden = true;
    setNotice(
      deleted
        ? "Đã xóa bản lưu trên thiết bị. Chưa có bản sao được gửi lên server."
        : "Chưa xóa được: trình duyệt chặn quyền lưu trữ.",
      deleted ? "success" : "error",
    );
  }
});
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
});
if ("serviceWorker" in navigator)
  window.addEventListener("load", async () => {
    await retireLegacyWorker();
    try {
      await navigator.serviceWorker.register("/aipassport/sw.js", {
        scope: "/aipassport/", updateViaCache: "none",
      });
    } catch { /* The online pilot remains available without offline support. */ }
  });
if (/^#s(?:1|2|31|32|41|42|5)$/.test(location.hash)) scrollToPilot();
render();
