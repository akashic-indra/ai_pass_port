import { safePublicUrl } from "./pilot-state.js";

const STATES = new Set([
  "COLLECT_SEED",
  "CONFIRM_BUSINESS",
  "SHOW_RESULT",
  "COLLECT_GAPS",
  "END",
  "CANDIDATE_REVIEW",
  "PROFILE_EDIT",
  "PROFILE_APPROVAL",
  "OUTPUTS",
]);
export const SIGNAL_STATUSES = new Set([
  "confirmed_fact",
  "public_observation",
  "missing_signal",
  "inference_needs_confirmation",
  "conflict",
]);
const BLOCKS = new Set([
  "assistant_bubble",
  "seed_input",
  "business_candidate",
  "simulation_progress",
  "semantic_cluster_grid",
  "example_query_carousel",
  "public_footprint_mirror",
  "score_ring",
  "score_breakdown",
  "confidence_badge",
  "priority_gap_list",
  "before_after_preview",
  "trust_footer",
  "full_draft_cta",
  "error_recovery",
  "source_card",
  "profile_form",
  "output_card",
]);
const record = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const string = (value, limit) =>
  typeof value === "string" && value.length <= limit;
export function validateReview(review) {
  if (
    !record(review) ||
    !["live", "demo"].includes(review.mode) ||
    !["available", "insufficient", "error"].includes(review.sourceStatus) ||
    !record(review.candidate) ||
    !Array.isArray(review.signals) ||
    review.signals.length > 30 ||
    !string(review.summary, 2000)
  )
    throw new Error("Phiếu soi máy chủ không đúng định dạng.");
  const candidate = review.candidate;
  if (
    !string(candidate.name, 160) ||
    !candidate.name.trim() ||
    !string(candidate.area, 320) ||
    (candidate.category !== undefined && !string(candidate.category, 200)) ||
    !["low", "medium", "high"].includes(candidate.confidence)
  )
    throw new Error("Candidate máy chủ không đúng định dạng.");
  for (const signal of review.signals) {
    if (
      !record(signal) ||
      !string(signal.label, 200) ||
      !string(signal.copy, 2000) ||
      !SIGNAL_STATUSES.has(signal.status) ||
      (signal.question !== undefined && !string(signal.question, 1000)) ||
      !(
        signal.url === "" ||
        (string(signal.url, 2000) && safePublicUrl(signal.url))
      ) ||
      !(
        signal.observedAt === null ||
        (string(signal.observedAt, 80) &&
          Number.isFinite(Date.parse(signal.observedAt)))
      )
    ) {
      throw new Error("Dữ kiện nguồn máy chủ không đúng định dạng.");
    }
    if (
      review.mode === "live" &&
      signal.status === "confirmed_fact" &&
      (!signal.url || !signal.observedAt)
    ) {
      throw new Error("Dữ kiện được xác nhận cần có nguồn và thời điểm.");
    }
  }
  return review;
}
export function validateEnvelope(data) {
  if (
    !record(data) ||
    typeof data.ok !== "boolean" ||
    !STATES.has(data.server_state) ||
    !string(data.assistant_message, 4000) ||
    !Array.isArray(data.render_blocks) ||
    !Array.isArray(data.quick_replies) ||
    data.render_blocks.length > 30 ||
    data.quick_replies.length > 12 ||
    !(
      data.session_id === null ||
      (string(data.session_id, 200) && data.session_id.length > 0)
    )
  ) {
    throw new Error("Phản hồi máy chủ không đúng định dạng.");
  }
  for (const block of data.render_blocks)
    if (
      !record(block) ||
      !BLOCKS.has(block.type) ||
      !(record(block.data) || Array.isArray(block.data))
    )
      throw new Error("Nội dung phản hồi máy chủ không hợp lệ.");
  for (const reply of data.quick_replies)
    if (
      !record(reply) ||
      !string(reply.id, 100) ||
      !string(reply.label ?? reply.label_vi, 200)
    )
      throw new Error("Lựa chọn phản hồi máy chủ không hợp lệ.");
  if (data.review !== undefined) validateReview(data.review);
  if (data.ok && !data.session_id)
    throw new Error("Máy chủ chưa tạo phiên làm việc.");
  if (!data.ok)
    throw new Error(
      data.assistant_message || "Máy chủ chưa xử lý được yêu cầu.",
    );
  return data;
}
export function createMirrorClient({
  endpoint = "",
  origin,
  fetchImpl = globalThis.fetch,
  timeoutMs = 60000,
} = {}) {
  let url = null;
  let configurationError = null;
  if (endpoint.trim()) {
    try {
      url = new URL(endpoint, origin);
      if (
        url.origin !== origin ||
        !["http:", "https:"].includes(url.protocol) ||
        url.username ||
        url.password ||
        url.hash ||
        url.search ||
        !url.pathname.startsWith("/api/")
      )
        throw new Error();
    } catch {
      configurationError = new Error(
        "API cần dùng đường dẫn /api/ trên cùng tên miền.",
      );
    }
  }
  return {
    configured: Boolean(endpoint.trim()),
    async post(request) {
      if (configurationError) throw configurationError;
      if (!url) throw new Error("Chức năng soi trực tiếp chưa được cấu hình.");
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetchImpl(url.href, {
          method: "POST",
          credentials: "same-origin",
          redirect: "error",
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(request),
          signal: controller.signal,
        });
        if (!response.ok)
          throw new Error(`Máy chủ trả lỗi HTTP ${response.status}.`);
        if (!response.headers.get("content-type")?.includes("application/json"))
          throw new Error("Máy chủ chưa trả API JSON.");
        return validateEnvelope(await response.json());
      } catch (error) {
        if (controller.signal.aborted)
          throw new Error("Máy chủ phản hồi quá lâu. Vui lòng thử lại.");
        throw error;
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
