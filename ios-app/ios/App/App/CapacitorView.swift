import SwiftUI
import UIKit
import Capacitor
import LocalAuthentication
import Vision
import WidgetKit

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        SpareBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// Registers Spare's native helper plugin and draws the app-switcher privacy blur.
class SpareBridgeViewController: CAPBridgeViewController {
    private var blurView: UIVisualEffectView?

    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(SpareNativePlugin())
        let nc = NotificationCenter.default
        nc.addObserver(self, selector: #selector(willResignActive), name: UIApplication.willResignActiveNotification, object: nil)
        nc.addObserver(self, selector: #selector(didBecomeActive), name: UIApplication.didBecomeActiveNotification, object: nil)
    }

    @objc private func willResignActive() {
        guard UserDefaults.standard.bool(forKey: SpareNativePlugin.privacyScreenKey), blurView == nil, let host = view.window ?? view else { return }
        let blur = UIVisualEffectView(effect: UIBlurEffect(style: .systemThickMaterial))
        blur.frame = host.bounds
        blur.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        host.addSubview(blur)
        blurView = blur
    }

    @objc private func didBecomeActive() {
        blurView?.removeFromSuperview()
        blurView = nil
    }
}

/// Native helpers for the Spare web app:
/// - readKey / writeKey / removeKey: app data in Application Support/SpareData, one file per key, written atomically
///   with NSFileProtectionComplete (encrypted by iOS, unreadable while the device is locked). No entitlement needed.
/// - shareFile: backup/CSV through the iOS share sheet.
/// - biometryInfo / authenticate: app lock with Face ID / Touch ID and device-passcode fallback.
/// - setPrivacyScreen: blur the app in the app switcher.
@objc(SpareNativePlugin)
public class SpareNativePlugin: CAPPlugin, CAPBridgedPlugin {
    static let privacyScreenKey = "spare.privacyScreen"
    public let identifier = "SpareNativePlugin"
    public let jsName = "SpareNative"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "shareFile", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readKey", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "writeKey", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "removeKey", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "biometryInfo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "authenticate", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setPrivacyScreen", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "storageInfo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "writeWidgetData", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "detectBarcodes", returnType: CAPPluginReturnPromise)
    ]
    private let ioQueue = DispatchQueue(label: "spare.storage")

    // MARK: storage
    private func dataDir() throws -> URL {
        let base = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
        let dir = base.appendingPathComponent("SpareData", isDirectory: true)
        if !FileManager.default.fileExists(atPath: dir.path) {
            try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true,
                                                    attributes: [.protectionKey: FileProtectionType.complete])
        }
        return dir
    }
    private func fileURL(_ key: String) throws -> URL {
        let safe = key.unicodeScalars.map { CharacterSet.alphanumerics.contains($0) || $0 == "-" || $0 == "_" ? String($0) : "_" }.joined()
        guard !safe.isEmpty, safe.count <= 120 else { throw NSError(domain: "spare", code: 1) }
        return try dataDir().appendingPathComponent(safe + ".json")
    }

    @objc func readKey(_ call: CAPPluginCall) {
        guard let key = call.getString("key") else { call.reject("key required"); return }
        ioQueue.async {
            do {
                let url = try self.fileURL(key)
                guard FileManager.default.fileExists(atPath: url.path) else { call.resolve(["exists": false]); return }
                do {
                    let data = try Data(contentsOf: url)
                    call.resolve(["exists": true, "value": String(decoding: data, as: UTF8.self)])
                } catch {
                    // File exists but can't be read: almost always because the device is locked (Data Protection).
                    call.reject("locked: protected data unavailable", "locked")
                }
            } catch { call.reject("storage error: \(error.localizedDescription)", "storage") }
        }
    }

    // Widgets: write the display-ready summary into the shared App Group, then ask WidgetKit to refresh.
    // If the App Group isn't available (e.g. a sideloader removed it), skip silently; the widget shows "Open Spare to refresh".
    @objc func writeWidgetData(_ call: CAPPluginCall) {
        let json = call.getString("json") ?? ""
        guard !json.isEmpty, let data = json.data(using: .utf8) else { call.reject("no data"); return }
        guard let dir = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: "group.com.setongames.spare") else {
            call.resolve(["ok": false, "group": false]); return
        }
        do {
            try data.write(to: dir.appendingPathComponent("widget.json"), options: [.atomic])
            if #available(iOS 14.0, *) { WidgetCenter.shared.reloadAllTimelines() }
            call.resolve(["ok": true, "group": true])
        } catch {
            call.resolve(["ok": false, "group": true, "error": error.localizedDescription])
        }
    }

    // Barcodes: Apple Vision, fully on device. Returns EAN/UPC payloads only.
    @objc func detectBarcodes(_ call: CAPPluginCall) {
        var b64 = call.getString("image") ?? ""
        if let comma = b64.firstIndex(of: ",") { b64 = String(b64[b64.index(after: comma)...]) }
        guard let data = Data(base64Encoded: b64), let img = UIImage(data: data), let cg = img.cgImage else { call.reject("bad image"); return }
        DispatchQueue.global(qos: .userInitiated).async {
            let req = VNDetectBarcodesRequest()
            req.symbologies = [.ean13, .ean8, .upce]
            let handler = VNImageRequestHandler(cgImage: cg, options: [:])
            do {
                try handler.perform([req])
                let codes: [[String: Any]] = (req.results ?? []).compactMap { obs in
                    guard let v = obs.payloadStringValue else { return nil }
                    return ["value": v, "symbology": obs.symbology.rawValue, "confidence": obs.confidence]
                }
                call.resolve(["ok": true, "codes": codes])
            } catch {
                call.resolve(["ok": false, "codes": [], "error": error.localizedDescription])
            }
        }
    }

    @objc func writeKey(_ call: CAPPluginCall) {
        guard let key = call.getString("key"), let value = call.getString("value") else { call.reject("key and value required"); return }
        ioQueue.async {
            do {
                let url = try self.fileURL(key)
                try Data(value.utf8).write(to: url, options: [.atomic, .completeFileProtection])
                call.resolve(["ok": true])
            } catch {
                call.reject("locked or storage error: \(error.localizedDescription)", "locked")
            }
        }
    }

    @objc func removeKey(_ call: CAPPluginCall) {
        guard let key = call.getString("key") else { call.reject("key required"); return }
        ioQueue.async {
            do {
                let url = try self.fileURL(key)
                if FileManager.default.fileExists(atPath: url.path) { try FileManager.default.removeItem(at: url) }
                call.resolve(["ok": true])
            } catch { call.reject("storage error", "storage") }
        }
    }

    @objc func storageInfo(_ call: CAPPluginCall) {
        ioQueue.async {
            var out: [String: Any] = ["protection": "complete"]
            if let dir = try? self.dataDir(), let files = try? FileManager.default.contentsOfDirectory(atPath: dir.path) {
                out["files"] = files
                if let f = files.first, let attrs = try? FileManager.default.attributesOfItem(atPath: dir.appendingPathComponent(f).path) {
                    out["firstFileProtection"] = (attrs[.protectionKey] as? FileProtectionType)?.rawValue ?? "unknown"
                }
            }
            call.resolve(out)
        }
    }

    // MARK: app lock
    @objc func biometryInfo(_ call: CAPPluginCall) {
        let ctx = LAContext()
        var err: NSError?
        let canBio = ctx.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &err)
        let canAny = LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: nil)
        var type = "none"
        if canBio {
            switch ctx.biometryType {
            case .faceID: type = "faceID"
            case .touchID: type = "touchID"
            default:
                if #available(iOS 17.0, *), ctx.biometryType == .opticID { type = "opticID" }
            }
        }
        call.resolve(["available": canAny, "biometry": type])
    }

    @objc func authenticate(_ call: CAPPluginCall) {
        let reason = call.getString("reason") ?? "Unlock Spare"
        let ctx = LAContext()
        ctx.localizedCancelTitle = "Cancel"
        // .deviceOwnerAuthentication = Face ID / Touch ID with automatic fallback to the device passcode.
        ctx.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: reason) { success, error in
            call.resolve(["success": success, "error": error.map { ($0 as NSError).code } ?? 0])
        }
    }

    @objc func setPrivacyScreen(_ call: CAPPluginCall) {
        UserDefaults.standard.set(call.getBool("enabled") ?? false, forKey: SpareNativePlugin.privacyScreenKey)
        call.resolve(["ok": true])
    }

    // MARK: share
    @objc func shareFile(_ call: CAPPluginCall) {
        let rawName = call.getString("filename") ?? "spare-file.txt"
        let name = (rawName as NSString).lastPathComponent.isEmpty ? "spare-file.txt" : (rawName as NSString).lastPathComponent
        let text = call.getString("data") ?? ""
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(name)
        do {
            try Data(text.utf8).write(to: url, options: [.atomic, .completeFileProtection])
        } catch {
            call.reject("Could not write the file")
            return
        }
        DispatchQueue.main.async {
            guard let vc = self.bridge?.viewController else {
                call.reject("No view to present from")
                return
            }
            let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            if let pop = sheet.popoverPresentationController {
                pop.sourceView = vc.view
                pop.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.maxY - 80, width: 1, height: 1)
                pop.permittedArrowDirections = []
            }
            sheet.completionWithItemsHandler = { _, completed, _, _ in
                try? FileManager.default.removeItem(at: url)
                call.resolve(["completed": completed])
            }
            vc.present(sheet, animated: true)
        }
    }
}
