/* Spare PWA glue: service worker, storage persistence, iOS notifications via SW, offline OCR message. */
(function () {
  "use strict";
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  document.documentElement.classList.add(standalone ? "standalone" : "browser");
  if (isIOS) document.documentElement.classList.add("ios");

  // Service worker (needs https or localhost)
  var swReg = null;
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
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

  window.SparePWA = {
    isIOS: isIOS,
    standalone: standalone,
    toast: showToastMsg,
    // Used by notification hooks below
    getRegistration: function () {
      if (swReg) return Promise.resolve(swReg);
      if ("serviceWorker" in navigator) return navigator.serviceWorker.getRegistration();
      return Promise.resolve(null);
    }
  };
})();
