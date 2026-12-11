import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
const root = resolve("dist"),
  port = Number(process.env.AIPASS_PREVIEW_PORT || 8765);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".pdf": "application/pdf",
};
createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://localhost");
    if (!["GET", "HEAD"].includes(request.method)) {
      response.writeHead(405);
      response.end();
      return;
    }
    let filename = resolve(root, "." + decodeURIComponent(url.pathname));
    if (!filename.startsWith(root + sep) && filename !== root)
      throw new Error("outside public root");
    const info = await stat(filename);
    if (info.isDirectory()) {
      if (!url.pathname.endsWith("/")) {
        response.writeHead(307, { Location: `${url.pathname}/${url.search}` });
        response.end();
        return;
      }
      filename = resolve(filename, "index.html");
    }
    response.writeHead(200, {
      "Content-Type": types[extname(filename)] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    response.end(
      request.method === "HEAD" ? undefined : await readFile(filename),
    );
  } catch {
    response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    response.end(await readFile(resolve(root, "404.html")));
  }
}).listen(port, "127.0.0.1", () =>
  console.log(`AIpass preview: http://127.0.0.1:${port}`),
);
