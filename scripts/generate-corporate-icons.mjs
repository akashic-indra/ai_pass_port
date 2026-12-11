// Rasterize the licensed, existing Frozen Mark; no new logo geometry is introduced.
import { readFile, writeFile, access } from "node:fs/promises";
import { chromium } from "@playwright/test";
const glyphs = JSON.parse(await readFile(new URL("../assets/brand/mark-paths.json", import.meta.url), "utf8"));
const macChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
let executablePath = process.env.AIPASS_BROWSER_PATH;
if (!executablePath) { try { await access(macChrome); executablePath = macChrome; } catch { /* Playwright's installed browser. */ } }
const browser = await chromium.launch({ executablePath });
try {
  const page = await browser.newPage();
  for (const [file, size, fraction] of [["icon-192.png",192,.92],["icon-512.png",512,.92],["icon-maskable-512.png",512,.72],["apple-touch-icon.png",180,.92]]) {
    const data = await page.evaluate(({glyphs,size,fraction}) => {
      const canvas = document.createElement("canvas"); canvas.width = canvas.height = size;
      const ctx = canvas.getContext("2d"); ctx.fillStyle="#171A2F"; ctx.fillRect(0,0,size,size);
      const scale = size * fraction / 110;
      ctx.translate((size - 110 * scale) / 2, (size - 46 * scale) / 2);
      ctx.scale(scale,scale); ctx.fillStyle="#E2A65C";
      for (const glyph of glyphs) ctx.fill(new Path2D(glyph.path));
      return canvas.toDataURL("image/png");
    }, {glyphs,size,fraction});
    await writeFile(new URL(`../assets/brand/${file}`, import.meta.url), Buffer.from(data.split(",")[1],"base64"));
  }
} finally { await browser.close(); }
