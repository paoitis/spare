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

## 1.1 (web v13)
- Data lives in `Application Support/SpareData/*.json`, written by `SpareNative.writeKey` with
  `NSFileProtectionComplete` set per file (no Data Protection entitlement needed, so free-account sideloading works).
  Included in device backups. First launch copies the 1.0 WebView localStorage data across, reads it back to verify,
  and removes the old copy only on a later launch.
- App lock: `LAContext.deviceOwnerAuthentication` (Face ID / Touch ID with passcode fallback), app-switcher blur.
- Universal (iPhone + iPad), all iPad orientations, iPhone portrait + landscape (wide layout from 600 px).

## 1.7 (web v19): receipt scanning
- **Scan receipt** in the app offers *Scan with camera* (Apple's document camera, `VNDocumentCameraViewController`: finds the page, flattens it)
  or *Choose a photo* (`VNDetectDocumentSegmentationRequest` + `CIPerspectiveCorrection`). Both are read by `VNRecognizeTextRequest`
  (`.accurate`, language correction on, en-CA / fr-CA when this iOS version lists them, else en-US / fr-FR) in `SpareNative.scanReceipt` /
  `recognizeReceipt` (see `CapacitorView.swift`). Lines come back top to bottom; `receipt.js` does the parsing (merchant, total, date).
- The website and older builds use the bundled Tesseract reader on a cropped, straightened, light-flattened copy of the photo (`receipt.js` `prepare`).
- Nothing leaves the device.
