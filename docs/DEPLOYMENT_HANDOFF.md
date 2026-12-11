# AIpass — bàn giao bản corporate để deploy

Ngày bàn giao: 2026-12-11. Repo: `batman-begun/ai_pass_port`. Branch chứa bản giao diện founder vừa duyệt: **`feat/aipass-corporate-homepage`**. Lấy bản mới nhất trên branch này; `main` chưa được cập nhật bằng thao tác merge trong đợt implementation này.

Domain đích trong canonical, sitemap và metadata: **`https://aipass.io.vn/`**. Việc deploy production/domain được bàn giao cho ChatGPT agent; agent implementation chưa deploy hoặc sửa DNS.

## Lấy đúng mã nguồn và build

Fetch branch `origin/feat/aipass-corporate-homepage`, dùng commit SHA được thông báo trong tin nhắn bàn giao để đối chiếu. Dùng Node.js 22+ và package lock trong repo.

```sh
npm ci
npm run check
npm test
npm run build
```

**Thư mục publish là `dist/`**, được sinh bởi build allowlist. Không publish repo root. `dist/`, `node_modules/`, ảnh/video kiểm thử và báo cáo Playwright không được commit; build sẽ tạo đủ HTML, JavaScript, CSS, font, artwork, manifest và worker cần phục vụ.

Bản hiện tại đã pass 35 unit/DOM test và 17 browser test trên Chromium, gồm responsive 320–1440px, ba ngôn ngữ, accessibility, offline, PWA update, người dùng quay lại và nháp sản phẩm.

Nếu cần chạy lại browser suite:

```sh
npx playwright install chromium
npm run test:browser
```

## Hành vi host cần giữ

| URL / phần | Hành vi |
| --- | --- |
| `/`, `/en/`, `/zh/` | Trang corporate Việt, Anh, Trung; refresh và anchor trực tiếp hoạt động. |
| `/aipassport/` | Pilot sản phẩm hiện có, dùng cùng nguồn và draft schema/key. |
| `/corporate-sw.js` | JavaScript đúng MIME, `Cache-Control: no-cache`, root scope. Dùng file trong **dist**, đã có revision theo nội dung build. |
| `/sw.js` | Worker nghỉ hưu dành cho bản pilot cũ, vẫn cần được phục vụ đúng JavaScript. |
| `/aipassport/sw.js` | Worker sản phẩm, `Cache-Control: no-cache`, scope `/aipassport/`. |
| `/corporate.webmanifest` | PWA công ty; ID riêng, icon 192/512 và maskable. |
| `/site.webmanifest`, `/aipassport/site.webmanifest` | Giữ danh tính ứng dụng sản phẩm đã cài. |
| `/api/*`, callback, query riêng | Giữ routing/backend hiện có; frontend này không cung cấp API backend mới. |
| Đường dẫn không tồn tại | HTTP 404, dùng `404.html`; không rewrite toàn bộ URL thành homepage. |

`vercel.json` ghi lại redirect/header cho cấu hình preview Vercel. Nếu host production khác, chuyển hành vi tương đương sang host thực tế. Kiểm tra các worker và manifest không bị fallback thành HTML. Tất cả PWA cần HTTPS trên domain production.

Giữ cùng hostname/origin khi cần bảo toàn draft người dùng: localStorage của apex và `www` không dùng chung. Legacy root fragment `#pilot` và các story anchor cũ được frontend chuyển sang `/aipassport/`, giữ query/fragment. Không xóa localStorage để xử lý cache.

## Nội dung đã chốt và nội dung dummy

Tên chính thức theo xác nhận trực tiếp của founder:

- Công ty TNHH MTV AIpass
- Akashic Indra People and Systems Solutions Company Limited
- AIPASS CO., LTD.
- Thương hiệu AIpass; sản phẩm AIPassport.

Trang corporate có đủ ba ngôn ngữ. UI pilot AIPassport vẫn là tiếng Việt theo scope hiện tại. Contact đang dùng **dummy được founder yêu cầu**: email `.example`, số điện thoại được che và tên Zalo minh họa. Các mục này không gửi liên hệ và không phải kênh thật.

`docs/phase-0.01-technical-proposal-vi.md` là tài liệu đề xuất tương lai cho sản phẩm, không phải cấu hình backend đã triển khai và không phải yêu cầu provision thêm hạ tầng trong việc deploy corporate này.

## Kiểm tra sau deploy

Mở ba locale và product route, đổi ngôn ngữ khi đang đọc một section, kiểm tra footer/company profile trên desktop/mobile, kiểm tra MIME worker/manifest/font và HTTP 404. Kiểm tra PWA install/offline/update trên host thật, flow người dùng quay lại và nháp sản phẩm. Xác nhận API hiện có vẫn đi đúng backend. Ghi commit SHA/build đã deploy và bản rollback thực tế.

Chi tiết implementation: `docs/corporate-implementation.md`. Nguồn artwork/font: `docs/corporate-assets.md`. Tham khảo vị trí thông tin doanh nghiệp: `docs/corporate-identity-references.md`.
