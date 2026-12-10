# AI Passport

AI Passport helps local businesses keep one owner-approved source profile and turn it into channel-specific outputs.

## Pilot currently implemented

The pilot is a mobile-first **Phiếu soi** flow:

1. Enter a business name with an area or public Maps link.
2. Review the candidate, source status, observation time and missing signals.
3. Fill and owner-approve the minimum AI Passport profile.
4. Generate a GBP update draft and a Passport preview from the same approved data.

The default intake reports insufficient sources until a live endpoint is configured; a separate example path is explicitly labelled as demo. Live review uses same-origin `POST /api/mirror`; it requires the ChatGPT Sites backend to return the documented JSON contract. The client does not call Apps Script, does not accept localStorage endpoint overrides, and does not silently turn failed live requests into demo results.

Drafts entered by the owner are stored locally only when they choose Save, for up to 30 days, with deletion controls. The future Sites backend should persist canonical sessions, source evidence, profiles, approvals and outputs in server-side storage, with authorization enforced on the server.

## Run checks

Use Node.js 22 or newer. Run `npm ci` to install the development test dependency (jsdom). Production frontend has no bundled third-party dependencies.

```sh
npm ci
npm run check
npm test
npm run build
```

`dist/` is a public frontend export. It includes the app shell and public assets, but no server implementation or secrets. ChatGPT Sites should adapt this source to its supported runtime, add the `/api/mirror` handler and D1/R2 bindings only when needed, then save a version before deploying.

## Preview locally

```sh
npm run build
python3 -m http.server 8000 --directory dist
```

Open [localhost:8000](http://localhost:8000). The demo works without a backend; live review requires the Sites API on the same origin.

## Product handoff

Read [product direction and pilot handoff](docs/product-direction-vi.md) before changing the flow. The older Apps Script/Gemini documents remain an archive; they are not the pilot backend contract. See [handoff](docs/HANDOFF.md) and [pilot implementation notes](docs/pilot-implementation-vi.md) for the current client contract, storage boundary and acceptance checks.
