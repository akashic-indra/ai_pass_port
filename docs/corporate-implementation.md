# AIpass corporate website — current implementation

Revision: 2026-12-11, including founder-confirmed official company names. This report supersedes the Vietnamese-only Genesis preview report. Implementation branch: `feat/aipass-corporate-homepage`. Production deployment is handed off separately; see [deployment handoff](DEPLOYMENT_HANDOFF.md).

## Corporate architecture and languages

- Complete, prerendered corporate pages: Vietnamese `/`, English `/en/`, Simplified Chinese `/zh/`. Every locale includes navigation, body copy, brand story, product descriptions, artwork descriptions, accessible labels, motion controls and PWA messages. The exact `Learn, and Love.` slogan and proper brand names remain invariant.
- Each locale has its own `html lang`, canonical, reciprocal `hreflang` links, description, Open Graph locale and localized structured data. The sitemap includes all three corporate pages plus the product. All three corporate pages and language links work with JavaScript disabled. The 404 page offers readable content in all three languages.
- Language selection uses native `details`, inline SVG flags and real links. It preserves the current fragment/query, including after navigating to another section. The installed app remembers the selected language; ordinary explicit URLs retain their own language.
- The header stays visible in both scroll directions. It includes About, Products, Solutions, Research and Contact. Anchor offsets, touch targets, Escape/outside-click behavior, keyboard focus and safe areas are handled. Container queries support enlarged text and desktop zoom as well as viewport breakpoints.
- The hero introduces AIpass and its three pillars. AIPassport appears as an ordinary entry in the product catalog; its name and direct links are removed from corporate header, hero and contact promotions. New product entries can use the same catalog structure without redesigning the homepage. No unbuilt products are presented as available.
- The existing Vietnamese AIPassport pilot at `/aipassport/`, owner-approved flow, API boundary and local draft schema/key remain intact. The corporate translations do not translate or restyle the pilot interface.

## Brand and full-width fields

The About section now explains **Akashic · Indra · People · System** in four cards: knowledge and possibility, interconnection, human agency and systems thinking. It explains the four glyphs and the learning/renewal cycle. The founder confirmed the official names on 2026-12-11. The About section now includes a five-row Company Information block and the footer repeats the Vietnamese name, international name and abbreviation. The Vietnamese name leads in a larger font. Names retain their exact spelling across locales; only labels are translated. Organization JSON-LD includes the official legalName and alternateName values. Conceptual inspirations are distinguished from scientific claims.

The five Ngũ Tượng use the existing original silhouette assets. Each is part of a full-width ASCII field with subtle sage wave ribbons and amber motif cells. Foreground panels use a translucent indigo surface, borders and depth. Their layout is independent of the decorative field; links and text remain stable for reading and interaction. A sticky art stage carries the field through each sector as foreground content scrolls above it. Scroll progress is geometry-derived and reversible, with independent slow wave movement.

The shared scheduler pauses hidden/offscreen work, lazy-loads each mask, caps DPR/frame rate and uses fewer cells on phones. Responsive aspect compensation keeps a tall phone field from vertically stretching its motif. Reduced motion produces a static canonical pose; the persistent pause control stops time animation. The Living Mark v0.3 timing and glyph source remain unchanged, and Ngũ Tượng stay outside the header and hero.

Desktop uses wide compositions, a four-column brand grid and a compact product row. Tablets and phones collapse cards and product content into readable stacks; the mobile menu remains accessible at 320px. IBM Plex Mono covers Latin/Vietnamese. Chinese glyphs use installed system CJK fonts because IBM Plex Mono does not contain Chinese; no font CDN is required.

## Corporate PWA

- `/corporate.webmanifest` has a distinct `/?app=aipass` application ID, standalone launch, theme/background colors, 192px/512px icons, a separate maskable icon and an Apple touch icon. Icons derive from the licensed Frozen Mark. Regenerate with `npm run icons:corporate`.
- `src/corporate/pwa.js` handles a native install prompt when available, Safari home-screen guidance otherwise, installed-state visibility, localized offline status and explicit update approval.
- `/corporate-sw.js` has root scope but intercepts only an explicit allowlist of public corporate pages/assets. It precaches all three locales, local fonts and SVG artwork. The only accepted query is the exact public `?source=pwa` launch query. Product routes, APIs, authentication/callback paths, private sources, third parties, arbitrary query URLs, unknown pages and mutations use the network.
- The build derives the offline-cache revision from corporate pages/modules, manifest, worker, artwork and fonts. Updates wait for the visitor's Update action, then reload. Failed or redirected responses cannot overwrite a working cached response. Offline visits use the matching locale's cached page.
- Activation removes older corporate cache revisions and historical `aipass-pilot-*` caches. It preserves `aipassport-shell-*`, unrelated caches and all draft localStorage. The product keeps its narrower worker. The legacy product manifests retain their existing identity; the old `/sw.js` retirement endpoint remains available for older installations.
- Vercel headers disable caching of the corporate worker script. Install/service-worker features require HTTPS in production (loopback works for local preview).

## Routes and deployment boundaries

Legacy root product fragments (`#pilot`, `#how-it-works`, `#concierge`, `#s1/#s2/#s31/#s32/#s41/#s42/#s5`) still map to `/aipassport/` with their query and fragment. Unknown routes remain 404. No blanket API or callback redirects are introduced. Origin-scoped drafts are not shared between apex and `www`.

The build exports only public allowlisted frontend files into `dist/`; documentation, tests, backend research and repository content are excluded. No hosting, DNS, database, credentials, analytics or production data changed.

## Verification

- `npm run build`, `npm run check`, `git diff --check`.
- 35 unit/DOM tests: existing owner approval and API boundaries; logo timing and reverse geometry; translation completeness and reciprocal metadata; corporate/product worker cache and migration boundaries.
- 17 browser tests pass. The suite covers all three locales, 320–1440px layouts, 200% zoom, doubled text, keyboard and touch navigation, flag language switching after section navigation, no-JS pages, reduced motion and pause persistence, direct anchors, full-width art, offline locale switching, install guidance, explicit update activation, old root-worker migration, product offline reload and draft preservation.
- axe automated WCAG AA checks cover desktop/mobile, all three languages and open language/mobile menus. These checks do not replace human usability review.
- Browser environment: desktop Chromium on macOS, including mobile viewport/touch/user-agent emulation. Native iOS Safari, Android Chrome, physical-device installation and a deployed host are not verified. Earlier Genesis Lighthouse scores apply to its earlier build; they have not been reused as measurements of this revision.

Screenshots and recordings are local under ignored `artifacts/corporate/`. `npm run capture` records the current logo cycle and down/up sector scroll. Preview URLs while `npm run preview` is active:

- `http://127.0.0.1:8765/`
- `http://127.0.0.1:8765/en/`
- `http://127.0.0.1:8765/zh/`

## Remaining founder inputs

The founder requested temporary dummy contact details for layout review. All three locales show an illustrative email (`hello@aipass.example`), masked phone number and Zalo name, clearly labeled as illustrative. These are display-only placeholders; no form submits or messages are sent. Replace them by adding confirmed public channels to `contactChannels` in `src/corporate/content.js`.

Brand silhouette/copy review and the logo-reference comparison noted in `docs/corporate-assets.md` remain visual review items. Production release requires a real host preview, route/service-worker/install checks and the existing release approval.

## Corporate identity placement research

See [Vietnam-first company identity references](corporate-identity-references.md) for the FPT, Viettel, VNG, CMC, Microsoft and Alphabet references and the naming/typography rationale. Current names follow the founder confirmation in this thread; it supersedes the tentative naming status in the original Genesis handoff.
