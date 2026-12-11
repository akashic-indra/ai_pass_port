import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { languages, locales } from "../src/corporate/content.js";

for (const language of languages) {
  test(`${language.label}: complete static copy, persistent header, wide artwork and mobile navigation`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(language.path);
    await expect(page.locator("html")).toHaveAttribute("lang", language.tag);
    await expect(page.locator(".hero a[href='#aipassport-demo']")).toBeVisible();
    await expect(page.locator("#aipassport-demo a[href='/aipassport/']")).toBeVisible();
    await expect(page.locator("header")).not.toContainText("AIPassport");
    await expect(page.locator("#contact")).not.toContainText("AIPassport");
    await expect(page.locator(".product-entry h4")).toHaveText("AIPassport");
    await expect(page.locator(".brand-card")).toHaveCount(4);
    await expect(page.locator(".company-detail-vietnameseName dd")).toHaveText("Công ty TNHH MTV AIpass");
    await expect(page.locator(".company-detail-internationalName dd")).toHaveText("Akashic Indra People and Systems Solutions Company Limited");
    await expect(page.locator(".company-detail-abbreviatedName dd")).toHaveText("AIPASS CO., LTD.");
    await expect(page.locator("footer #company-information")).toBeVisible();
    const copy = locales[language.code];
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({width, height:900});
      await page.locator("#products").scrollIntoViewIfNeeded();
      await expect(page.locator("#products canvas")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow in ${language.code} at ${width}`).toBe(true);
      await page.locator("#company-information").scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `company profile overflow in ${language.code} at ${width}`).toBe(true);
      const sizes = await page.locator(".company-details").evaluate((node) => ({
        vi: parseFloat(getComputedStyle(node.querySelector(".company-detail-vietnameseName dd")).fontSize),
        en: parseFloat(getComputedStyle(node.querySelector(".company-detail-internationalName dd")).fontSize),
      }));
      expect(sizes.vi).toBeGreaterThan(sizes.en);
      const header = await page.locator("header").boundingBox();
      expect(header.y).toBe(0);
      await page.locator("#products").scrollIntoViewIfNeeded();
      const stage = await page.locator("#products .archetype-stage").boundingBox();
      expect(stage.width).toBeGreaterThan(width * .95);
      const panel = await page.locator("#products .sector-copy").boundingBox();
      expect(panel.x).toBeGreaterThanOrEqual(0);
      expect(panel.x + panel.width).toBeLessThanOrEqual(width);
    }
    await page.getByRole("button", {name:copy.ui.menu, exact:true}).click();
    await page.locator("#mobile-navigation").getByRole("link", {name:copy.navigation[2][1], exact:true}).click();
    await expect(page.locator("#solutions")).toBeFocused();
    await expect(page.locator("#mobile-navigation")).toBeHidden();
    const target = await page.locator("#solutions-title").boundingBox();
    const bar = await page.locator("header").boundingBox();
    // Scroll settles naturally; account for the native smooth anchor movement.
    await expect.poll(async () => (await page.locator("#solutions-title").boundingBox()).y).toBeGreaterThan(bar.height);
    await page.locator(".language-toggle").click();
    await expect(page.locator(".language-options")).toBeVisible();
    expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze()).violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(page.locator(".language-options")).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test("language switching preserves the current section and remembers the installed-app language", async ({ page }) => {
  await page.goto("/#research");
  await page.locator(".language-toggle").click();
  await page.locator('.language-options [data-language="en"]').click();
  await expect(page).toHaveURL(/\/en\/#research$/);
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  await expect(page.locator(".motion-toggle")).toHaveText("Pause motion");
  await page.locator(".motion-toggle").click();
  await expect(page.locator(".motion-toggle")).toHaveText("Resume motion");
  await page.locator(".language-toggle").click();
  await page.locator('.language-options [data-language="zh"]').click();
  await expect(page).toHaveURL(/\/zh\/#research$/);
  await expect(page.locator(".motion-toggle")).toHaveText("继续动画");
  await page.goto("/?source=pwa");
  await expect(page).toHaveURL(/\/zh\/\?source=pwa$/);
  await expect(page.locator("html")).toHaveAttribute("lang","zh-Hans");
});

test("all locales and the language selector work without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  try {
    const page = await context.newPage();
    for (const language of languages) {
      await page.goto(`http://127.0.0.1:8765${language.path}`);
      await expect(page.locator("html")).toHaveAttribute("lang",language.tag);
      await expect(page.locator("#brand-story-title")).toHaveText(locales[language.code].ui.brandStory);
      await page.locator(".language-toggle").click();
      await expect(page.locator(".language-options a")).toHaveCount(3);
      await page.locator('.language-options [data-language="en"]').click();
      await expect(page.locator("html")).toHaveAttribute("lang","en");
    }
  } finally { await context.close(); }
});

test("corporate PWA installs a separate shell and serves every locale offline without capturing product or API data", async ({ page, context, request }) => {
  await page.goto("/en/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toContain("/corporate-sw.js");
  const manifest = await (await request.get("/corporate.webmanifest")).json();
  expect(manifest.id).not.toBe((await (await request.get("/site.webmanifest")).json()).id);
  expect(manifest.icons.some((icon) => icon.purpose === "maskable")).toBe(true);
  for (const icon of manifest.icons) expect((await request.get(icon.src)).status()).toBe(200);
  await page.locator(".install-button").click();
  await expect(page.locator(".install-dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await context.setOffline(true);
  for (const language of languages) {
    await page.goto(language.path);
    await expect(page.locator("html")).toHaveAttribute("lang", language.tag);
    await expect(page.locator(".app-status")).toContainText(locales[language.code].ui.offline);
    await expect(page.locator(".living-mark canvas")).toBeVisible();
  }
  const paths = await page.evaluate(async () => {
    const key = (await caches.keys()).find((name) => name.startsWith("aipass-corporate-shell-"));
    return (await (await caches.open(key)).keys()).map((r) => new URL(r.url).pathname);
  });
  expect(paths).not.toContain("/api/mirror");
  expect(paths).not.toContain("/aipassport/");
  expect(paths).not.toContain("/src/pilot-state.js");
  await context.setOffline(false);
  await expect(page.locator(".app-status")).toBeHidden();
});

test("touch navigation and install guidance work on a phone-sized viewport",async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1"});
  try {
    const page=await context.newPage();
    await page.goto("http://127.0.0.1:8765/en/");
    for(const selector of [".language-toggle",".menu-toggle"]){
      const box=await page.locator(selector).boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await page.locator(".menu-toggle").tap();
    await page.locator("#mobile-navigation").getByRole("link",{name:"Products",exact:true}).tap();
    await expect(page).toHaveURL(/#products$/);
    await expect(page.locator("#mobile-navigation")).toBeHidden();
    await page.locator(".language-toggle").tap();
    await page.locator('.language-options [data-language="zh"]').tap();
    await expect(page).toHaveURL(/\/zh\/#products$/);
    await page.locator(".install-button").tap();
    await expect(page.locator(".install-instructions")).toContainText("Safari");
    await page.getByRole("button",{name:"关闭",exact:true}).tap();
    await expect(page.locator(".install-dialog")).toBeHidden();
  } finally {await context.close();}
});
