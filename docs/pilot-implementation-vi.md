# Pilot implementation — 2026-12-10

> **Bối cảnh lịch sử.** Xem [định hướng ChatGPT Business Hub](CHATGPT_BUSINESS_HUB_DIRECTION_VI.md) cho các quyết định sản phẩm và kỹ thuật hiện hành. Nội dung dưới đây ghi lại nghiên cứu, đề xuất hoặc hành vi pilot tại thời điểm soạn.

Áp dụng `docs/product-direction-vi.md` từ PR #6. Đây là bản pilot client để review trước khi chuyển sang ChatGPT Sites.

## Luồng có thể chạy

`seed → review → confirm location → profile → owner preview/consent → outputs`.

- Form nhập tên và khu vực/link nằm trên màn đầu, trước phần giới thiệu. Có nhánh sửa khi sai/trùng chi nhánh.
- Endpoint trống: hiển thị phiếu **chưa đủ nguồn**, không kết luận hay gán điểm business. Có ví dụ riêng, gắn nhãn demo kể cả khi endpoint live được cấu hình. Mục mâu thuẫn/thiếu nằm đầu phiếu; câu hỏi, URL và thời điểm nằm sát từng nhận xét.
- Xác nhận địa điểm và duyệt nội dung là hai thao tác riêng. Dữ kiện nguồn không được tự chuyển thành hồ sơ đã duyệt.
- Owner điền tên, chi nhánh, địa chỉ/khu vực, liên hệ, giờ, dịch vụ và điều kiện phục vụ. Tối thiểu cần tên, địa chỉ/khu vực và dịch vụ; trường chưa cung cấp được ghi rõ trong output.
- Owner xem trước toàn bộ hồ sơ, chọn consent rồi tạo hai bản nháp. Approval giữ snapshot; sửa dữ kiện hủy snapshot cũ.
- GBP draft và Passport preview dùng cùng snapshot. Có copy và tải gói JSON để concierge hỗ trợ thủ công. Không auto-publish lên GBP hay lên web; copy GBP chưa chứng minh đã cập nhật hoặc truy xuất được từ nền tảng.

## Hợp đồng backend cần nối trên Sites

`POST /api/mirror`, cùng origin, JSON, action `review_business`. Request:

```json
{
  "session_id": null,
  "client_state": "COLLECT_SEED",
  "user_action": "review_business",
  "payload": {
    "seed": { "businessName": "Quán A", "area": "Nhà Bè", "mapsUrl": "" }
  },
  "metadata": { "page_url": "https://www.aipass.io.vn/", "locale": "vi-VN" }
}
```

Response:

```json
{
  "ok": true,
  "session_id": "server-created-id",
  "server_state": "SHOW_RESULT",
  "assistant_message": "Đối chiếu nguồn trước khi duyệt.",
  "render_blocks": [],
  "quick_replies": [],
  "review": {
    "mode": "live",
    "sourceStatus": "insufficient",
    "candidate": {
      "name": "Quán A",
      "area": "Nhà Bè",
      "category": "",
      "confidence": "low"
    },
    "signals": [],
    "summary": "Chưa đủ nguồn để kết luận."
  }
}
```

`review` bắt buộc cho action này. Mode `live|demo`; source status `available|insufficient|error`. Signal có `label`, `copy`, `status`, `question` (optional), `url` (http(s) hoặc rỗng), `observedAt` (ISO hoặc null). Status chỉ nhận `confirmed_fact|public_observation|missing_signal|inference_needs_confirmation|conflict`. Confirmed signal live cần URL và thời điểm. Client kiểm tra schema, không chấp nhận login HTML, lỗi nghiệp vụ hoặc response sai; không tự retry và không fallback lỗi live sang demo.

Sau khi nối và kiểm tra API thật, đặt meta `aipass-mirror-endpoint` thành `/api/mirror`. Không dùng transport `text/plain`/Apps Script cũ.

Chưa có server/D1 trong PR. Hiện approval là thao tác của visitor trong client và dùng cho bản nháp, không phải xác minh danh tính chủ business. Backend Sites phải giữ authority cho session, identity/authorization, state, canonical candidate/profile, approval versions, idempotency, quota/site budget và model schema/evidence validation. Không tin session/profile/state do browser gửi làm căn cứ quyền hoặc dữ kiện đã xác minh. Secrets và provider adapter chỉ ở server; rà điều khoản Places/Gemini trước khi lưu dữ kiện nguồn. D1 lưu records; chỉ thêm R2 khi có upload.

## Lưu nháp, PWA và concierge

- Bấm **Lưu bản nháp** hoặc **Lưu hồ sơ trên thiết bị** mới ghi localStorage. Bản lưu chỉ có seed owner nhập, tên/chi nhánh owner xác nhận, profile owner điền, approval snapshot và bước tiếp tục. Không lưu signals, model output, candidate raw, session credential hoặc source responses. Load sanitize theo schema và hết hạn 30 ngày; có nút xóa.
- Reload mở đúng profile/preview/outputs đã lưu. Lỗi quota/private browsing được báo thay vì khẳng định đã lưu. Thiết bị dùng chung có thể đọc bản local; UI có thông báo trước khi lưu. Tải gói owner-approved JSON để giữ bản sao thủ công.
- Manifest + icon standalone; service worker cache **chỉ allowlist app shell GET**, không cache API GET/POST, URL có query, nguồn hay arbitrary responses. Cache network-first; cache version mới chờ các tab cũ đóng rồi activate. Xóa riêng cache pilot cũ. Mời cài/hướng dẫn sau lần lưu, hỗ trợ `beforeinstallprompt` khi có. Chưa xác minh install/update thực trên Android Chrome/iOS Safari.
- Meta `aipass-concierge-url`: URL kênh Zalo/operator hợp lệ nếu đã có. Trống thì UI nói rõ chưa gửi/ghi nhận với team, không lưu lead local rồi claim delivered. Mở kênh không tự gửi tin nhắn. Không có số Zalo được đoán sẵn.
- Số quán trả tiền, dùng output thứ hai/lý do bỏ qua, conversion và thời gian ops: **chưa có dashboard/telemetry server**. Ops ghi thủ công theo bảng ở `docs/HANDOFF.md` trong concierge pilot. Không có thanh toán nhúng hay benchmark trong scope này.

## Kiểm tra đã chạy

- `npm run check`: syntax toàn bộ JS và service worker.
- `npm test`: 24 tests, gồm state/approval/persistence, API/network/timeout, DOM luồng đầy đủ và cache boundary. DOM dùng jsdom; không thay thế browser layout/device tests.
- `npm run build`: public allowlist ra `dist/`; backend/docs/tests/secrets không nằm trong export.
- `git diff --check`; kiểm tra link Markdown, HTML/module/assets và manifest.

`vercel.json` khai báo build/output `dist` cho preview GitHub hiện tại. Đích deploy vẫn là Sites. Chưa deploy Sites, provision project/bindings hay đổi DNS. Vercel preview đầu tiên lỗi; GitHub không có log chi tiết và CLI chưa có credential, nên không khẳng định nguyên nhân. Cấu hình output đã bổ sung để lần build kế tiếp có public directory xác định.

## Checklist vòng review và deploy tiếp theo

- Mobile/desktop layout, focus/bàn phím/chữ dài; cài/mở lại/offline/update trên Android Chrome và iOS Safari.
- Nối backend Sites theo contract; kiểm nguồn lỗi, trùng tên, source conflict, thiếu evidence, quota và identity boundaries bằng nguồn thật.
- Lưu canonical profile/approval/evidence server đúng điều khoản; concierge chuyển giao được cho ops với quyền GBP hợp lệ.
- Save một version Sites để review, rồi deploy sau vòng codebase review. Custom domain/DNS dùng bản ghi Sites cấp; giữ domain `aipass.io.vn` và `www` theo canonical đã chọn.
