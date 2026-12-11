import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { languages, locales, contactChannels, companyIdentity } from "../src/corporate/content.js";
import { legalContent } from "./legal-content.mjs";
import { MOTIFS, motifSvg } from "../src/corporate/motifs.js";

const root = new URL("../", import.meta.url);
const origin = new URL(companyIdentity.website).origin;
const escape = (s) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const arrow = '<span aria-hidden="true">↗</span>';
const mark = (className = "") => `<img class="${className}" src="/assets/brand/frozen-mark.svg" width="110" height="46" alt="" aria-hidden="true" />`;
const flag = (country) => {
  const art = country === "vn" ? '<path fill="#da251d" d="M0 0h30v20H0z"/><path fill="#ffdf00" d="m15 3 1.8 5.3h5.6l-4.5 3.3 1.7 5.4-4.6-3.3-4.6 3.3 1.7-5.4-4.5-3.3h5.6Z"/>' : country === "cn" ? '<path fill="#de2910" d="M0 0h30v20H0z"/><path fill="#ffde00" d="m6 3 1.2 3.4h3.5L7.9 8.5 9 12 6 9.9 3 12l1.1-3.5-2.8-2.1h3.5Z"/><g fill="#ffde00"><path d="m0-1.2 .28.82h.87l-.7.51.27.83L0 .45l-.72.51.27-.83-.7-.51h.87Z" transform="translate(12 3) rotate(-28)"/><path d="m0-1.2 .28.82h.87l-.7.51.27.83L0 .45l-.72.51.27-.83-.7-.51h.87Z" transform="translate(15 6) rotate(-5)"/><path d="m0-1.2 .28.82h.87l-.7.51.27.83L0 .45l-.72.51.27-.83-.7-.51h.87Z" transform="translate(15 10) rotate(20)"/><path d="m0-1.2 .28.82h.87l-.7.51.27.83L0 .45l-.72.51.27-.83-.7-.51h.87Z" transform="translate(12 13) rotate(45)"/></g>' : '<path fill="#012169" d="M0 0h30v20H0z"/><path stroke="#fff" stroke-width="5" d="m0 0 30 20M30 0 0 20"/><path stroke="#c8102e" stroke-width="2" d="m0 0 30 20M30 0 0 20"/><path stroke="#fff" stroke-width="7" d="M15 0v20M0 10h30"/><path stroke="#c8102e" stroke-width="4" d="M15 0v20M0 10h30"/>';
  return `<svg class="flag" viewBox="0 0 30 20" width="24" height="16" aria-hidden="true">${art}</svg>`;
};
const alternateLinks = () => languages.map((l) => `<link rel="alternate" hreflang="${l.tag}" href="${origin}${l.path}" />`).join("\n  ") + `\n  <link rel="alternate" hreflang="x-default" href="${origin}/" />`;
const languageLinks = (language, c, className = "") => `<nav class="${className}" aria-label="${c.ui.language}">${languages.map((l) => `<a href="${l.path}" data-language="${l.code}" lang="${l.tag}" hreflang="${l.tag}"${l.code === language.code ? ' aria-current="true"' : ""}>${flag(l.flag)}<span>${l.label}</span>${l.code === language.code ? '<span aria-hidden="true">✓</span>' : ""}</a>`).join("")}</nav>`;
const navLinks = (c) => c.navigation.map(([id, label]) => `<a href="#${id}">${label}</a>`).join("");
const artwork = (s, i, c) => `<figure class="archetype" data-archetype="${s.kind}" aria-label="${c.ui.motifs[i]} — ${c.ui.art}"><div class="archetype-stage" aria-hidden="true"><img src="/assets/brand/${s.kind}.svg" width="1440" height="900" alt="" loading="lazy" /><canvas width="1440" height="900" hidden></canvas></div><figcaption>${MOTIFS[s.kind].number} / ${c.ui.motifs[i]}</figcaption></figure>`;
const brandStory = (c) => `<div class="brand-story" aria-labelledby="brand-story-title"><div class="brand-intro floating-panel"><h3 id="brand-story-title">${c.ui.brandStory}</h3><p>${c.brand.intro}</p></div><div class="brand-grid">${c.brand.cards.map((b, i) => `<article class="brand-card floating-panel"><div class="card-meta"><span>${String(i + 1).padStart(2, "0")}</span><span class="brand-glyph" aria-hidden="true">${b.glyph}</span></div><h4>${b.name}</h4><p class="card-subtitle">${b.heading}</p><p>${b.text}</p><p class="brand-phase">${b.phase}</p></article>`).join("")}</div><p class="brand-footnote floating-panel">${c.brand.note}</p></div>`;
const companyProfile = (c) => {
  const fields = [
    ["vietnameseName", "vi"],
    ["internationalName", "en"],
    ["abbreviatedName", "en"],
    ["brandName", "en"],
    ["website", "en"],
  ];
  return `<section class="company-profile floating-panel" id="company-information" aria-labelledby="company-information-title"><div class="company-profile-heading"><p class="section-index">${c.company.kicker}</p><h2 id="company-information-title">${c.company.title}</h2><p>${c.company.summary}</p></div><dl class="company-details">${fields.map(([key, lang]) => `<div class="company-detail company-detail-${key}"><dt>${c.company[key]}</dt><dd lang="${lang}">${key === "website" ? `<a href="${companyIdentity.website}">${new URL(companyIdentity.website).hostname} ${arrow}</a>` : escape(companyIdentity[key])}</dd></div>`).join("")}</dl></section>`;
};
const aboutNavigation = (c) => `<nav class="about-links" aria-label="${c.company.aboutNavigation}"><a href="#brand-story-title">${c.ui.brandStory} <span aria-hidden="true">↓</span></a><a href="#philosophy">${c.company.philosophyLink} <span aria-hidden="true">↗</span></a></nav>`;
const pillars = (c) => `<div class="pillar-grid" aria-label="${c.ui.pillars}">${c.pillars.map((p, i) => `<a class="pillar floating-panel" href="#${["products", "solutions", "research"][i]}"><span class="card-meta">${p.number}</span><h3>${p.name}</h3><p>${p.text}</p><span aria-hidden="true">↗</span></a>`).join("")}</div>`;
const catalog = (c) => `<div class="product-catalog" aria-labelledby="catalog-title"><h3 id="catalog-title" class="subsection-title">${c.ui.portfolio}</h3><article class="product-entry floating-panel"><div class="product-identity"><span class="card-meta">${c.ui.productCategory}</span><h4>${c.product.name}</h4><span class="product-status">${c.ui.productStatus}</span></div><div class="product-description"><p class="product-title">${c.product.title}</p><p>${c.product.text}</p></div><a class="text-link" href="/aipassport/">${c.ui.openProduct} ${arrow}</a></article></div><div class="solution-entry floating-panel" id="solutions" aria-labelledby="solutions-title"><span class="section-index">02 / ${c.pillars[1].name}</span><h3 id="solutions-title">${c.ui.solutionTitle}</h3><p>${c.ui.solutionText}</p><a class="text-link" href="#contact">${c.ui.solutionLink} ${arrow}</a></div>`;
const contact = (c) => `<div class="contact-channels floating-panel">${contactChannels.length ? contactChannels.map(({ href, label }) => `<a class="text-link" href="${escape(href)}">${escape(label)}</a>`).join("") : `<p>${c.ui.contactPending}</p>`}</div>`;
const pilotPreview = (c) => `<section id="aipassport-demo" class="pilot-preview wrap" aria-labelledby="pilot-preview-title"><div class="pilot-preview-panel floating-panel"><div><h2 id="pilot-preview-title">${c.product.name}</h2><p class="pilot-preview-intro">${c.ui.demoIntro}</p><p>${c.ui.demoBenefit}</p></div><a class="button primary" href="/aipassport/">${c.ui.demoLabel}</a></div></section>`;

const legalPath = (language) => `${language.path}legal/`;
const legalLinks = (language) => {
  const copy = legalContent[language.code];
  const destinations = ["", "#privacy", "#terms"];
  return `<nav class="footer-legal" aria-label="${escape(copy.title)}">${copy.footerLinks.map((label, index) => `<a href="${legalPath(language)}${destinations[index]}">${escape(label)}</a>`).join("")}</nav>`;
};

function legalPage(language) {
  const copy = legalContent[language.code];
  const c = locales[language.code];
  const sections = [...copy.current, ...copy.future];
  const languageNav = languages.map((item) =>
    `<a href="${legalPath(item)}" lang="${item.tag}" hreflang="${item.tag}"${item.code === language.code ? ' aria-current="page"' : ""}>${escape(item.label)}</a>`,
  ).join("");
  return `<!doctype html>
<!-- Generated by scripts/render-corporate.mjs. Edit scripts/legal-content.mjs. -->
<html lang="${language.tag}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#171A2F" />
  <meta name="robots" content="noindex, follow" />
  <title>${escape(copy.title)} · AIPS</title>
  <link rel="canonical" href="${origin}${legalPath(language)}" />
  ${languages.map((item) => `<link rel="alternate" hreflang="${item.tag}" href="${origin}${legalPath(item)}" />`).join("\n  ")}
  <link rel="icon" href="/assets/brand/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="/src/corporate/styles.css" />
</head>
<body class="legal-page">
  <a class="skip-link" href="#main">${c.ui.skip}</a>
  <header class="legal-header wrap">
    <a class="brand" href="${language.path}" aria-label="${c.ui.home}">${mark()}<span>AIPS</span></a>
    <nav class="legal-languages" aria-label="${c.ui.language}">${languageNav}</nav>
  </header>
  <main id="main" class="legal-main wrap">
    <h1>${escape(copy.title)}</h1>
    <p class="legal-intro">${escape(copy.intro)}</p>
    <nav class="legal-index" aria-label="${escape(copy.title)}">
      ${sections.map(([id, title]) => `<a href="#${id}">${escape(title)}</a>`).join("\n      ")}
    </nav>
    ${copy.current.map(([id, title, paragraphs]) => `<section class="legal-section floating-panel" id="${id}">
      <h2>${escape(title)}</h2>
      ${paragraphs.map((paragraph) => `<p>${escape(paragraph)}</p>`).join("\n      ")}
    </section>`).join("\n    ")}
    ${copy.future.map(([id, title, items]) => `<section class="legal-section floating-panel" id="${id}">
      <h2>${escape(title)}</h2>
      <p class="legal-pending">${escape(copy.pending)}</p>
      <ul>${items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>
    </section>`).join("\n    ")}
  </main>
  <footer class="legal-footer wrap"><a href="${language.path}">${c.ui.home}</a><a href="/aipassport/">AIPassport</a></footer>
</body>
</html>
`;
}

function page(language) {
  const c = locales[language.code];
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "Organization", "@id": `${origin}/#organization`, name: companyIdentity.brandName, alternateName: ["Akashic Indra", "AIPS"], url: companyIdentity.website, slogan: c.hero.slogan, description: c.description, logo: `${origin}/assets/brand/frozen-mark.svg` },
    { "@type": "WebSite", "@id": `${origin}/#website`, url: `${origin}/`, name: companyIdentity.brandName, inLanguage: languages.map((l) => l.tag), publisher: { "@id": `${origin}/#organization` } },
    { "@type": "WebPage", url: origin + language.path, name: c.title, description: c.description, inLanguage: language.tag, isPartOf: { "@id": `${origin}/#website` } },
  ] };
  return `<!doctype html>
<!-- Generated by scripts/render-corporate.mjs. Edit src/corporate/content.js. -->
<html lang="${language.tag}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#171A2F" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="${companyIdentity.brandName}" />
  <title>${c.title}</title>
  <meta name="description" content="${escape(c.description)}" />
  <link rel="canonical" href="${origin}${language.path}" />
  ${alternateLinks()}
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="${language.og}" />
  ${languages.filter((l) => l.code !== language.code).map((l) => `<meta property="og:locale:alternate" content="${l.og}" />`).join("\n  ")}
  <meta property="og:site_name" content="${companyIdentity.brandName}" />
  <meta property="og:title" content="${c.title}" />
  <meta property="og:description" content="${escape(c.description)}" />
  <meta property="og:url" content="${origin}${language.path}" />
  <meta property="og:image" content="${origin}/assets/brand/social-card.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${c.title}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/assets/brand/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png" />
  <link rel="manifest" href="/corporate.webmanifest" />
  <link rel="preload" href="/assets/fonts/IBMPlexMono-Regular.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/assets/fonts/IBMPlexMono-Light.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/src/corporate/styles.css" />
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body>
  <a class="skip-link" href="#main">${c.ui.skip}</a>
  <header class="site-header"><div class="header-inner wrap">
    <a class="brand" href="${language.path}" aria-label="${c.ui.home}">${mark()}<span>${companyIdentity.brandName}</span></a>
    <nav id="navigation" class="desktop-navigation" aria-label="${c.ui.navigation}">${navLinks(c)}</nav>
    <div class="header-controls"><details class="language-menu"><summary class="language-toggle" aria-label="${c.ui.language}">${flag(language.flag)}<span>${language.short}</span><span class="chevron" aria-hidden="true">⌄</span></summary>${languageLinks(language, c, "language-options")}</details>
    <details class="mobile-menu"><summary class="menu-toggle">${c.ui.menu}<span aria-hidden="true">☰</span></summary><nav id="mobile-navigation" aria-label="${c.ui.navigation}">${navLinks(c)}</nav></details></div>
  </div></header>
  <main id="main">
    <section class="hero wrap" aria-labelledby="hero-title">
      <div class="hero-copy"><p class="eyebrow"><span class="status-dot" aria-hidden="true"></span>${c.hero.eyebrow}</p><p class="slogan" lang="en">${c.hero.slogan}</p><h1 id="hero-title">${c.hero.heading[0]}<br/><span>${c.hero.heading[1]}</span></h1><p class="hero-description">${c.description}</p><div class="hero-actions"><a class="button primary" href="#aipassport-demo">${c.ui.demoLabel} ${arrow}</a><a class="text-link" href="#about">${c.hero.primary} <span aria-hidden="true">↓</span></a></div></div>
      <div class="hero-visual"><div class="living-mark" role="img" aria-label="${c.ui.mark}">${mark("mark-fallback")}<canvas width="660" height="280" hidden aria-hidden="true"></canvas></div><div class="mark-caption"><span aria-hidden="true">A · I · P · S</span><a href="#brand-story-title" lang="en">Akashic / Indra / People / System <span aria-hidden="true">↗</span></a></div></div>
      <div class="hero-bottom"><span>${c.hero.note}</span><a href="#about">${c.ui.explore} <span aria-hidden="true">↓</span></a><button class="motion-toggle" type="button" aria-pressed="false" hidden>${c.ui.pause}</button></div>
    </section>
    ${pilotPreview(c)}
    <div class="sections">${c.sections.map((s, i) => `<section class="sector sector-${s.id} ${i % 2 ? "reverse" : ""}" id="${s.id}" aria-labelledby="${s.id}-title">
      ${artwork(s, i, c)}
      <div class="sector-content wrap"><div class="sector-heading"><span class="section-index">0${i + 1} / ${s.kicker}</span><span class="section-rule" aria-hidden="true"></span></div>
      <div class="sector-main"><div class="sector-copy floating-panel"><h2 id="${s.id}-title">${s.title}</h2>${s.paragraphs.map((p) => `<p>${p}</p>`).join("")}<p class="section-note">${s.note}</p>${s.link ? `<a class="text-link" href="${s.link[0]}">${s.link[1]} ${arrow}</a>` : ""}</div></div>
      ${s.id === "about" ? aboutNavigation(c) + brandStory(c) : s.id === "philosophy" ? `<div class="values-grid">${c.values.map(([title, text]) => `<article class="floating-panel"><h3>${title}</h3><p>${text}</p></article>`).join("")}</div>` + pillars(c) : s.id === "products" ? catalog(c) : s.id === "contact" ? contact(c) : ""}
      </div></section>`).join("\n")}</div>
  </main>
  <footer class="site-footer wrap"><div class="footer-main"><div><a class="brand" href="${language.path}" aria-label="${c.ui.home}">${mark()}<span>${companyIdentity.brandName}</span></a><p lang="en">Learn, and Love.</p></div><nav aria-label="${c.ui.navigation}">${navLinks(c)}</nav><div class="footer-app"><button class="text-link install-button" type="button" hidden>${c.ui.install} <span aria-hidden="true">↓</span></button>${languageLinks(language, c, "footer-languages")}</div></div>${companyProfile(c)}${legalLinks(language)}<div class="footer-bottom"><span>© ${new Date().getUTCFullYear()} ${companyIdentity.brandName}</span><span>${c.footer}</span><a href="#main">${c.ui.top} ↑</a></div></footer>
  <div class="app-status" role="status" aria-live="polite" hidden><span></span><button type="button" class="update-button" hidden>${c.ui.updateAction}</button></div>
  <dialog class="install-dialog" aria-labelledby="install-title"><button class="dialog-close" type="button" aria-label="${c.ui.close}">×</button><h2 id="install-title">${c.ui.installTitle}</h2><p>${c.ui.installText}</p><p class="install-instructions"></p></dialog>
  <script type="module" src="/src/corporate/app.js"></script>
  <script type="module" src="/src/corporate/pwa.js"></script>
</body>
</html>
`;
}

export async function renderCorporate() {
  await mkdir(new URL("assets/brand/", root), { recursive: true });
  for (const kind of Object.keys(MOTIFS)) await writeFile(new URL(`assets/brand/${kind}.svg`, root), motifSvg(kind).replaceAll("currentColor", "#C98A2E") + "\n");
  for (const language of languages) {
    await mkdir(new URL(`.${language.path}`, root), { recursive: true });
    await writeFile(new URL(`.${language.path}index.html`, root), page(language).replace(/[\t ]+$/gm, ""));
    await mkdir(new URL(`.${legalPath(language)}`, root), { recursive: true });
    await writeFile(new URL(`.${legalPath(language)}index.html`, root), legalPage(language));
  }
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${languages.map((l) => `  <url><loc>${origin}${l.path}</loc>${languages.map((a) => `<xhtml:link rel="alternate" hreflang="${a.tag}" href="${origin}${a.path}"/>`).join("")}</url>`).join("\n")}\n  <url><loc>${origin}/aipassport/</loc></url>\n</urlset>\n`;
  await writeFile(new URL("sitemap.xml", root), sitemap);
  // All three languages remain readable even without JavaScript on the error page.
  const errors = languages.map((l) => { const c = locales[l.code]; return `<section lang="${l.tag}"><h${l.code === "vi" ? "1" : "2"}>${c.ui.notFound}</h${l.code === "vi" ? "1" : "2"}><p>${c.ui.notFoundText}</p><a class="text-link" href="${l.path}">${flag(l.flag)} ${l.label} ${arrow}</a></section>`; }).join("");
  await writeFile(new URL("404.html", root), `<!doctype html><html lang="vi"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="robots" content="noindex"/><title>404 — AIpass</title><link rel="icon" href="/assets/brand/favicon.svg"/><link rel="stylesheet" href="/src/corporate/styles.css"/></head><body><main class="error-page wrap"><p class="eyebrow">AIpass / 404</p>${errors}</main></body></html>\n`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await renderCorporate();
