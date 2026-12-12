// Local preview: builds the site, serves dist/ on http://localhost:4321,
// and rebuilds when anything in content/, src/, styles/, scripts/, or public/ changes.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");
const PORT = +(process.env.PORT || 4321);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".xml": "application/xml", ".pdf": "application/pdf", ".txt": "text/plain", ".json": "application/json" };

let building = false, queued = false;
function build() {
  if (building) return void (queued = true);
  building = true;
  const p = spawn(process.execPath, [path.join(ROOT, "build.mjs")], { stdio: "inherit" });
  p.on("exit", () => {
    building = false;
    if (queued) { queued = false; build(); }
  });
}
build();

for (const dir of ["content", "src", "styles", "scripts", "public"]) {
  let t;
  fs.watch(path.join(ROOT, dir), { recursive: true }, () => { clearTimeout(t); t = setTimeout(build, 120); });
}

http
  .createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = path.join(DIST, p);
    if (!file.startsWith(DIST)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file)) {
      res.writeHead(404, { "content-type": TYPES[".html"] });
      return fs.createReadStream(path.join(DIST, "404.html")).pipe(res);
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(PORT, () => console.log(`\n  Preview: http://localhost:${PORT}\n`));
