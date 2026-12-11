# Spare — Privacy Policy (DRAFT)

> **Draft for Andres (Seton Games) to review. Not legal advice.** Have it checked before publishing in the App Store.

_Last updated: December 11, 2026 · Applies to the Spare website (paoitis.github.io/spare) and the Spare iPhone/iPad app (com.setongames.spare)._

**Owner:** Seton Games (Andres Villaruel), Calgary, Alberta, Canada. Contact: _[add a contact email before publishing]_.

## Summary
Spare does not collect personal data. There is no account, no analytics, no advertising, and no tracking. What you type in Spare (income, bills, subscriptions, expenses, grocery lists and photos, profiles) is stored only on your device. Seton Games never receives it.

## Where your data is stored
- **iPhone/iPad app:** in a file inside the app's private storage, protected with iOS Data Protection (encrypted, readable only while the device is unlocked). It is included in your device's iCloud/computer backup like other app data. Deleting the app deletes this data.
- **Website:** in your browser's local storage on that device.
- **Backups you make** (More › Back up all profiles) are files you control. By default they are encrypted with a password you choose (AES-256-GCM with a PBKDF2-SHA256 key). If you forget the password, nobody can recover the backup.

## Permissions (app)
- **Camera / Photos:** to photograph or pick receipts and grocery items. Text and barcodes are read on the device (in the iPhone app, receipts are read with Apple's document camera and Vision framework); photos are not uploaded.
- **Location (while using):** only when you add a grocery photo and “Save photo location” is on, to record where you bought the item for returns.
- **Face ID / passcode:** only if you turn on App lock. Spare never sees your face data or passcode; iOS only tells it whether unlocking succeeded.

## Network requests Spare makes
These are the only internet requests in the code (audited Dec 11, 2026):
1. **OpenStreetMap Nominatim** (`nominatim.openstreetmap.org`): when “Save photo location” and “Look up store names online” are both on, the photo's coordinates are sent to look up the store name and address. Nothing else is sent. Turn off “Look up store names online” to keep coordinates only. Nominatim's own privacy policy applies (osmfoundation.org/wiki/Privacy_Policy).
2. **Open Food Facts** (`world.openfoodfacts.org`, product pictures from `images.openfoodfacts.org`): when a grocery photo contains a barcode and “Look up barcodes online” is on (More › Privacy), only the barcode number is sent to get the product name, brand and size. The photo is never sent; barcodes are read on the device. Answers are cached on the device. Product data is © Open Food Facts contributors under the Open Database License (ODbL). The Open Food Facts privacy policy applies (world.openfoodfacts.org/privacy).
3. **Open Prices** (`prices.openfoodfacts.org`): when a scanned item has no price on its shelf tag and “Look up prices online” is on (More › Privacy), and none of your own lists has a price for that barcode, Spare asks Open Prices for recent Canadian-dollar prices of that barcode, to suggest one. Only the barcode number is sent. If the answer has no price for the store chain you typed (for example Walmart), a second request also sends that chain name. **Your location is never sent**: Spare compares your saved photo location with the store locations in the answer on your device. A suggested price is always shown as an estimate with its source, store and date, and is only used if you tap it. Answers are cached on the device for about a day. Prices are © Open Prices contributors under the Open Database License (ODbL); the Open Prices privacy policy applies (world.openfoodfacts.org/privacy). Spare never sends your prices to Open Prices.
4. **GitHub Pages** (`paoitis.github.io`): hosts the website, so your browser loads the app files from there and checks `version.json` for updates. In the app, only when you tap “Check for updates”. GitHub may log standard request data such as IP address (GitHub's privacy statement applies).
5. **jsDelivr** (`cdn.jsdelivr.net`): only if the built-in receipt reader files fail to load, the reader library and its language data are downloaded from this CDN. Your images are never sent.
6. **Links you tap** (store deals, bank sign-up offers, government tax sources, Apple Maps) open in your browser or Maps app; those sites' policies apply.

Spare does not use cookies, ad identifiers, or third-party SDKs for analytics or ads.

## Children
Spare is a general budgeting tool and is not directed at children.

## Your choices
Turn location features off in More › Privacy, delete data with More › Clear all, or delete the app/browser data. Because Seton Games holds no data about you, there is nothing for us to access, export or delete on a server.

## Changes
Updates to this policy will be posted at paoitis.github.io/spare/privacy.html with a new date.
