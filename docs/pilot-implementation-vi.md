# Ghi chú triển khai pilot

Tài liệu này chuyển các quyết định trong `docs/product-direction-vi.md` thành phạm vi code review được.

## Luồng đã có trong client

`seed → review → profile → outputs`.

- `seed`: tên business bắt buộc; phải có khu vực hoặc URL `http(s)`.
- `review`: candidate và từng signal phải có status, copy, URL nếu có và thời điểm quan sát. Fixture luôn hiển thị nhãn demo và không được dùng như bằng chứng live.
- `profile`: owner sửa các trường tối thiểu rồi duyệt. Ba trường bắt buộc của pilot là tên, địa chỉ/khu vực và dịch vụ/món chính.
- `outputs`: tạo bản nháp GBP và Passport preview bằng cùng profile đã duyệt. Không tự publish lên GBP.

## Client/backend boundary

Client gửi JSON `POST /api/mirror` trên cùng origin. Client chỉ chấp nhận response JSON có `ok`, `session_id`, `server_state`, `assistant_message`, `render_blocks` và `quick_replies`; backend có thể thêm `review` để trả candidate/signals cho pilot. Client giới hạn response block/reply, timeout request, không tự retry mutation và không chấp nhận redirect/login HTML.

Backend Sites phải là authority cho session, transition, candidate, owner approval, rate limits, idempotency và model output. `client_state`, candidate và profile từ browser chỉ là input; không dùng chúng để bypass quyền hoặc xác nhận fact. D1 là nơi phù hợp cho session, evidence, profile versions, approvals, outputs, events và idempotency. Chỉ dùng R2 khi pilot có file upload.

Secrets, model credentials, provider adapter và source fetching phải nằm server-side. Không lưu API key trong frontend, localStorage hay public export. Với public anonymous sessions, cần cookie/session binding và giới hạn abuse; nếu thêm Sign in with ChatGPT, kiểm tra identity và quyền record trong backend.

## PWA/offline boundary

`sw.js` chỉ cache app shell GET requests. Draft owner nhập được lưu local để mở lại trong pilot. Review live cần mạng; service worker không cache API POST hoặc biến dữ liệu fixture thành kết quả live. Khi Sites tạo version mới, đổi cache version để app shell được cập nhật.

## Acceptance trước deploy

- Mobile: seed trùng tên, thiếu khu vực, URL sai, chữ dài và bàn phím đều có trạng thái rõ.
- Review: nguồn lỗi/thiếu, thời điểm, candidate mơ hồ và fixture đều có nhãn; không bịa fact.
- Profile: không thể approve khi thiếu tên, địa chỉ/khu vực hoặc dịch vụ/món chính; output lấy cùng dữ liệu đã duyệt.
- Outputs: GBP chỉ là draft; Passport preview hiển thị owner-approved; không có auto-publish.
- Live errors: HTTP lỗi, HTML login, JSON sai, timeout và quota không retry ngầm, không fallback sang demo.
- PWA: reload mở lại draft local; offline chỉ mở app shell/draft; review mới báo cần mạng.
- Sites: public export không phục vụ source backend, test, docs nội bộ hoặc secrets; save version và review trước deploy; chỉ đổi DNS sau khi kiểm tra URL Sites.
