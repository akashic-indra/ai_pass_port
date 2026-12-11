import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { resolve, extname } from "node:path";

test("returning visitor replaces the cached root pilot while keeping draft and product offline support", async ({
  browser,
}) => {
  let migrated = false;
  let retirementWorkerBroken = false;
  const baseline = "9bd188e";
  const old = (path) => execFileSync("git", ["show", `${baseline}:${path}`]);
  const types = {
    ".js": "text/javascript",
    ".css": "text/css",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".json": "application/json",
    ".webmanifest": "application/manifest+json",
    ".woff2": "font/woff2",
  };
  const server = createServer(async (request, response) => {
    const pathname = new URL(request.url, "http://localhost").pathname;
    const path = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
    if (migrated && retirementWorkerBroken && pathname === "/sw.js") {
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      });
      response.end("<!doctype html><title>Hosting fallback</title>");
      return;
    }
    try {
      const data = migrated
        ? await readFile(resolve("dist", "." + path))
        : old(path.slice(1));
      response.writeHead(200, {
        "Content-Type": types[extname(path)] || "text/html",
        "Cache-Control": "no-store",
      });
      response.end(data);
    } catch {
      response.writeHead(404);
      response.end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto(origin);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await expect(page.locator("#businessName")).toBeVisible();
    await page.evaluate(async () => {
      const model = await import("/src/pilot-state.js");
      let draft = model.createDraft({
        businessName: "Khách quay lại",
        area: "Nhà Bè",
      });
      draft = model.confirmIdentity(draft, {
        name: "Khách quay lại",
        area: "Nhà Bè",
      });
      draft = model.updateDraftProfile(draft, {
        ...draft.profile,
        services: "Dữ liệu trước cutover",
      });
      model.saveDraft(draft);
    });
    expect(await page.evaluate(() => caches.has("aipass-pilot-shell-v2"))).toBe(
      true,
    );
    migrated = true;
    retirementWorkerBroken = true;
    await page.reload();
    await expect(page.locator("h1")).toContainText("Kiến tạo trí tuệ.");
    await expect
      .poll(() =>
        page.evaluate(
          async () =>
            (await navigator.serviceWorker.getRegistrations()).filter(
              (r) => new URL(r.scope).pathname === "/" &&
                new URL(r.active?.scriptURL || location.origin).pathname === "/corporate-sw.js",
            ).length,
        ),
      )
      .toBe(1);
    await expect
      .poll(() => page.evaluate(() => caches.has("aipass-pilot-shell-v2")))
      .toBe(false);
    await page.goto(`${origin}/aipassport/`);
    await expect(page.locator("#profile-services")).toHaveValue(
      "Dữ liệu trước cutover",
    );
    await page.waitForFunction(async () => (await navigator.serviceWorker.getRegistrations()).some((r) => new URL(r.scope).pathname === "/aipassport/" && r.active));
    await page.reload();
    await expect.poll(() => page.evaluate(() => new URL(navigator.serviceWorker.controller.scriptURL).pathname)).toBe("/aipassport/sw.js");
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator("#profile-services")).toHaveValue(
      "Dữ liệu trước cutover",
    );
  } finally {
    await context.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
