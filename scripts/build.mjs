import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.join(root, "dist");
await rm(output, { recursive: true, force: true });
await mkdir(output);

// A public export only. Sites supplies the supported server/deployment artifacts.
// Never copy the entire repository: it also holds backend source and research.
const files = [
  "index.html",
  "src/app.js",
  "src/mirror-client.js",
  "src/pilot-state.js",
  "src/styles.css",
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
console.log(
  "Public frontend exported to dist/. Backend and Sites deployment artifacts are separate.",
);
