# AIpass — Corporate Homepage Implementation Handoff

**Version:** 0.1 · 2026-12-11\
**Target:** `https://aipass.io.vn/`\
**Audience:** T3Code implementation agent\
**Status:** Ready for implementation; founder review required for unresolved content and production release.\
**Scope:** Corporate identity → functional corporate homepage → safe relocation of existing AIPassport product. This document is the implementation brief, not a declaration that the company is incorporated or that deployment has occurred.

## Founder naming update — 2026-12-11

The founder has confirmed that the Vietnamese, international and abbreviated names in §1.1 are **official**. This confirmation supersedes their original tentative status below. Present `Công ty TNHH MTV AIpass`, `Akashic Indra People and Systems Solutions Company Limited` and `AIPASS CO., LTD.` in company information and the footer without a proposed/tentative label. Keep the exact names in every language. The historical brief below is retained for context; registration numbers, addresses and other facts are separate fields.

## 0. Agent mission and authority

Implement a coherent, production-quality corporate website for AIpass, not a standalone design demo. Preserve the existing AIPassport product and its working behavior. Reuse the current repository, stack, hosting, build and deployment conventions wherever feasible; do not introduce a new framework, Vercel dependency, backend or separate site without a demonstrated need. Do not replace the existing product with a corporate landing page that breaks its routes or functionality.

Read this document completely before editing. Treat **LOCKED** items as requirements, **PROPOSED** items as sensible implementation defaults subject to founder review, and **VERIFY** items as facts to discover from the repo or founder. Do not use historical mockups as permission to alter locked decisions. Implement the reversible portions even if some business content is pending; never fill the gaps with invented claims.

**Workflow:** inspect repository and actual production configuration → establish baseline and route map → implement in a branch → run tests/build → deploy preview or staging if already supported → provide visual and functional evidence → obtain release approval if not already explicitly granted in the execution environment → deploy through existing pipeline → smoke test and retain rollback. User's desire to launch the homepage is not permission to change unrelated infrastructure, DNS, credentials, payment rules or legal status.

The handoff author attempted to inspect the public root but could not retrieve it through the web tool. Repository, framework, current routes, product integrations, hosting and deployment state have not been independently verified. T3Code must establish those facts; do not assume this brief describes the current technical implementation.

## 1. Corporate identity and doctrine

### 1.1 Names and positioning

| Field | Canon / status |
|---|---|
| Public brand | **AIpass** — exact capitalization |
| Domain | `aipass.io.vn` |
| First product | **AIPassport** — exact capitalization |
| Proposed Vietnamese legal name | Công ty TNHH MTV AIpass |
| Proposed international legal name | Akashic Indra People and Systems Solutions Company Limited |
| Proposed abbreviated legal name | AIPASS CO., LTD. |
| Symbolic core | AIPS — Akashic · Indra · People · System |
| Slogan | **Learn, and Love.** (preserve comma, period, capitalization) |

The corporate legal names are tentative; registration, trademark availability and legal status are not established by this document. Use `AIpass` publicly, not an unverified company suffix, enterprise registration number, legal address or incorporation claim. The symbolic core uses singular *System*; the proposed legal name uses plural *Systems*. Do not silently conflate them.

### 1.2 Founding philosophy (approved conceptual direction; editorial copy below is proposed)

AI is a lever for expanding human and organizational capabilities and economic opportunity. Every amplification also creates counterforces: dependency, inequality, disruption, systemic risk and, in the extreme, existential risk. The Newtonian action/reaction analogy is metaphorical, not a claimed physical law of society. AIpass seeks to contribute to understanding, sharing, companionship, trust, cooperation and coexistence between humans and machines. Trust should come from verifiable behavior, accountability and respect for human agency; do not assume machines possess consciousness. Learning and love are the founder's guiding orientation.

The brand should communicate scientific curiosity, maturity and human warmth, not religious advocacy, mystical guarantees, AI hype or technological determinism. Akashic and Indra's Net are conceptual inspirations, not scientific evidence.

### 1.3 Business pillars — LOCKED

- **Products / Sản phẩm:** build useful AI-enabled products; AIPassport is the first product.
- **Solutions / Giải pháp:** consulting, design and integration of tailored AI systems for organizations; describe intended services without claiming unverified customers, projects or certifications.
- **Research / Nghiên cứu:** pursue understanding and responsible development of AI; long-term aspiration for a genuine scientific AI Lab. Do not present a fully staffed or operational lab, publications, research partnerships, or credentials unless verified.

AIPassport concept: help businesses standardize and maintain accurate, structured, machine-readable business information so it can be more readily understood by AI systems and digital discovery platforms. Do not imply guaranteed placement/ranking, official affiliation, automatic verification or platform acceptance. Product claims must match actual implementation.

## 2. Brand design canon — LOCKED

### 2.1 Akashic Ember palette

```css
:root {
  --midnight-indigo: #171A2F;
  --deep-space-blue: #22294A;
  --amber-ember:     #C98A2E;
  --copper-gold:     #B46A3C;
  --muted-sage:      #7C8F6A;
  --moss-teal:       #4F6F68;
  --ivory-mist:      #F3EFE6;
  --stone-gray:      #A7A3A0;
  --charcoal-ink:    #232323;
  --ascii-luminous:  #E2A65C; /* motion accent used in approved prototype */
}
```

Use the indigo family as the dominant field, amber/copper as accents, sage/teal for restrained living elements, ivory for main text. The previously discussed 70/20/10 Cosmic/Ember/Living ratio is a visual heuristic, not a hard layout constraint. Test contrast at actual type sizes and states; do not use muted decorative colors for small essential text if contrast is insufficient. No gratuitous neon, chrome, generic gradients, starfields, space illustrations, cyberpunk overload, or metallic sci-fi logos.

### 2.2 Typography — IBM Plex Mono only

Founder approved **IBM Plex Mono** as the single corporate font family. Enterprise Computational Minimalism: terminal DNA, refined, slender, mature, Vietnamese-friendly. Recursive and Geist Mono were rejected. Do not switch to another design family or create a dual human/machine type system. The product's existing UI is a separate migration concern: do not restyle working product screens merely to satisfy this homepage brief.

- Self-host licensed WOFF2 assets from the official distribution (include license); use Vietnamese and Latin subsets or a verified complete font. No mandatory third-party font CDN at runtime. Retain a system monospace fallback solely for failure/loading.
- Verify that Vietnamese glyphs and stacked diacritics actually render in IBM Plex Mono rather than silently falling back; test NFC and NFD where relevant. Sample: `Ă Â Đ Ê Ô Ơ Ư · ẵ ẫ ễ ỗ ỡ ữ ự ệ ộ · Trí tuệ, tương liên, cùng tồn tại.`
- **Proposed** hierarchy: display 200, headings 300, body 400, buttons/nav 500. Use 300 instead of 200 at smaller display sizes if legibility requires. Body 15–17px, line-height 1.65–1.85; use responsive clamp for headings (mobile-first). Avoid excessive tracking, all caps in body text, clipped accents, overly wide paragraphs, and tiny type. Long Vietnamese terms must wrap cleanly. Test at 200% zoom.
- Logo glyph outlines are a distinct symbolic asset; the approved reference used Georgia-style mathematical glyph sampling, not the corporate text font. Keep the approved glyph shapes even if IBM Plex Mono does not cover all mathematical symbols. Use deterministic vector masks or a licensed glyph source for those shapes, not an accidental fallback.

### 2.3 Visual language

**Computational Đông Sơn**: Binary Matrix as material, Vietnamese Đông Sơn bronze-drum geometry/rhythm as structural inspiration, Living Field as movement principle. ASCII Aesthetics, especially Living ASCII, is the chosen rendering language. Do not substitute generic AI brains, robots, Buddha silhouettes, cosmic art or Chinese decorative motifs. Render motifs through procedural characters or precise geometry, not stock illustrations.

The overall experience must be credible in a global B2B setting: calm, precise, accessible, responsive, content-first. Terminal influence is expressed by typography, character fields and behavior, not fake OS windows, command prompts on every surface, hacker effects or dashboard clutter. Use breathing space and coherent composition. Do not add mandatory intro animations, scroll hijacking or decorative loading delays.

## 3. Logo canon — LOCKED: Living ASCII v0.3

### 3.1 Source of truth

- Human-visible Unicode: `Δ ℐ ρ S` (U+0394, U+2110, U+03C1, U+0053; spaces for readable representation).
- Compact display: `ΔℐρS`.
- Machine-readable LaTeX: `\Delta \mathcal I \rho S`.
- HTML entities: `&#916; &#8464; &#961; &#83;`.
- ASCII semantic identifier: `AIPS`.
- Four glyphs side by side, close but not touching, no overlap, rotation or shape distortion. Delta is not Latin A; ℐ is calligraphic capital I; rho is lowercase Greek ρ, not p; S is capital Latin S, **not** ∅.
- A = Akashic / Δ / change / Sinh (Genesis); I = Indra / ℐ / information & interconnection / Thành (Formation); P = People / ρ / density or quantum density operator / Hoại (Transformation); S = System / S / entropy / Diệt (Dissolution). These mappings are brand philosophy, not a physical equation. ℐ is an authored symbol choice, not a universal notation for information.
- No Ngũ Tượng inside the mark. No metallic 3D, no interlocking glyphs, no stars or ornamental rings.

### 3.2 Variants

**Living Mark:** animated ASCII character field, luminous amber on midnight indigo. Use in hero as a focal mark; never make the hero dependent on animation to display brand or content.\
**Frozen Mark:** stable four-glyph mark for nav, small surfaces, footer, docs, print, favicon exploration. Derive from the same glyph shapes; do not force a dense ASCII field into a 16px icon. Final favicon sizing/crop is a proposal, subject to visual review.\
**Raw Mark:** text + LaTeX + identifier for AI-readable metadata, README and CLI. Keep text accessible independently of canvas; decorative canvas aria-hidden if an equivalent accessible label is adjacent.

### 3.3 Exact approved motion timeline

| Time in cycle | Phase | Behavior |
|---|---|---|
| 0–4s | Genesis | Δ first, then ℐ, ρ, S, stagger 0.85s. Inside each glyph, characters assemble in waves **right to left**. |
| 4–9s | Formation | Full mark visible, gentle character-field luminance changes. |
| 9–13s | Transformation | Subtle internal movement; full mark remains recognizable. |
| 13–13.35s | Dissolution | A single clean wipe **right to left**, from S to Δ. Not particle explosion, not slow fade. |
| immediately after 13.35s | Genesis | No blank hold. Δ begins to re-form immediately with the same right-to-left wave. |

**Important:** The order in which glyphs are born is left-to-right (Δ, ℐ, ρ, S); the direction of the wave inside each glyph is right-to-left. The dissolution wipe travels across the entire mark right-to-left. Do not confuse these two rules. Retain 350ms dissolution. Founder saw and explicitly approved v0.3, not a newly invented animation. Start the first view at Formation (prototype time offset +4s) to show the brand promptly. Do not add sound or high-frequency full-screen flashes.

### 3.4 Reference implementation (algorithm transcribed from approved v0.3 preview)

Use the following as a visual/behavioral reference. Productionize lifecycle, DPI, resize, offscreen pause, and rendering efficiency; do not rewrite the approved timing or wave law for aesthetic reasons. Original demo sampled text into a 110×46 mask and rendered at 660×280. The font fallback, glyph bounding boxes and labels should be visually checked against the approved four-glyph composition before release.

```js
const W = 110, H = 46, T = 13.35;
const letters = ['Δ', 'ℐ', 'ρ', 'S'];
const chars = '01.:+*#@';
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp(x); return x*x*(3-2*x); };
// Offscreen mask: 110x46, font bold 36px Georgia, serif,
// textBaseline middle, textAlign left, centered total measured advance.
// Paint each glyph separately; extract cells where alpha > .25.
// Each cell { x,y,a,k,u,seed }: a=alpha/255, k=glyph index,
// u=clamp((x-leftOfGlyph)/glyphWidth), seed=((x*127+y*311+x*y*13)%997)/997.
// minX/maxX = bounds of all occupied mask cells.
function state(elapsed, cell, minX, maxX, reduced = false) {
  const p = reduced ? 5 : (elapsed + 4) % T;
  const {x,y,a,k,u,seed} = cell;
  let opacity = 1, disturb = 0;
  if (p < 4) {
    const local = (p - k*.85)/1.35;
    const arrival = (1-u)*.72;
    opacity = smooth((local-arrival-seed*.13)/.25);
  } else if (p < 9) {
    opacity = 1;
  } else if (p < 13) {
    disturb = .16*smooth((p-9)/4);
  } else {
    const edge = maxX+4-(p-13)/.35*(maxX-minX+8);
    opacity = smooth((edge-x)/1.7);
  }
  const wave = .5+.5*Math.sin(x*.24+y*.08+p*6);
  return {
    p, opacity,
    char: chars[Math.floor((seed*8+Math.floor(p*2+x*.07))%8)],
    px: x*6+3+disturb*8*Math.sin(y*.4+p*3),
    py: y*6+8+disturb*9*Math.sin(x*.25+p*2),
    alpha: (.48+.52*wave)*a*opacity,
  };
}
// Render background: #171A2F; canvas logical 660x280;
// original font 9px monospace, centered, amber RGB 226,166,92.
// Background field per cell: w=.5+.5*sin(x*.21+y*.07+p*5);
// faint sage RGB 124,143,106, alpha .025+.065*w.
// Optional phase text in demo: 01 / GENESIS, 02 / FORMATION,
// 03 / TRANSFORMATION, 04 / DISSOLUTION. Phase labels are NOT mandatory UI.
```

Production notes: build and cache mask/glyph cells once per asset or necessary resize, render with a frame scheduler, optionally prerender faint field/cache glyph atlas, use DPR cap, avoid per-frame DOM writes or layout reads, cancel RAF and listeners on unmount. Use IntersectionObserver and page visibility to pause hidden/offscreen work. For reduced motion, render one stable Formation frame with no loop; provide a pause control for looping decorative motion (accessible, persistent during session). If canvas unsupported or font/mask unavailable, show Frozen Mark, not a blank rectangle. On small devices retain recognizable silhouette and correct proportions; use adaptive resolution rather than clipping.

## 4. Graphic system — LOCKED: The Five Living Archetypes

Ngũ Tượng are **scroll-driven interactive objects** in homepage content sectors. They must not appear inside the logo, nav/title bar, or hero image. Each object emerges, forms, gently lives, then exits as its sector scrolls by. Upward scrolling reverses the progress, not a one-shot animation triggered once per page load. No video backgrounds, heavy models, or third-party animation dependency unless justified. The objects are supplemental, never substitutes for content.

| Archetype | Historical inspiration / cautions | Proposed subtle motion |
|---|---|---|
| Chim Lạc | Stylized long-beaked bird in Vietnamese bronze-drum imagery; exact species not asserted | Wings stretch/fold a little, slight horizontal drift |
| Mặt trời 16 tia | 16-point central star/sun motif; use exactly 16 rays for this canon | Radial breathing, tiny ring oscillation |
| Vòng tròn nối tiếp tuyến | Repeating connected/tangent circles; modern interpretation of Đông Sơn geometric rhythm | Neighbor rings expand/contract with phase offset; maintain tangency in canonical pose |
| Chiến binh mũ lông chim | Feather-headdress figure; do not claim verified historical identity as Lạc tướng | Gentle stance shift, feather sway; no combat |
| Voi | Elephant motif chosen by founder; exact artifact attribution not yet verified | Slow body breathing, small trunk movement |

Use Vietnamese museum/archaeological references to derive simplified silhouettes. Reference candidates to verify: Ngọc Lũ, Hoàng Hạ, Cổ Loa, Hữu Chung, Cẩm Giang. Do not claim each is the source of every motif. If a reference cannot be verified, treat the asset as a contemporary inspired interpretation. Avoid copying a modern illustrator's copyrighted reconstruction; use original procedural drawings. Keep motif source/rights notes in repo.

### 4.1 Scroll choreography (PROPOSED implementation parameters)

Create a reusable `LivingArchetype` component with inputs `kind`, `progress`, `motionEnabled`, optional quality/resolution. Use one scroll observer/controller for the page (or the existing equivalent); progress must be a pure function of current viewport/sector geometry. Do not count wheel events or use cumulative animation state for entry/exit.

Example normalized progress:

```js
const p = clamp((viewportHeight - sectorRect.top) /
                (viewportHeight + sectorRect.height));
const enter = smooth((p-.06)/.27);
const exit  = 1-smooth((p-.72)/.22);
const visibility = enter*exit;
```

- Enter ~6–33%: ASCII cells gradually assemble, scale gently (e.g. .92 → 1), subtle translation. Formation ~33–72%: object recognizable; slight expansion/contraction or stretch; proposed amplitudes 2–5%, slow 4–9s breathing. Exit ~72–94%: fade/cohere less, recede or translate, no distracting sudden blank. These are starting values, not founder-approved exact timings.
- Use deterministic masks, vector paths sampled onto ASCII grid, or a shared canvas renderer. Geometry is authored per object; do not generate random visual noise until it looks vaguely like the motif. Keep foreground text independent of canvas and layout flow.
- On scroll up, visibility and shape return through corresponding stages; time-based breathing may continue gently while visible. Handle resize, fast scroll, keyboard scroll, touch, anchor navigation, and first load midway down page.
- Desktop: a balanced visual/content composition; alternate object placement only if consistent with reading order. Mobile: stack object and copy, reduce visual height/density, no sticky viewport trap or horizontal overflow. Objects cannot cover CTA or capture scroll/touch input. Keep decorative visuals non-focusable unless a real interaction is implemented.
- Reduced motion: one static canonical pose per sector; no scroll-linked transforms or breathing. With JS off, content/links still work; show simple static artwork or omit purely decorative art.

## 5. Homepage information architecture — PROPOSED, implement for review

Hero and footer are separate; the five content sectors below host the five archetypes respectively. The founder approved the graphic behavior and five-sector idea, **not** final sector-to-motif mapping, copy, nav structure or layout. Use these as editable implementation defaults, avoid changing locked identity to accommodate them.

### Header / hero (no Ngũ Tượng)

Compact header: Frozen Mark + readable `AIpass`; nav anchors `#about`, `#philosophy`, `#products`, `#research`, `#contact` (Vietnamese labels); clearly visible AIPassport link. Mobile accessible menu, no clipped text. Hero: Living Mark v0.3, exact slogan, concise description and one primary CTA to `/aipassport/` (route style to match stack) plus secondary anchor to pillars. No generic illustrations, no legal claims, no heavy autoplay hero intro. Suggested hero copy:

> Learn, and Love.\
> Kiến tạo trí tuệ. Mở rộng khả thể.\
> AIpass phát triển sản phẩm, giải pháp và nghiên cứu AI nhằm mở rộng năng lực của con người và doanh nghiệp.

Suggested buttons: `Khám phá AIPassport` / `Tìm hiểu AIpass`. Keep the English slogan even in Vietnamese locale.

### Five main sectors

| # / ID | Visitor question | Suggested heading + content | Proposed archetype |
|---|---|---|---|
| 01 / `about` | AIpass là ai? | **Một hướng đi cho trí tuệ nhân tạo.** Brand story, AI as a lever to expand human capability; introduce mission and name succinctly. | Chim Lạc |
| 02 / `philosophy` | Tồn tại vì điều gì? | **Mở rộng năng lực. Cân bằng hệ quả.** Responsible development, counterforces, learning, trust, coexistence. No grandiose metaphysical or risk claims. | Mặt trời 16 tia |
| 03 / `products` | Làm gì cho tôi? | **Từ ý tưởng đến giá trị thực tiễn.** Three pillars, prominent AIPassport product entry, concise tailored Solutions offering and Research link. Real CTA, not fake service pages. | Vòng tròn tương liên |
| 04 / `research` | Khác biệt ở đâu? | **Học hỏi là một năng lực cốt lõi.** Research mindset, evidence, human agency, long-term AI Lab ambition, distinction between research aspiration and current capabilities. | Chiến binh |
| 05 / `contact` | Hợp tác thế nào? | **Cùng kiến tạo những khả thể mới.** Invite business owners, partners and researchers to discuss real needs. Link to verified contact channel or existing functioning inquiry flow. | Voi |

Do not fabricate customer logos, metrics, testimonial quotes, awards, partner badges, team profiles or official affiliations. Do not invent working contact addresses; inspect current site/repo or obtain a verified contact from founder. If no contact channel exists, keep the section honest and use the existing real product entry; mark missing contact as a launch review item. Do not create a dummy form that silently accepts/loses messages. If a contact form is implemented, require valid delivery, server validation, privacy notice, rate limiting, accessible errors and a real confirmation only after success.

Footer: readable brand, actual product link, existing valid privacy/terms/contact links if available, copyright attribution appropriate to verified owner. Do not add fictional corporate registration, address or tax details. Maintain accessible semantic HTML landmarks and correct heading order.

### Copy/localization

Vietnamese-first with polished English equivalents. Provide an EN switch only when both complete locale versions are actually implemented; no dead switch or mixed incomplete navigation. Recommended if feasible: VI default root, EN at `/en/` (or existing i18n scheme) with correct `lang`, self-canonical and reciprocal hreflang; retain English slogan in both. Store copy in locale dictionaries or typed content files, not embedded in animation code. Keep initial copy concise, professional, editable; founder doctrine is a longer-form source for future About page, not an obligation to paste the entire doctrine into hero.

## 6. Routing and product migration — critical path

**Desired outcome:** `/` corporate homepage; `/aipassport/` (or canonical no-trailing-slash equivalent) existing product. Do not globally redirect `/` to the product after migration. Preserve deep links, data, API behavior, auth and existing customers.

1. Inspect current framework router, file layout, SPA fallbacks/server rewrites, CDN, service worker/PWA scope, sitemap, asset bases, absolute/relative links, environment variables, auth redirects, OAuth callbacks, API endpoints, cookies/local storage, analytics, forms and any product billing/integration flows that actually exist. Record current routes/status codes, representative user journeys and baseline screenshots. Do not assume any listed subsystem exists.
2. Prefer mounting the existing product under a route/layout in the same app/build if compatible; avoid cloning the product into a second codebase. If framework or isolated app makes this unsafe, use existing reverse-proxy/static multi-entry setup and document trade-offs. Product behavior must remain intact; corporate shell styles must not leak into product internals.
3. Preserve legacy **product-specific** URLs via explicit mapping to new equivalents where feasible (temporary redirects during preview; permanent only after verified stable). Preserve query strings and document fragment/client-side routing behavior. Do not blanket redirect APIs, callbacks, static assets, `/.well-known/`, robots, sitemap or health endpoints. Root now deliberately serves corporate content; old root bookmarks will need a clear product CTA. Test direct navigation/reload of new nested routes and invalid-path 404s. Do not create redirect loops.
4. Verify asset base paths, auth/session cookie path and same-origin storage continuity, callback allowlists, API request origins and service worker caches. Change external callback/config only with authorization; retain compatibility paths if needed. Do not touch production data or database schema merely for moving routes.
5. Maintain old service functionality throughout cutover. If a root-scoped service worker previously cached the product at `/`, plan cache invalidation/versioning; ensure it cannot intercept the new corporate root incorrectly. Test fresh browser and returning user with cached site.

## 7. Implementation architecture and discoverability

Use repo-native conventions; proposed component boundaries (names illustrative, not forced):

```text
CorporateLayout
  Header / LocaleControl (only if complete)
  Hero / LivingMark / FrozenMark
  Section[5] / LivingArchetype / ScrollProgressController
  PillarCards / ProductEntry / ContactEntry
  Footer
shared: design tokens, typography assets, reduced-motion policy,
        static motif masks, locale content, SEO metadata
product: existing AIPassport application (preserved)
```

Corporate pages should return meaningful server-rendered or prerendered HTML if existing stack supports it. Never render important copy inside a canvas only. Make name, description, three pillars, links, contact (when verified), and slogan readable without JavaScript. Provide real `<a href>` links, meaningful titles/descriptions, canonical URLs and appropriate Open Graph metadata; add accurate sitemap entries and keep robots policy intentional. Structured data can use `Organization`/`WebSite`/`WebPage` with only verified public fields; do not include unverified legalName, registration, ratings or addresses. Preserve existing product metadata and URLs appropriately. Verify no accidental production `noindex` and no sensitive preview/private content indexed. AI-readable metadata and optional plain-text brand manifest may include exact AIPS Unicode/LaTeX and semantic mapping. Do not promise that this guarantees search or AI platform inclusion; no mandatory `llms.txt` or unverified crawler compliance claim.

Security: no secrets in client code or commits, no new analytics/tracking without approval, no broad CSP weakening for fonts or animations. Use local assets and current hosting policies. Preserve security headers, privacy/consent behavior and contact handling. Avoid loading third-party scripts merely for decorative visuals.

## 8. Performance, accessibility and UAT

### 8.1 Implementation targets (PROPOSED budgets)

- Above-the-fold brand/content immediately visible; defer below-fold motif rendering. No full-screen startup delay. Budget incremental corporate JS (including motion) around ≤100 KB gzip where practical; report actual measured delta, not guessed totals. No large 3D/media dependencies. Cache fonts/assets with versioning, avoid duplicate weight/subset downloads and layout shifts.
- Target LCP ≤2.5s, CLS ≤0.1, INP ≤200ms on representative mobile; distinguish Lighthouse/lab proxies from field data. Measure on a specified device/throttle; don't claim field compliance without field data. Aim for smooth scroll/animation at 60fps on capable devices, degrade gracefully on modest mobile; pause offscreen/hidden canvas. Check console errors, memory growth, long tasks and excess RAF loops.
- WCAG 2.2 AA as a design/test target, not a certification claim: keyboard navigation and visible focus, skip link, semantic landmarks, text contrast, zoom/reflow, appropriate accessible names, reduced-motion support, pause for continuous decorative motion, no flash hazards, no inaccessible scroll effects. Manual test in addition to automated checks.

### 8.2 Acceptance checklist

- [ ] `/` serves AIpass corporate page; product link reaches working AIPassport under target path.
- [ ] Existing product's representative flows pass before/after comparison (auth, forms, data, APIs, billing where applicable); legacy deep links and direct refresh work. No state loss or broken cache behavior.
- [ ] Logo precisely `ΔℐρS`; exact slogan; no ∅, interlocked glyphs, metallic art or Ngũ Tượng in header/hero.
- [ ] Living Mark: starts visible, full 13.35s loop; verified wipe right→left in 350ms; Δ immediately begins right→left assembly, then ℐ, ρ, S; subtle Hoại, no blank pause or unintended flicker. Check frame sequence at 12.9, 13.0, 13.175, 13.34, 13.35+ and early next Genesis; inspect slow-motion recording or deterministic timeline test.
- [ ] Five distinct archetypes only in five content sectors; enter/formation/exit respond to progress and reverse when scrolling upward; no jumping on fast scroll, resize, anchor jump or deep link.
- [ ] IBM Plex Mono loaded, Vietnamese tested; no unintended glyph fallback in copy; weight, spacing and line length match mature B2B design. Logo glyph source independently validated.
- [ ] Test 320, 360, 390/412, 768, 1024, 1440px widths, 200% zoom; real Android Chrome and iOS Safari if available, desktop Chrome/Firefox/Safari where available. No horizontal page overflow, clipping, unreadable type or overlap; report untested devices explicitly.
- [ ] Keyboard-only, reduced-motion, pause, JS failure/fallback and slow network tests; no dead CTA, no fake contact submission.
- [ ] Public content honest, locale complete if switch exposed, metadata correct, structured data valid; no false company incorporation, metrics, certifications or affiliations.
- [ ] Build/lint/typecheck/tests pass using actual project scripts. Capture desktop/mobile screenshots, a full logo-cycle recording and down/up archetype scroll recording. Report measured performance, test failures and any deviations. Founder approval is for observed behavior, not merely successful compilation.

## 9. Release and rollback

Use current deployment pipeline and existing domain configuration. Do not switch DNS, move hosting or create unrelated cloud resources. Record baseline commit/build/deployment identifier and rollback procedure before shipping. Verify preview first. After authorized production release, test `https://aipass.io.vn/`, product entry, representative deep links and APIs, TLS, metadata, redirects and stale cache behavior from a clean and returning browser. If a critical regression occurs, revert via existing deployment mechanism or restore baseline build; avoid destructive DB changes. Provide exact deployed commit/URL and actual observed outcomes. If access, credentials or approval are missing, stop at the last safe completed step and state the blocker, not a fictional deployment success.

## 10. Required handoff back to founder

Deliver one concise implementation report with: repository and branch/commit; discovered stack and route map; files changed; implemented features vs checklist; preview URL and screenshots/recordings; measured performance and environment; product regression outcomes; actual deployment status; rollback method; unresolved content/legal items and any changes made without explicit direction. Include motif references/rights notes and IBM Plex license source. Keep all new canonical design tokens and motion parameters versioned in the repo so subsequent agents can implement consistently.

**Outstanding decisions:** final copy and locale scope, sector↔archetype mapping, motif silhouettes/historical reference selection, exact responsive composition, verified contact channel, legal identity/registration, favicon variant and exact text weight hierarchy. These are not blockers to a reversible preview; they are not permission to invent facts or bypass launch review.

**Definition of done:** a coherent, responsive, accessible AIpass homepage with approved identity and motion behavior, preserved working AIPassport product, and evidence of a safe deployment or an honestly reported pending release. Design canon is not a substitute for testing.
