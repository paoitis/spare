// Copies the Spare web app into www/ so it is bundled inside the iOS app (works offline, no website needed).
// Source: WEB_SRC env, else ../web (box layout), else .. (repo layout: site files at the repo root).
import { cpSync, existsSync, rmSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const candidates = [process.env.WEB_SRC, resolve(root, "../web"), resolve(root, "..")].filter(Boolean);
const src = candidates.find((p) => existsSync(resolve(p, "index.html")) && existsSync(resolve(p, "pwa.js")));
if (!src) { console.error("Spare web files not found in", candidates); process.exit(1); }
const out = resolve(root, "www");
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
for (const f of ["index.html", "pwa.js", "taxes.js", "prices.js", "receipt.js", "manifest.webmanifest", "version.json", "privacy.html", "icons", "vendor"]) {
  if (existsSync(resolve(src, f))) cpSync(resolve(src, f), resolve(out, f), { recursive: true });
}
// The service worker is not used in the native app (files are already local); it is not copied.
const v = JSON.parse(readFileSync(resolve(out, "version.json"), "utf8"));
writeFileSync(resolve(out, "native-build.json"), JSON.stringify({ web: v.version, builtAt: new Date().toISOString() }) + "\n");
console.log("Copied Spare web", v.version, "from", src, "to", out);
