/* Spare PWA glue: service worker, storage persistence, iOS notifications via SW, offline OCR message. */
(function () {
  "use strict";
  // Keep in sync with version.json and VERSION in sw.js.
  var SPARE_VERSION = "v21";
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  document.documentElement.classList.add(standalone ? "standalone" : "browser");
  if (isIOS) document.documentElement.classList.add("ios");
  // Native iPhone app (Capacitor): files are bundled inside the app, so no service worker and no auto-reload.
  var isNative = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform());
  if (isNative) document.documentElement.classList.add("native", "standalone");

  // Service worker (needs https or localhost)
  var swReg = null;
  if (!isNative && "serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").then(function (reg) {
        swReg = reg;
        // Cache the receipt-reader files in the background so scanning works offline.
        return navigator.serviceWorker.ready;
      }).then(function (ready) {
        if (ready && ready.active) ready.active.postMessage({ type: "cache-ocr" });
      }).catch(function () {});
    });
    navigator.serviceWorker.addEventListener("message", function (e) {
      if (e.data && e.data.type === "show-toast" && e.data.message) showToastMsg(e.data.message);
    });
  }

  function showToastMsg(msg) {
    var el = document.getElementById("app-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(function () { el.classList.remove("show"); }, 2600);
  }

  // Ask the browser to keep localStorage (best effort; installed home-screen apps are kept by iOS anyway)
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}

  // ---- Update flow -------------------------------------------------------------------------------------
  // A home-screen app on iPhone is often just paused, not reloaded, so an old copy of the page can stay alive
  // for days. We check a tiny version.json (always fetched from the network) when the app comes back to the
  // foreground; if a newer version exists we reload (when nothing is being edited) or show a Reload banner.
  var reloadKey = "spare-reloaded-for";
  function sheetOpen() { var s = document.getElementById("sheet"); return !!(s && s.classList.contains("show")); }
  function showUpdateBanner(latest) {
    if (document.getElementById("update-banner")) return;
    var app = document.getElementById("app") || document.body;
    var el = document.createElement("div");
    el.id = "update-banner"; el.className = "update-banner"; el.setAttribute("role", "status");
    el.innerHTML = '<span>Update available (' + latest + ')</span><button type="button" id="update-reload">Reload</button>';
    app.appendChild(el);
    el.querySelector("button").addEventListener("click", function () { doReload(latest); });
  }
  function doReload(latest) {
    try { sessionStorage.setItem(reloadKey, latest); } catch (e) {}
    var go = function () { location.reload(); };
    try {
      if (swReg && swReg.update) swReg.update().then(go, go); else go();
      setTimeout(go, 1500);
    } catch (e) { go(); }
  }
  var LIVE_VERSION_URL = "https://paoitis.github.io/spare/version.json";
  function checkForUpdate(manual) {
    if (isNative) {
      // The app can't replace its own files; tell the user when the website has a newer build to install.
      if (!manual) return Promise.resolve({ current: SPARE_VERSION, latest: SPARE_VERSION, updateAvailable: false, native: true });
      return fetch(LIVE_VERSION_URL + "?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var latest = (j && j.version) || SPARE_VERSION;
        var n = function (v) { return parseInt(String(v).replace(/\D/g, ""), 10) || 0; };
        return { current: SPARE_VERSION, latest: latest, updateAvailable: n(latest) > n(SPARE_VERSION), native: true };
      }).catch(function () { return { current: SPARE_VERSION, latest: SPARE_VERSION, updateAvailable: false, offline: true, native: true }; });
    }
    return fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var latest = j && j.version;
      var result = { current: SPARE_VERSION, latest: latest || SPARE_VERSION, updateAvailable: !!latest && latest !== SPARE_VERSION };
      if (swReg && swReg.update) { try { swReg.update().catch(function () {}); } catch (e) {} }
      if (result.updateAvailable) {
        var already = null; try { already = sessionStorage.getItem(reloadKey); } catch (e) {}
        if (!manual && !sheetOpen() && already !== latest) doReload(latest);
        else showUpdateBanner(latest);
      }
      return result;
    }).catch(function () { return { current: SPARE_VERSION, latest: SPARE_VERSION, updateAvailable: false, offline: true }; });
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") checkForUpdate(false); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) checkForUpdate(false); });
  window.addEventListener("load", function () { setTimeout(function () { checkForUpdate(false); }, 1500); });
  setInterval(function () { if (document.visibilityState === "visible") checkForUpdate(false); }, 10 * 60 * 1000);
  if (!isNative && "serviceWorker" in navigator) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      // A new service worker took over: refresh once so the page matches it (not on the very first install).
      if (hadController && !sheetOpen()) { try { if (sessionStorage.getItem("spare-cc") === SPARE_VERSION) return; sessionStorage.setItem("spare-cc", SPARE_VERSION); } catch (e) {} location.reload(); }
      else if (hadController) showUpdateBanner("new");
    });
  }

  window.SparePWA = {
    version: SPARE_VERSION,
    isIOS: isIOS,
    isNative: isNative,
    standalone: standalone,
    toast: showToastMsg,
    checkForUpdate: checkForUpdate,
    // Used by notification hooks below
    getRegistration: function () {
      if (swReg) return Promise.resolve(swReg);
      if ("serviceWorker" in navigator) return navigator.serviceWorker.getRegistration();
      return Promise.resolve(null);
    }
  };
})();
