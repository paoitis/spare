# Spare iOS app (Capacitor)

Native iOS wrapper for the Spare web app. The web files (index.html, taxes.js, pwa.js, icons, the
Tesseract OCR worker/core/English data) are copied into the app at build time, so the app runs offline
from `capacitor://localhost`. No service worker is used in the app.

- App: **Spare**, bundle id `com.setongames.spare`, version 1.0, build number = GitHub Actions run number.
- Native extras: location via `@capacitor/geolocation`, launch splash via `@capacitor/splash-screen`,
  a tiny `SpareNative.shareFile` plugin (in `ios/App/App/CapacitorView.swift`) for backup/CSV export through
  the iOS share sheet. External links open in Safari/Maps (Capacitor default).
- Build: `.github/workflows/ios-build.yml` (macOS runner) builds an **unsigned** `Spare-ios-unsigned.ipa`
  (`Payload/Spare.app`) for sideloading with Sideloadly. Run it from the Actions tab or push changes here.

Local (Mac) build: `npm ci && npm run sync && npx cap open ios`.
