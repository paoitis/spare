# Spare — home-screen web app

Static files only. Host this whole folder (`web/`) on any HTTPS static host.

Files: `index.html` (the app), `manifest.webmanifest`, `sw.js` (offline cache), `pwa.js`, `icons/`,
`vendor/tesseract/` (offline receipt reader, ~19 MB), `.nojekyll` (so GitHub Pages serves every file).

## Install on iPhone
1. Open the HTTPS link in **Safari**.
2. Tap **Share › Add to Home Screen › Add**.
3. Open **Spare** from the Home Screen icon. It runs full screen.

## Notes
- Data is stored in the browser (localStorage). iOS keeps it for Home Screen apps, but use
  **More › Back up all profiles** now and then, and **Restore backup** on a new phone.
- Receipt scanning works offline once the receipt-reader files have been cached (they download
  in the background after the first online visit, about 15 MB).
- Sale reminders: iOS only allows web notifications for Home Screen apps (iOS 16.4+), and iOS
  can't schedule a notification for a future day. Reminders appear when Spare is opened on the
  day before or the day of a sale.
