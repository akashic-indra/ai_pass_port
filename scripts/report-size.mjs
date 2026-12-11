import { readFile, readdir } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { resolve } from "node:path";
const corporate = [
  "src/corporate/app.js",
  "src/corporate/motion.js",
  "src/corporate/content.js",
  "src/corporate/pwa.js",
];
let total = 0;
for (const file of corporate) {
  const data = await readFile(resolve("dist", file)),
    size = gzipSync(data).byteLength;
  total += size;
  console.log(`${file}: ${data.byteLength} raw / ${size} gzip bytes`);
}
console.log(
  `Incremental corporate runtime JS: ${total} gzip bytes (per-file compression, no product modules).`,
);
for (const name of await readdir("dist/assets/fonts"))
  if (name.endsWith(".woff2")) {
    console.log(
      `${name}: ${(await readFile(`dist/assets/fonts/${name}`)).byteLength} bytes`,
    );
  }
