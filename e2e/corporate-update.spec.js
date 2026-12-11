import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname } from "node:path";

test("PWA updates wait for the visitor and preserve the independent product cache",async({browser})=>{
  let release=1;
  const types={".js":"text/javascript",".css":"text/css",".png":"image/png",".svg":"image/svg+xml",".json":"application/json",".webmanifest":"application/manifest+json",".woff2":"font/woff2"};
  const server=createServer(async(req,res)=>{
    const pathname=new URL(req.url,"http://localhost").pathname;
    const path=pathname.endsWith("/")?`${pathname}index.html`:pathname;
    try {
      let body=await readFile(resolve("dist","."+path));
      if(pathname==="/corporate-sw.js") body=Buffer.from(body.toString().replace(/const REVISION = "[^"]+";/,`const REVISION = "test-release-${release}";`));
      res.writeHead(200,{"Content-Type":types[extname(path)]||"text/html","Cache-Control":"no-store"});res.end(body);
    } catch {res.writeHead(404);res.end();}
  });
  await new Promise(done=>server.listen(0,"127.0.0.1",done));
  const context=await browser.newContext();
  const page=await context.newPage();
  try {
    await page.goto(`http://127.0.0.1:${server.address().port}/en/`);
    await page.evaluate(()=>navigator.serviceWorker.ready);
    await page.reload();
    await page.evaluate(async()=>{
      window.revisionSentinel="keep-until-approved";
      const cache=await caches.open("aipassport-shell-v3");
      await cache.put("/aipassport/",new Response("existing product"));
    });
    release=2;
    await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration("/");await r.update();});
    await expect(page.locator(".app-status")).toContainText("A new version of AIpass is available.");
    expect(await page.evaluate(()=>window.revisionSentinel)).toBe("keep-until-approved");
    await Promise.all([page.waitForEvent("load"), page.locator(".update-button").click()]);
    expect(await page.evaluate(()=>window.revisionSentinel)).toBe(undefined);
    await expect(page.locator("html")).toHaveAttribute("lang","en");
    await expect.poll(()=>page.evaluate(async()=>{
      const keys=await caches.keys();return keys.filter(k=>k.startsWith("aipass-corporate-shell-"));
    })).toEqual(["aipass-corporate-shell-test-release-2"]);
    expect(await page.evaluate(async()=> (await caches.match("/aipassport/",{cacheName:"aipassport-shell-v3"})).text())).toBe("existing product");
  } finally {await context.close();await new Promise(done=>server.close(done));}
});
