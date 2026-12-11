# AIpass / AIPassport

AIpass corporate homepage and the existing AIPassport pilot share one static build. The production frontend has no third-party JavaScript runtime dependencies.

- `/`, `/en/`, `/zh/`: complete Vietnamese, English and Simplified Chinese AIpass corporate pages, persistent navigation, flag language selector and five full-width scroll-responsive ASCII fields.
- `/aipassport/`: preserved owner-reviewed pilot: seed → review → location confirmation → profile → approval → GBP draft + Passport preview.
- `/api/mirror`: existing same-origin contract; no server is added by this refactor. Empty endpoint configuration remains an honest insufficient-source/manual flow, with a separate labelled example.

## AIPassport product research

Read the [discovery research brief](docs/AIPASSPORT_DISCOVERY_RESEARCH_BRIEF_VI.md) before proposing further product work. It records the founder's confirmed objective—discovery through queries without the business name—along with findings, unresolved concerns and research questions. Earlier pilot and technical proposals remain historical context, not proof that a webpage or an owner-supplied AI prompt achieves that objective. Corporate website work is separate.

## Development

Node.js 22+.

```sh
npm ci
npm run check
npm test
npm run build
npm run preview
```

Preview: `http://127.0.0.1:8765/`. The server exposes `dist/` only and returns 404 for unknown paths. It does not provide a live API. Never expose the repository root as a public directory.

```sh
npx playwright install chromium
npm run test:browser
npm run report:size
# With npm run preview already running:
npm run capture
```

Playwright and axe are development-only. Browser evidence is saved under ignored `artifacts/corporate/`. `AIPASS_BROWSER_PATH` can select a compatible existing Chromium executable.

## Editing

- `src/corporate/content.js`: complete VI/EN/zh-Hans copy, navigation, brand story, founder-confirmed official company names and public contact channels.
- `src/corporate/styles.css`: corporate font faces, canonical tokens and responsive layout; not loaded by the product.
- `src/corporate/motion.js`: exact Living ASCII v0.3 mark timeline and pure scroll progress.
- `src/corporate/motifs.js`: original procedural archetype geometry; static SVGs and canvas masks share a source.
- `src/corporate/app.js`: shared animation scheduler, lazy artwork, pause/reduced-motion policies and legacy fragment mapping.
- `src/corporate/pwa.js`: install guidance/native prompt, offline status, explicit update flow and remembered installed-app locale.
- `corporate-sw.js` and `corporate.webmanifest`: corporate offline shell, distinct app identity and install metadata.
- `scripts/render-corporate.mjs`: generates all three static locale pages, reciprocal hreflang metadata, sitemap, multilingual 404 and motif SVGs; run `npm run render:corporate` or build after editing copy/geometry.
- `aipassport/index.html` and `src/app.js`, `src/pilot-state.js`, `src/mirror-client.js`, `src/styles.css`: preserved pilot app and API boundary.

## Product continuity

The existing `aipass:pilot:draft:v1` key and data format remain unchanged. Local data is origin-specific: moving from `/` to `/aipassport/` on the same hostname keeps it; switching between apex and `www` does not share storage. No hostname/DNS redirect is introduced here.

The legacy `/sw.js` retirement worker remains available. Corporate pages register `/corporate-sw.js` at `/`; it caches an explicit public allowlist, migrates historical `aipass-pilot-*` caches and leaves product/API/callback/private/query routes to the network. Its revision is generated from the corporate build contents; updates wait for an explicit user action. The product keeps its narrower `/aipassport/` worker and cache. The legacy `/site.webmanifest` retains its existing installed product identity; the corporate manifest has a separate ID. API responses and arbitrary query URLs never enter either cache.

Root bookmarks with `#pilot`, `#how-it-works`, `#concierge`, or the earlier story fragment IDs map to the product, preserving queries/fragments. A bare `/` intentionally opens corporate content. Unknown paths remain 404; APIs/callbacks are not blanket-redirected.

## Review and release

Start with [deployment handoff](docs/DEPLOYMENT_HANDOFF.md) for the exact source branch, build output, production routes and worker requirements.

Read [corporate implementation report](docs/corporate-implementation.md), [company identity placement references](docs/corporate-identity-references.md), [asset sources and rights](docs/corporate-assets.md), and [the founder handoff](docs/AIPASS_HOMEPAGE_T3CODE_HANDOFF.md).

The existing Vercel configuration exports `dist/` for preview. Sites migration/backend provisioning remains separate work described in [pilot implementation notes](docs/pilot-implementation-vi.md) and [pilot handoff](docs/HANDOFF.md). This refactor does not create a Sites project, backend, credentials, analytics, payment integration or DNS change. Production release follows founder review.
