import {
  CHARACTERS,
  MARK,
  clamp,
  markState,
  sectorState,
  smooth,
} from "./motion.js";
import { locales, languages } from "./content.js";
const language = languages.find((l) => l.tag === document.documentElement.lang) || languages[0];
const copy = locales[language.code];

// The page shares one scheduler. Scroll changes geometry; time only adds gentle life.
const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
const compactArtwork = matchMedia("(max-width: 600px)");
const pauseButton = document.querySelector(".motion-toggle");
let paused = false;
try {
  paused = sessionStorage.getItem("aipass:motion:paused") === "true";
} catch {
  /* storage is optional */
}
let reduced = reducedQuery.matches;
let frame = 0,
  lastTime = 0,
  elapsed = 0,
  previousDraw = 0,
  geometryDirty = true;
let suspended = false,
  destroyed = false;
let drawCost = 0;
const visuals = [];
const active = new Set();
const disposers = [];
const listen = (target, name, fn, options) => {
  target.addEventListener(name, fn, options);
  disposers.push(() => target.removeEventListener(name, fn, options));
};
const moving = () => !paused && !reduced;

function makeAtlas(color) {
  const atlas = document.createElement("canvas");
  atlas.width = CHARACTERS.length * 14;
  atlas.height = 16;
  const ctx = atlas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.font = '9px "IBM Plex Mono", monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  [...CHARACTERS].forEach((char, index) =>
    ctx.fillText(char, index * 14 + 7, 8),
  );
  return atlas;
}
let emberAtlas, sageAtlas;
function drawCharacter(ctx, atlas, index, x, y, alpha, width = 14, height = 16) {
  ctx.globalAlpha = clamp(alpha);
  ctx.drawImage(atlas, index * 14, 0, 14, 16, x - width / 2, y - height / 2, width, height);
}

function sizeVisual(visual) {
  const bounds = visual.host.getBoundingClientRect();
  const width = bounds.width;
  // The wide field can be tall on a phone; preserve the motif proportions while
  // allowing the surrounding wave field to fill the whole available surface.
  visual.aspectCorrection = visual.sector && bounds.height
    ? (visual.height / visual.width) * width / bounds.height : 1;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(2, Math.max(0.5, (width / visual.width) * dpr));
  visual.canvas.width = Math.round(visual.width * scale);
  visual.canvas.height = Math.round(visual.height * scale);
  visual.ctx.setTransform(scale, 0, 0, scale, 0, 0);
  if (!moving()) visual.draw(0);
}

async function createMark(host) {
  const response = await fetch("/assets/brand/mark-paths.json");
  if (!response.ok) throw new Error("Mark mask unavailable");
  const glyphs = await response.json();
  const mask = document.createElement("canvas");
  mask.width = MARK.width;
  mask.height = MARK.height;
  const ctx = mask.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas unavailable");
  const cells = [];
  glyphs.forEach((glyph, k) => {
    ctx.clearRect(0, 0, mask.width, mask.height);
    ctx.fill(new Path2D(glyph.path));
    const data = ctx.getImageData(0, 0, mask.width, mask.height).data;
    for (let y = 0; y < mask.height; y++)
      for (let x = 0; x < mask.width; x++) {
        const a = data[(y * mask.width + x) * 4 + 3] / 255;
        if (a > 0.25)
          cells.push({
            x,
            y,
            a,
            k,
            u: clamp((x - glyph.left) / glyph.width),
            seed: ((x * 127 + y * 311 + x * y * 13) % 997) / 997,
          });
      }
  });
  if (!cells.length) throw new Error("Empty mark mask");
  const canvas = host.querySelector("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  const background = document.createElement("canvas");
  background.width = 660;
  background.height = 280;
  const bctx = background.getContext("2d");
  // Cache the quiet material field; the mark retains the exact v0.3 wave law.
  for (let y = 0; y < 46; y += 2)
    for (let x = 0; x < 110; x += 2) {
      const w = 0.5 + 0.5 * Math.sin(x * 0.21 + y * 0.07 + 25);
      drawCharacter(
        bctx,
        sageAtlas,
        (x + y) % 8,
        x * 6 + 3,
        y * 6 + 8,
        0.025 + 0.065 * w,
      );
    }
  const visual = {
    host,
    canvas,
    ctx: context,
    width: 660,
    height: 280,
    loaded: true,
  };
  const minX = Math.min(...cells.map((cell) => cell.x)),
    maxX = Math.max(...cells.map((cell) => cell.x));
  visual.draw = (time) => {
    context.clearRect(0, 0, 660, 280);
    context.globalAlpha = 1;
    context.drawImage(background, 0, 0);
    for (const cell of cells) {
      const state = markState(time, cell, minX, maxX, !moving());
      if (state.alpha > 0.01)
        drawCharacter(
          context,
          emberAtlas,
          CHARACTERS.indexOf(state.char),
          state.px,
          state.py,
          state.alpha,
        );
    }
    context.globalAlpha = 1;
  };
  return visual;
}

async function createArchetype(figure) {
  const host = figure.querySelector(".archetype-stage");
  const image = host.querySelector("img");
  await image.decode();
  // One wide field contains both the waves and the authored motif silhouette.
  // Sample fewer cells on phones; canvas resolution is capped independently.
  const columns = compactArtwork.matches ? 96 : 160;
  const rows = Math.round(columns * 900 / 1440);
  const mask = document.createElement("canvas");
  mask.width = columns;
  mask.height = rows;
  const ctx = mask.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(image, 0, 0, columns, rows);
  const data = ctx.getImageData(0, 0, columns, rows).data;
  const cells = [];
  const field = [];
  const spacing = 1440 / columns;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < columns; x++) {
      const a = data[(y * columns + x) * 4 + 3] / 255;
      const cell = { x: (x + .5) * spacing, y: (y + .5) * spacing, a,
        seed: ((x * 127 + y * 311 + x * y * 13) % 997) / 997 };
      if (a > .18) cells.push(cell);
      else if ((x + y) % 3 === 0) field.push(cell);
    }
  const canvas = host.querySelector("canvas");
  const context = canvas.getContext("2d");
  if (!context || !cells.length) throw new Error("Motif mask unavailable");
  const kind = figure.dataset.archetype;
  const visual = { host, canvas, ctx: context, width: 1440, height: 900,
    sector: figure.closest(".sector"), progress: .5, loaded: true };
  visual.draw = (time) => {
    const live = moving();
    const compact = compactArtwork.matches;
    // Draw legible glyphs in the narrow field without stretching them vertically.
    const glyphWidth = compact ? 26 : 14;
    const glyphHeight = compact ? 30 * visual.aspectCorrection : 16;
    const p = reduced ? .5 : visual.progress;
    const entry = smooth((p - .025) / .2);
    const exit = 1 - smooth((p - .8) / .19);
    const visibility = entry * exit;
    context.clearRect(0, 0, 1440, 900);
    if (visibility < .001) return;
    const phase = live ? time * .65 : 2;
    // Subtle full-width ribbons flow through the same field as the silhouette.
    for (const cell of field) {
      const wave = .5 + .5 * Math.sin(cell.x * .012 + cell.y * .026 - phase);
      const ribbon = Math.pow(wave, 7);
      drawCharacter(context, sageAtlas, Math.floor(cell.seed * 8), cell.x,
        cell.y + (live ? Math.sin(cell.x * .007 + phase) * 8 : 0),
        ((compact ? .10 : .035) + .15 * ribbon) * visibility, glyphWidth, glyphHeight);
    }
    for (const cell of cells) {
      const assembly = smooth((entry - cell.seed * .3) / .7) * exit;
      if (assembly < .01) continue;
      let x = cell.x - 720, y = (cell.y - 450) * visual.aspectCorrection;
      const wave = Math.sin(cell.x * .008 + cell.y * .006 - phase);
      if (live) {
        y += wave * 9;
        if (kind === "bird") y += Math.sin(phase + cell.x * .003) * 7;
        if (kind === "sun") { x *= 1 + Math.sin(phase) * .012; y *= 1 + Math.sin(phase) * .012; }
        if (kind === "rings") y += Math.sin(phase + cell.x * .006) * 5;
        if (kind === "warrior") x += Math.sin(phase + cell.y * .004) * (cell.y < 320 ? 5 : 2);
        if (kind === "elephant" && cell.x > 1000) x += Math.sin(phase + cell.y * .004) * 8;
      }
      const char = Math.floor((cell.seed * 8 + (live ? Math.floor(time / 4) : 1)) % 8);
      drawCharacter(context, emberAtlas, char, 720 + x, 450 + y + (1 - entry) * 20,
        cell.a * assembly * ((compact ? .55 : .43) + .22 * wave), glyphWidth, glyphHeight);
    }
    context.globalAlpha = 1;
  };
  return visual;
}

const observer =
  "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const visual = visuals.find((v) => (v.sector || v.host) === entry.target);
            if (!visual) continue;
            if (entry.isIntersecting) active.add(visual);
            else active.delete(visual);
          }
          geometryDirty = true;
          wake();
        },
        { rootMargin: "100px" },
      )
    : null;
const resizeObserver =
  "ResizeObserver" in window
    ? new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          const visual = visuals.find((v) => v.host === entry.target);
          if (visual) sizeVisual(visual);
        });
        geometryDirty = true;
        wake();
      })
    : null;

function measure() {
  for (const visual of active)
    if (visual.sector) {
      const rect = visual.sector.getBoundingClientRect();
      visual.progress = sectorState(
        rect.top,
        rect.height,
        innerHeight,
      ).progress;
    }
  geometryDirty = false;
}
function tick(now) {
  frame = 0;
  if (document.hidden || suspended) {
    lastTime = 0;
    return;
  }
  const changedGeometry = geometryDirty;
  if (geometryDirty && !reduced) measure();
  if (lastTime && moving()) elapsed += Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;
  const targetFps = innerWidth < 600 || drawCost > 8 ? 30 : 60;
  const interval = 1000 / targetFps;
  if (now - previousDraw >= interval || !moving() || changedGeometry) {
    const start = performance.now();
    for (const visual of active) visual.draw(elapsed);
    drawCost = drawCost * 0.9 + (performance.now() - start) * 0.1;
    previousDraw = now;
  }
  if (moving() && active.size) frame = requestAnimationFrame(tick);
  else lastTime = 0;
}
function wake() {
  if (!frame && !suspended && !document.hidden)
    frame = requestAnimationFrame(tick);
}
function updatePolicy() {
  document.documentElement.dataset.motion = moving() ? "enabled" : "paused";
  pauseButton.hidden = reduced;
  pauseButton.setAttribute("aria-pressed", String(paused));
  pauseButton.textContent = paused ? copy.ui.resume : copy.ui.pause;
  geometryDirty = true;
  previousDraw = 0;
  lastTime = 0;
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  if (!moving()) visuals.forEach((visual) => visual.draw(0));
  wake();
}
listen(pauseButton, "click", () => {
  paused = !paused;
  try {
    sessionStorage.setItem("aipass:motion:paused", String(paused));
  } catch {
    /* optional */
  }
  updatePolicy();
});
listen(reducedQuery, "change", () => {
  reduced = reducedQuery.matches;
  updatePolicy();
});
listen(
  window,
  "scroll",
  () => {
    if (!reduced) {
      geometryDirty = true;
      wake();
    }
  },
  { passive: true },
);
listen(
  window,
  "resize",
  () => {
    if (!resizeObserver) visuals.forEach(sizeVisual);
    geometryDirty = true;
    wake();
  },
  { passive: true },
);
listen(document, "visibilitychange", () => {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  lastTime = 0;
  wake();
});
listen(window, "pagehide", (event) => {
  suspended = true;
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  if (!event.persisted) {
    destroyed = true;
    observer?.disconnect();
    lazyObserver?.disconnect();
    resizeObserver?.disconnect();
    disposers.forEach((dispose) => dispose());
  }
});
listen(window, "pageshow", () => {
  suspended = false;
  geometryDirty = true;
  lastTime = 0;
  wake();
});

async function attach(create) {
  try {
    const visual = await create();
    if (destroyed) return;
    visuals.push(visual);
    sizeVisual(visual);
    if (visual.sector && !reduced) {
      const rect = visual.sector.getBoundingClientRect();
      visual.progress = sectorState(
        rect.top,
        rect.height,
        innerHeight,
      ).progress;
    }
    visual.draw(elapsed);
    visual.canvas.hidden = false;
    visual.host.querySelector("img").hidden = true;
    if (observer) observer.observe(visual.sector || visual.host);
    else active.add(visual);
    resizeObserver?.observe(visual.host);
    geometryDirty = true;
    wake();
  } catch {
    /* Deterministic static SVG remains visible if any rendering step fails. */
  }
}
let lazyObserver;
async function initArtwork() {
  try {
    await document.fonts.load('400 9px "IBM Plex Mono"');
    if (!document.fonts.check('400 9px "IBM Plex Mono"') || destroyed) return;
    emberAtlas = makeAtlas("#E2A65C");
    sageAtlas = makeAtlas("#7C8F6A");
    await attach(() => createMark(document.querySelector(".living-mark")));
    if (destroyed) return;
    const figures = document.querySelectorAll("[data-archetype]");
    if ("IntersectionObserver" in window) {
      lazyObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              lazyObserver.unobserve(entry.target);
              attach(() => createArchetype(entry.target));
            }
        },
        { rootMargin: "350px" },
      );
      figures.forEach((figure) => lazyObserver.observe(figure));
    } else figures.forEach((figure) => attach(() => createArchetype(figure)));
    updatePolicy();
  } catch {
    /* Text, navigation, SVG artwork, and product entry work without canvas. */
  }
}

// Native details keeps the mobile menu usable without JS and avoids startup shifts.
const header = document.querySelector(".site-header"),
  menu = document.querySelector(".menu-toggle");
const menuDetails = header.querySelector(".mobile-menu");
const languageDetails = header.querySelector(".language-menu");
menu.setAttribute("role", "button");
menu.setAttribute("aria-controls", "mobile-navigation");
menu.setAttribute("aria-expanded", String(menuDetails.open));
listen(menuDetails, "toggle", () =>
  menu.setAttribute("aria-expanded", String(menuDetails.open)),
);
function closeMenu() {
  menuDetails.open = false;
}
listen(header, "click", (event) => {
  const link = event.target.closest("a");
  if (!link || !link.getAttribute("href")?.startsWith("#")) return;
  closeMenu();
  const target = document.querySelector(link.getAttribute("href"));
  if (target) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
});
listen(header, "keydown", (event) => {
  if (event.key === "Escape" && menuDetails.open) {
    closeMenu();
    menu.focus();
  }
});

// Language URLs are authoritative; preserve the section and optional campaign query.
const languageLinks = document.querySelectorAll("[data-language]");
function refreshLanguageLinks() {
  for (const link of languageLinks) {
    const destination = new URL(link.href);
    destination.search = location.search;
    destination.hash = location.hash;
    link.href = destination.href;
  }
}
refreshLanguageLinks();
listen(window, "hashchange", refreshLanguageLinks);
for (const link of languageLinks) {
  listen(link, "click", () => {
    refreshLanguageLinks();
    try { localStorage.setItem("aipass:language", link.dataset.language); } catch { /* optional */ }
  });
}
listen(languageDetails, "toggle", () => {
  const summary = languageDetails.querySelector("summary");
  summary.setAttribute("aria-expanded", String(languageDetails.open));
  if (languageDetails.open) closeMenu();
});
listen(menuDetails, "toggle", () => {
  if (menuDetails.open) languageDetails.open = false;
});
listen(document, "click", (event) => {
  if (!header.contains(event.target)) {
    closeMenu();
    languageDetails.open = false;
  }
});
listen(document, "keydown", (event) => {
  if (event.key === "Escape" && languageDetails.open) {
    languageDetails.open = false;
    languageDetails.querySelector("summary").focus();
  }
});
// Anchor targets receive keyboard focus without losing the native URL/hash behavior.
listen(document, "click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  const target = link && document.getElementById(link.hash.slice(1));
  if (target) { target.tabIndex = -1; target.focus({ preventScroll: true }); }
});
// Old root bookmarks used #pilot/#how-it-works/#concierge (and earlier story IDs).
// Fragments never reach the server; preserve them explicitly, including queries.
const legacyAnchors = new Set([
  "#pilot",
  "#how-it-works",
  "#concierge",
  "#s1",
  "#s2",
  "#s31",
  "#s32",
  "#s41",
  "#s42",
  "#s5",
]);
if (legacyAnchors.has(location.hash))
  location.replace(`/aipassport/${location.search}${location.hash}`);
else {
  initArtwork();

}
