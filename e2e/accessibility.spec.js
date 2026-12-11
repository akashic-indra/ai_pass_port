import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { writeFile, mkdir } from "node:fs/promises";
test("corporate page passes automated WCAG AA checks at desktop and mobile sizes", async ({
  page,
}) => {
  const results = [];
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.locator(".living-mark canvas:visible").waitFor();
    if (width === 390) await page.getByRole("button", { name: "Menu" }).click();
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    results.push({
      width,
      violations: result.violations,
      incomplete: result.incomplete.map(({ id }) => id),
      passes: result.passes.length,
    });
    expect(result.violations).toEqual([]);
  }
  await mkdir("artifacts/corporate", { recursive: true });
  await writeFile(
    "artifacts/corporate/accessibility.json",
    JSON.stringify(results, null, 2),
  );
});

test("keyboard skip link and doubled text keep content and navigation usable", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Đến nội dung chính" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
  // CSS zoom checks layout at 200%; 320px separately checks reflow.
  await page.evaluate(() => {
    document.body.style.zoom = "2";
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(page.locator("h1")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 900 });
  await page.evaluate(() => {
    document.body.style.zoom = "1";
  });
  await page.addStyleTag({
    content:
      "body{font-size:30px!important} h1{font-size:60px!important} h2{font-size:58px!important} p{font-size:28px!important}",
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
