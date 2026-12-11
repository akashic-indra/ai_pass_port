// Run after build + npm run preview. Playwright is a development dependency only.
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const output = resolve("artifacts/corporate");
await mkdir(output, { recursive: true });
const browser = await chromium.launch(
  process.env.AIPASS_BROWSER_PATH
    ? { executablePath: process.env.AIPASS_BROWSER_PATH }
    : {},
);
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    recordVideo: { dir: output, size: { width: 1440, height: 1000 } },
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:8765/");
  await page.locator(".living-mark canvas:visible").waitFor();
  await page.waitForTimeout(14000);
  await page.screenshot({ path: `${output}/hero-live-desktop.png` });
  const video = page.video();
  await context.close();
  await video.saveAs(`${output}/logo-cycle.webm`);

  const scrollContext = await browser.newContext({
    viewport: { width: 1024, height: 900 },
    recordVideo: { dir: output, size: { width: 1024, height: 900 } },
  });
  const scrollPage = await scrollContext.newPage();
  await scrollPage.goto("http://127.0.0.1:8765/");
  await scrollPage.locator(".living-mark canvas:visible").waitFor();
  await scrollPage.evaluate(async () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const travel = (from, to) =>
      new Promise((resolve) => {
        const start = performance.now();
        const draw = (now) => {
          const p = Math.min(1, (now - start) / 11000);
          window.scrollTo({ top: from + (to - from) * p, behavior: "instant" });
          if (p < 1) requestAnimationFrame(draw);
          else resolve();
        };
        requestAnimationFrame(draw);
      });
    await travel(0, max);
    await travel(max, 0);
  });
  for (const id of ["about", "philosophy", "products", "research", "contact"]) {
    const art = scrollPage.locator(`#${id} .archetype`);
    await art.scrollIntoViewIfNeeded();
    await scrollPage.waitForTimeout(120);
    await scrollPage.screenshot({ path: `${output}/sector-${id}.png` });
  }
  const scrollVideo = scrollPage.video();
  await scrollContext.close();
  await scrollVideo.saveAs(`${output}/archetypes-down-up.webm`);
  await writeFile(
    `${output}/capture-environment.json`,
    JSON.stringify(
      {
        browser: await browser.version(),
        viewportLogo: [1440, 1000],
        viewportScroll: [1024, 900],
        device: "headless desktop Chromium on macOS arm64",
        throttling: "none",
        recordedAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
