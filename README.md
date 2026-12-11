# AI Passport

AIPassport chọn OpenAI và ChatGPT Business Hub làm thị trường đầu tiên. Mục tiêu là giúp doanh nghiệp Việt được khách chưa biết tên tìm thấy trong ChatGPT. Đọc [định hướng hiện hành](docs/CHATGPT_BUSINESS_HUB_DIRECTION_VI.md) trước khi chọn công việc sản phẩm hoặc kiến trúc. Phần dưới mô tả pilot đã có.

## Pilot currently implemented

The pilot is a mobile-first **Phiếu soi** flow:

1. Enter a business name with an area or public Maps link.
2. Review the candidate, source status, observation time and missing signals.
3. Fill and owner-approve the minimum AI Passport profile.
4. Generate a GBP update draft and a Passport preview from the same approved data.

The default intake reports insufficient sources until a live endpoint is configured; a separate example path is explicitly labelled as demo. Live review uses same-origin `POST /api/mirror`; a compatible same-origin backend can implement the documented JSON contract. The client does not call Apps Script, does not accept localStorage endpoint overrides, and does not silently turn failed live requests into demo results.

Drafts entered by the owner are stored locally only when they choose Save, for up to 30 days, with deletion controls.

## Run checks

Use Node.js 22 or newer. Run `npm ci` to install the development test dependency (jsdom). Production frontend has no bundled third-party dependencies.

```sh
npm ci
npm run check
npm test
npm run build
```

`dist/` is a public frontend export. It includes the app shell and public assets, but no server implementation or secrets.

## Preview locally

```sh
npm run build
python3 -m http.server 8000 --directory dist
```

Open [localhost:8000](http://localhost:8000). The demo works without a backend; live review requires a compatible API on the same origin.

## Tài liệu pilot

[Handoff](docs/HANDOFF.md) và [implementation notes](docs/pilot-implementation-vi.md) mô tả hợp đồng client, lưu trữ và phép thử của pilot.
