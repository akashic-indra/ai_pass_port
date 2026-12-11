# AIpass corporate assets and sources

Implementation brief: [AIPASS_HOMEPAGE_T3CODE_HANDOFF.md](AIPASS_HOMEPAGE_T3CODE_HANDOFF.md).
All illustrations in this change are original procedural interpretations. They are not tracings of museum photographs or modern reconstructions. No stock images, generated artwork, third-party runtime scripts or remote font requests are used.

## IBM Plex Mono

Official IBM package: [`@ibm/plex-mono` 2.5.0](https://www.npmjs.com/package/@ibm/plex-mono), downloaded from `https://registry.npmjs.org/@ibm/plex-mono/-/plex-mono-2.5.0.tgz`.
Complete WOFF2 files, not Latin-only subsets: ExtraLight (200), Light (300), Regular (400), Medium (500). License: `assets/fonts/OFL-IBM-Plex.txt` copied from the package. Files are unmodified.

FontTools cmap inspection confirmed every character in the brief's Vietnamese sample, both NFC and NFD, in all four weights. Browser checks confirm local font requests and rendered text. This establishes glyph coverage; human review of accent positioning on real devices is still required.

## Deterministic four-glyph mark

`assets/brand/mark-paths.json` contains separate glyph outlines, advances and positions. `frozen-mark.svg` and the living 110×46 mask derive from those same paths. `src/corporate/motion.js` retains the supplied v0.3 wave law, phase boundaries, +4s initial offset and 350ms wipe. The font is not consulted on visitor devices to choose these symbolic shapes.

Source: [STIX Two Math 2.0.2](https://github.com/stipub/stixfonts/blob/master/archive/STIXv2.0.2/OTF/STIX2Math.otf), all four required codepoints present. Distribution license: `assets/fonts/STIX-2.0.2-license.pdf` from [the matching release](https://github.com/stipub/stixfonts/blob/master/archive/STIXv2.0.2/docs/STIX_2.0.2_license.pdf); current project OFL also retained as `OFL-STIX.txt`. FontTools SVGPathPen extracted outlines at 36px, with a 3px gap and baseline 33 in a 110×46 viewBox. No STIX webfont loads at runtime.

**Visual review item:** the handoff contains no approved screenshot/video/source glyph asset. Local Georgia Bold lacks U+2110; CoreText selects Apple Symbols for that character. Therefore it cannot be reproduced as a portable, licensed four-glyph asset by just naming Georgia. The STIX outlines provide a deterministic review candidate, not evidence of exact silhouette equivalence to the founder's preview. Compare all four shapes with that preview before release. Unicode and motion are fixed; substituting founder-provided approved paths does not require changing the renderer.

The single-Delta SVG favicon is a proposed small-size variant. `social-card.png` is a local, original 1200×630 composition of the licensed mark, IBM Plex text and brand palette. Its creation used Pillow/CairoSVG offline, not a visitor runtime dependency.

`/corporate.webmanifest` is linked from all three corporate pages, with its own ID `/?app=aipass`. The legacy `/site.webmanifest` and product manifest remain available with their existing product identity. Corporate and product workers have independent cache namespaces; the root corporate worker handles only its explicit public shell allowlist.

The 192px/512px corporate icons, 512px maskable icon and 180px Apple touch icon are derived from the same licensed Frozen Mark by `scripts/generate-corporate-icons.mjs`. The maskable variant keeps the glyphs inside the safe area. No new logo geometry or external image is introduced.

IBM Plex Mono remains the Latin/Vietnamese family. It does not contain CJK glyphs; Simplified Chinese text uses the device’s installed CJK fallback (PingFang SC, Microsoft YaHei or Noto Sans CJK SC). No runtime font CDN is used. Native Chinese glyphs are readable offline; their exact appearance depends on the operating system.

## Five archetypes

Source geometry: `src/corporate/motifs.js`. `npm run build` exports static SVGs; the browser samples each SVG once onto a 160×100 grid (96×60 on phones). The static artwork and ASCII mask thus share one source. Each field occupies its sector’s full width with low-contrast sage wave ribbons, amber motif cells and readable foreground panels. In paused/reduced motion, poses remain canonical; in live mode deformation is small and the canonical tangent-ring spacing is retained at rest.

Verified museum references accessed 2026-12-11:

- [Bảo vật quốc gia: Trống Ngọc Lũ — Bảo tàng Lịch sử Quốc gia](https://baotanglichsu.vn/vi/Articles/1001/73637/bao-vat-quoc-gia-trong-ngoc-lu.html). Describes geometric bands, tangent circles, birds, human figures and warriors. Its central sun has **14 rays**; it is not the historical source claimed for our 16-ray design.
- [Khám phá Trống đồng Hoàng Hạ — Bảo tàng Lịch sử Quốc gia](https://baotanglichsu.vn/vi/Articles/1001/28539/kham-pha-trong-djong-hoang-ha.html). Describes a **16-point central star**, long-beaked birds, human figures and feather headdresses. These support the visual vocabulary; our drawings do not reproduce the artifact's complete composition.

| Asset                    | Interpretation and rights boundary                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Chim Lạc                 | Original long-beaked bird, wing/feather rhythm inspired by the museum descriptions. No asserted exact species.                  |
| Sun                      | Exactly 16 long rays alternating with 16 inner vertices, original radial geometry inspired by Hoàng Hạ.                         |
| Tangent circles          | Original repeated circles, centers 68 units apart and radii 34; inspired by geometric rhythm described for Ngọc Lũ.             |
| Feather-headdress figure | Original simplified standing figure, no fighting animation. No claim that it depicts a verified Lạc tướng.                      |
| Elephant                 | Original founder-selected elephant; no artifact attribution has been verified. Presented as a contemporary interpretation only. |

No museum photographs, article text or illustrator reconstructions are redistributed. Copy, sector-to-motif mapping and silhouettes remain founder review items.
