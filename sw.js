/* Spare service worker: offline app shell + lazily cached receipt-reader (Tesseract) files. */
const VERSION = "spare-web-v21";
const SHELL_CACHE = VERSION + "-shell";
const OCR_CACHE = "spare-ocr-v1"; // not tied to the app version, so the big reader files are downloaded once

const SHELL = [
  "./",
  "./index.html",
  "./pwa.js",
  "./taxes.js",
  "./prices.js",
  "./receipt.js",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./privacy.html"
];
const OCR = [
  "./vendor/zxing/zxing.min.js",
  "./vendor/tesseract/tesseract.min.js",
  "./vendor/tesseract/worker.min.js",
  "./vendor/tesseract/tesseract-core-simd-lstm.wasm.js",
  "./vendor/tesseract/lang/format.txt",
  "./vendor/tesseract/lang/eng.traineddata.gz"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(SHELL.map((u) => cache.add(new Request(u, { cache: "reload" })).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith("spare-web-") && k !== SHELL_CACHE && k !== OCR_CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function cacheOCR() {
  const cache = await caches.open(OCR_CACHE);
  for (const u of OCR) {
    if (await cache.match(u)) continue;
    if (/eng\.traineddata\.gz$/.test(u) && (await cache.match(u.replace(/\.gz$/, "")))) continue;
    try { await cache.add(new Request(u, { cache: "reload" })); } catch (e) { /* offline or missing: try next time */ }
  }
}

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "cache-ocr") event.waitUntil(cacheOCR());
});

function isOCR(url) { return url.pathname.indexOf("/vendor/tesseract/") !== -1; }

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // CDN fallback etc: normal network

  // version.json is the update beacon: never answer it from a cache.
  if (url.pathname.endsWith("/version.json")) return;

  // Pages and app code (html, js, json, manifest): network first, always revalidated, cache only when offline.
  // This keeps index.html, pwa.js and taxes.js on the same version.
  const isApp = req.mode === "navigate" || /\.(html|js|json|webmanifest)$/i.test(url.pathname) || url.pathname.endsWith("/");
  if (isApp && !isOCR(url)) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      try {
        const fresh = await fetch(req.mode === "navigate" ? req.url : req, { cache: "no-cache" });
        if (fresh && fresh.ok) {
          if (req.mode === "navigate") cache.put("./index.html", fresh.clone());
          else cache.put(req, fresh.clone());
        }
        return fresh;
      } catch (e) {
        const hit = req.mode === "navigate"
          ? ((await cache.match("./index.html")) || (await caches.match("./")))
          : await cache.match(req, { ignoreSearch: true });
        return hit || new Response("Offline", { status: 503 });
      }
    })());
    return;
  }

  if (isOCR(url)) {
    // Cache first (large, versioned files)
    event.respondWith((async () => {
      const cache = await caches.open(OCR_CACHE);
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }

  // Other same-origin assets: stale-while-revalidate
  event.respondWith((async () => {
    const cache = await caches.open(SHELL_CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    const update = fetch(req).then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    return hit || (await update) || new Response("", { status: 504 });
  })());
});

// Tapping a sale reminder opens that store's deals page.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data && event.notification.data.url;
  event.waitUntil((async () => {
    if (url && /^https?:\/\//i.test(url)) {
      try { await self.clients.openWindow(url); return; } catch (e) {}
    }
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (list.length) { try { await list[0].focus(); return; } catch (e) {} }
    try { await self.clients.openWindow("./index.html"); } catch (e) {}
  })());
});
