const STATES = new Set(['COLLECT_SEED','CONFIRM_BUSINESS','SHOW_RESULT','COLLECT_GAPS','END','CANDIDATE_REVIEW','PROFILE_EDIT','PROFILE_APPROVAL','OUTPUTS']);
const BLOCKS = new Set(['assistant_bubble','seed_input','business_candidate','simulation_progress','semantic_cluster_grid','example_query_carousel','public_footprint_mirror','score_ring','score_breakdown','confidence_badge','priority_gap_list','before_after_preview','trust_footer','full_draft_cta','error_recovery','source_card','profile_form','output_card']);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
export function validateEnvelope(data) {
  if (!record(data) || typeof data.ok !== 'boolean' || !STATES.has(data.server_state) || typeof data.assistant_message !== 'string' || !Array.isArray(data.render_blocks) || !Array.isArray(data.quick_replies) || data.render_blocks.length > 30 || data.quick_replies.length > 12 || !(data.session_id === null || (typeof data.session_id === 'string' && data.session_id.length > 0 && data.session_id.length <= 200))) throw new Error('Phản hồi máy chủ không đúng định dạng.');
  for (const block of data.render_blocks) if (!record(block) || !BLOCKS.has(block.type) || !(record(block.data) || Array.isArray(block.data))) throw new Error('Nội dung phản hồi máy chủ không hợp lệ.');
  for (const reply of data.quick_replies) if (!record(reply) || typeof reply.id !== 'string' || typeof (reply.label ?? reply.label_vi) !== 'string') throw new Error('Lựa chọn phản hồi máy chủ không hợp lệ.');
  if (data.review !== undefined) {
    if (!record(data.review) || !record(data.review.candidate) || !Array.isArray(data.review.signals) || data.review.signals.length > 30) throw new Error('Phiếu soi máy chủ không đúng định dạng.');
    if (typeof data.review.candidate.name !== 'string' || typeof data.review.candidate.area !== 'string' || typeof data.review.candidate.confidence !== 'string') throw new Error('Candidate máy chủ không đúng định dạng.');
    for (const signal of data.review.signals) {
      if (!record(signal) || typeof signal.label !== 'string' || typeof signal.copy !== 'string' || typeof signal.status !== 'string' || (signal.url && !/^https?:\/\//i.test(signal.url))) throw new Error('Dữ kiện nguồn máy chủ không đúng định dạng.');
    }
  }
  if (data.ok && !data.session_id) throw new Error('Máy chủ chưa tạo phiên làm việc.');
  if (!data.ok) throw new Error(data.assistant_message || 'Máy chủ chưa xử lý được yêu cầu.');
  return data;
}
export function createMirrorClient({ endpoint = '', origin, fetchImpl = globalThis.fetch, timeoutMs = 60000 } = {}) {
  let url = null; let configurationError = null;
  if (endpoint.trim()) { try { url = new URL(endpoint, origin); if (url.origin !== origin || !['http:','https:'].includes(url.protocol) || url.username || url.password || url.hash || url.search || !url.pathname.startsWith('/api/')) throw new Error(); } catch { configurationError = new Error('API cần dùng đường dẫn /api/ trên cùng tên miền.'); } }
  return { configured: Boolean(endpoint.trim()), async post(request) { if (configurationError) throw configurationError; if (!url) throw new Error('Chức năng soi trực tiếp chưa được cấu hình.'); const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), timeoutMs); try { const response = await fetchImpl(url.href, { method:'POST', credentials:'same-origin', redirect:'error', headers:{'Content-Type':'application/json',Accept:'application/json'}, body:JSON.stringify(request), signal:controller.signal }); if (!response.ok) throw new Error(`Máy chủ trả lỗi HTTP ${response.status}.`); if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Máy chủ chưa trả API JSON.'); return validateEnvelope(await response.json()); } catch (error) { if (controller.signal.aborted) throw new Error('Máy chủ phản hồi quá lâu. Vui lòng thử lại.'); throw error; } finally { clearTimeout(timer); } } };
}
