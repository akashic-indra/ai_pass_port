import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const evidence = "artifacts/corporate";

test("responsive corporate layout, local fonts and independent product entry", async ({
  page,
}) => {
  const errors = [],
    failures = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400)
      failures.push(`${response.status()} ${response.url()}`);
  });
  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/corporate.webmanifest",
  );
  await expect(page.locator(".living-mark canvas")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await mkdir(evidence, { recursive: true });
  // Initialize lazy art and pause into canonical poses for reviewable full-page images.
  for (const id of ["about", "philosophy", "products", "research", "contact"]) {
    await page.locator(`#${id} .archetype`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${id} canvas`)).toBeVisible();
  }
  await page.locator(".motion-toggle").click();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  for (const width of [320, 360, 390, 412, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow at ${width}px`,
    ).toBe(true);
    await expect(page.locator("h1")).toBeVisible();
    if ([390, 1440].includes(width)) {
      await page.screenshot({
        path: `${evidence}/homepage-${width}.png`,
        fullPage: true,
      });
      await page.screenshot({ path: `${evidence}/hero-${width}.png` });
    }
  }
  const fonts = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .filter((r) => r.name.includes(".woff2"))
      .map((r) => r.name),
  );
  expect(fonts.length).toBeGreaterThan(0);
  expect(
    fonts.every((name) => name.startsWith(locationOrigin(page.url()))),
  ).toBe(true);
  await page.getByRole("link", { name: "Xem sản phẩm" }).click();
  await expect(page).toHaveURL(/\/aipassport\/$/);
  await expect(page.locator("#businessName")).toBeVisible();
  await page.reload();
  await expect(page.locator("#businessName")).toBeVisible();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `product overflow at ${width}`,
    ).toBe(true);
  }
  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});
function locationOrigin(url) {
  return new URL(url).origin;
}

test("mobile menu, keyboard destination, pause persistence and reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".living-mark canvas")).toBeVisible();
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#mobile-navigation")).toBeVisible();
  await page
    .locator("#mobile-navigation")
    .getByRole("link", { name: "Sản phẩm", exact: true })
    .click();
  await expect(page.locator("#products")).toBeFocused();
  await expect(page.locator("#mobile-navigation")).toBeHidden();
  await page.locator(".motion-toggle").click();
  await expect(page.locator(".motion-toggle")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.evaluate(() => {
    const section = document.querySelector("#about");
    const rect = section.getBoundingClientRect();
    const documentTop = scrollY + rect.top;
    window.scrollTo({
      top: documentTop - (innerHeight - 0.15 * (innerHeight + rect.height)),
    });
  });
  await page.waitForTimeout(100);
  const formed = await page
    .locator("#about canvas")
    .evaluate((c) => c.toDataURL());
  await page.evaluate(() => {
    const section = document.querySelector("#about");
    const rect = section.getBoundingClientRect();
    const documentTop = scrollY + rect.top;
    window.scrollTo({
      top: documentTop - (innerHeight - 0.85 * (innerHeight + rect.height)),
    });
  });
  await page.waitForTimeout(100);
  const scrolled = await page
    .locator("#about canvas")
    .evaluate((c) => c.toDataURL());
  expect(scrolled).not.toBe(formed);
  await page.reload();
  await expect(page.locator(".motion-toggle")).toHaveText(
    "Tiếp tục chuyển động",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".motion-toggle")).toBeHidden();
  const canvas = page.locator(".living-mark canvas");
  await expect(canvas).toBeVisible();
  const before = await canvas.evaluate((c) => c.toDataURL());
  await page.waitForTimeout(150);
  expect(await canvas.evaluate((c) => c.toDataURL())).toBe(before);
});

test("JavaScript disabled retains copy, SVGs, navigation and working product links", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 800 },
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:8765/");
  await expect(page.locator("h1")).toBeVisible();
  await page.locator("summary.menu-toggle").click();
  await expect(page.locator("#mobile-navigation")).toBeVisible();
  await expect(page.locator(".mark-fallback")).toBeVisible();
  expect(await page.locator(".archetype-stage img").count()).toBe(5);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.locator("summary.menu-toggle").click();
  await page.getByRole("link", { name: "Xem sản phẩm" }).click();
  await expect(page).toHaveURL(/\/aipassport\/$/);
  await context.close();
});

test("legacy fragments keep queries and product draft survives from the same origin", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    const model = await import("/src/pilot-state.js");
    let draft = model.createDraft({
      businessName: "Quán giữ nguyên",
      area: "Nhà Bè",
    });
    draft = model.confirmIdentity(draft, {
      name: "Quán giữ nguyên",
      area: "Nhà Bè",
    });
    draft = model.updateDraftProfile(draft, {
      ...draft.profile,
      services: "Món đã lưu",
    });
    model.saveDraft(draft);
  });
  await page.goto("/?source=old#pilot");
  await expect(page).toHaveURL(/\/aipassport\/\?source=old#pilot$/);
  await expect(page.locator("#profile-services")).toHaveValue("Món đã lưu");
});

test("all sector artwork renders when visited; direct anchors and reverse scrolling are safe", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/#research");
  await expect(page.locator("#research canvas")).toBeVisible();
  for (const id of ["contact", "research", "products", "philosophy", "about"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${id} canvas`)).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("product PWA cache excludes corporate root, API and query URLs; unknown paths remain 404", async ({
  page,
  context,
  request,
}) => {
  await page.goto("/aipassport/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect(page.locator("#businessName")).toBeVisible();
  const registration = await page.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    return {
      scope: new URL(r.scope).pathname,
      script: new URL(r.active.scriptURL).pathname,
    };
  });
  expect(registration).toEqual({
    scope: "/aipassport/",
    script: "/aipassport/sw.js",
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("#businessName")).toBeVisible();
  const cached = await page.evaluate(async () => {
    const cache = await caches.open("aipassport-shell-v3");
    return (await cache.keys()).map((r) => new URL(r.url).pathname);
  });
  expect(cached).not.toContain("/");
  expect(cached).not.toContain("/api/mirror");
  await context.setOffline(false);
  expect((await request.get("/not-a-real-route/")).status()).toBe(404);
  expect((await request.get("/docs/HANDOFF.md")).status()).toBe(404);
});
