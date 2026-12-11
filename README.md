# AIPassport

Sản phẩm đầu tiên của Akashic Indra, hướng tới việc giúp doanh nghiệp Việt được tìm thấy trong ChatGPT. [Định hướng sản phẩm](docs/CHATGPT_BUSINESS_HUB_DIRECTION_VI.md) · [Handoff pilot](docs/HANDOFF.md).

## Build

Node.js 22+. Chạy `npm ci && npm run check && npm test && npm run build` để tạo `dist/`. Preview trang sản phẩm bằng `python3 -m http.server 8000 --directory dist` rồi mở `/aipassport/`.

## Tích hợp

Website [AIPS](https://aipass.io.vn) liên kết tới `/aipassport/`. Release ghép public export của repo này với public export của AIPS trên cùng origin, giữ đường dẫn service worker, Web App Manifest, dữ liệu localStorage và API `/api/mirror`. Backend không có trong public export.
