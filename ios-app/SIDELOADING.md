# Install Spare on iPhone from Windows (Sideloadly, free Apple ID)
Download: https://github.com/paoitis/spare/releases/download/ios-v1.0/Spare-ios-unsigned.ipa
1. Install iTunes and iCloud from apple.com (NOT the Microsoft Store versions; uninstall Store versions first, restart PC).
2. Install Sideloadly from https://sideloadly.io (official site only).
3. Plug in the iPhone by USB, unlock it, tap Trust and enter the passcode.
4. Open Sideloadly, pick the iPhone, drag Spare-ios-unsigned.ipa in, enter an Apple ID (a free one is fine; a second ID is OK), click Start. Enter the 2FA code if asked.
5. iPhone: Settings > Privacy & Security > Developer Mode > on > Restart. After restart, unlock, tap Turn On, enter passcode.
6. Open Spare once (tap Cancel on "Untrusted Developer"), then Settings > General > VPN & Device Management > Developer App > your Apple ID > Trust (phone must be online).
7. Free Apple ID: app expires after 7 days. Re-sign with Sideloadly (plug in, Start again) or leave Sideloadly's auto-refresh on with the PC running.
Data: the app's data is separate from the Safari/Home Screen web copy. In the website: More > Back up all profiles. In the app: More > Restore backup.

## Widgets (1.2)
- After installing, long-press the Home Screen › Edit › Add Widget › Spare. There are two Home Screen widgets ("Left this month" and "Grocery list") and two Lock Screen widgets.
- The widgets get their numbers from the app through the App Group `group.com.setongames.spare`. The IPA asks for it, but **Sideloadly with a free Apple ID may not set the App Group up**. If it doesn't, the widgets still install, but they show "Open Spare to refresh". The grocery widget's Add and Photo buttons still open Spare.
- If the widgets stay on "Open Spare to refresh" after you open Spare once, the App Group wasn't set up. Installing with AltStore/SideStore (or Xcode with your Apple ID) usually sets it up.
- Don't turn on Sideloadly's "Remove extensions" option, because that removes the widgets.
- With a free Apple ID, the widget extension uses one more App ID (Apple allows 10 per 7 days).
