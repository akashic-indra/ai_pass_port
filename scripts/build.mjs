import { createHash } from "node:crypto";
import { cp, mkdir, readdir, rm, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { renderCorporate } from "./render-corporate.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.join(root, "dist");
await renderCorporate();
await rm(output, { recursive: true, force: true });
await mkdir(output);

// A public export only. Sites supplies the supported server/deployment artifacts.
// Never copy the entire repository: it also holds backend source and research.
const files = [
  "index.html",
  "en/index.html",
  "zh/index.html",
  "legal/index.html",
  "en/legal/index.html",
  "zh/legal/index.html",
  "corporate.webmanifest",
  "corporate-sw.js",
  "src/corporate/pwa.js",
  "src/app.js",
  "src/mirror-client.js",
  "src/pilot-state.js",
  "src/styles.css",
  "src/sw-migration.js",
  "src/corporate/app.js",
  "src/corporate/content.js",
  "src/corporate/motion.js",
  "src/corporate/styles.css",
  "aipassport/index.html",
  "aipassport/sw.js",
  "aipassport/site.webmanifest",
  "404.html",
  "sw.js",
  "site.webmanifest",
  "robots.txt",
  "sitemap.xml",
];
for (const file of await readdir(root)) {
  if (
    /^(favicon(?:-\d+x\d+)?\.(?:png|ico)|apple-touch-icon\.png|android-chrome-\d+x\d+\.png)$/.test(
      file,
    )
  )
    files.push(file);
}
for (const file of files) {
  const target = path.join(output, file);
  await mkdir(path.dirname(target), { recursive: true });
  await cp(path.join(root, file), target);
}
await mkdir(path.join(output, "assets"));
for (const file of await readdir(path.join(root, "assets"))) {
  if (file.endsWith(".webp"))
    await cp(
      path.join(root, "assets", file),
      path.join(output, "assets", file),
    );
}
for (const directory of ["brand", "fonts"]) {
  await cp(path.join(root, "assets", directory), path.join(output, "assets", directory), { recursive: true });
}
// A content digest versions the entire offline shell, including all locales.
const digest = createHash("sha256");
for (const file of files.filter((name) => name !== "corporate-sw.js").sort()) {
  if (file.startsWith("src/corporate/") || /^(index|en\/index|zh\/index)\.html$/.test(file) || file === "corporate.webmanifest") digest.update(await readFile(path.join(root, file)));
}
for (const directory of ["assets/brand", "assets/fonts"]) {
  for (const file of (await readdir(path.join(root, directory))).sort()) {
    digest.update(await readFile(path.join(root, directory, file)));
  }
}
digest.update(await readFile(path.join(root, "corporate-sw.js")));
const worker = await readFile(path.join(root, "corporate-sw.js"), "utf8");
await writeFile(path.join(output, "corporate-sw.js"), worker.replace('"development"', JSON.stringify(digest.digest("hex").slice(0, 16))));
console.log(
  "Public frontend exported to dist/. Backend and Sites deployment artifacts are separate.",
);
