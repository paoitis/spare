import SwiftUI
import UIKit
import Capacitor
import LocalAuthentication
import Vision
import VisionKit
import CoreImage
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
        CAPPluginMethod(name: "detectBarcodes", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "recognizeReceipt", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scanReceipt", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAppearance", returnType: CAPPluginReturnPromise)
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

    // Appearance: Settings > Appearance > Light / Dark / Automatic. Overrides the window's interface style so the
    // status bar text, keyboard and system controls match the chosen look. "auto" follows the device again.
    @objc func setAppearance(_ call: CAPPluginCall) {
        let mode = call.getString("mode") ?? "auto"
        DispatchQueue.main.async {
            let style: UIUserInterfaceStyle = mode == "dark" ? .dark : mode == "light" ? .light : .unspecified
            let windows = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.flatMap { $0.windows }
            windows.forEach { $0.overrideUserInterfaceStyle = style }
            call.resolve(["ok": true, "mode": mode])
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


// MARK: - Receipts: Apple's document camera + Vision text recognition, all on the device

/// Finds a receipt in a photo, flattens it, and reads it line by line with Vision (accurate mode, language correction on).
enum ReceiptVision {
    typealias Row = [String: Any]

    // Words that appear on Canadian receipts, so language correction does not "fix" them into other words.
    static let customWords = ["Superstore", "Walmart", "Costco", "Loblaws", "Sobeys", "Safeway", "Shoppers", "Dollarama", "FreshCo",
                              "Hortons", "Optimum", "Subtotal", "Mastercard", "Interac", "Visa", "Debit", "GST", "HST", "PST", "TPS", "TVQ"]

    /// A copy of the image with its orientation applied, no larger than `maxSide` on the long edge.
    static func upright(_ image: UIImage, maxSide: CGFloat = 3600) -> CGImage? {
        let longest = max(image.size.width, image.size.height)
        if image.imageOrientation == .up, longest <= maxSide, let cg = image.cgImage { return cg }
        let k = longest > maxSide ? maxSide / longest : 1
        let size = CGSize(width: max(1, (image.size.width * k).rounded()), height: max(1, (image.size.height * k).rounded()))
        let format = UIGraphicsImageRendererFormat.default()
        format.scale = 1
        format.opaque = true
        let renderer = UIGraphicsImageRenderer(size: size, format: format)
        let out = renderer.image { _ in image.draw(in: CGRect(origin: .zero, size: size)) }
        return out.cgImage
    }

    /// Document segmentation + perspective correction. Returns the original image (and false) when nothing convincing is found.
    static func flattened(_ cg: CGImage) -> (image: CGImage, found: Bool) {
        let request = VNDetectDocumentSegmentationRequest()
        let handler = VNImageRequestHandler(cgImage: cg, options: [:])
        do { try handler.perform([request]) } catch { return (cg, false) }
        guard let obs = (request.results ?? []).first, obs.confidence > 0.6 else { return (cg, false) }
        let box = obs.boundingBox
        let areaFraction = box.width * box.height
        if areaFraction < 0.04 || areaFraction > 0.97 { return (cg, false) }
        let w = CGFloat(cg.width), h = CGFloat(cg.height)
        func pt(_ p: CGPoint) -> CIVector { CIVector(x: p.x * w, y: p.y * h) }      // Vision and Core Image both start at the bottom left
        guard let filter = CIFilter(name: "CIPerspectiveCorrection") else { return (cg, false) }
        filter.setValue(CIImage(cgImage: cg), forKey: kCIInputImageKey)
        filter.setValue(pt(obs.topLeft), forKey: "inputTopLeft")
        filter.setValue(pt(obs.topRight), forKey: "inputTopRight")
        filter.setValue(pt(obs.bottomLeft), forKey: "inputBottomLeft")
        filter.setValue(pt(obs.bottomRight), forKey: "inputBottomRight")
        guard let out = filter.outputImage, out.extent.width >= 300, out.extent.height >= 300,
              let result = CIContext(options: nil).createCGImage(out, from: out.extent) else { return (cg, false) }
        return (result, true)
    }

    /// Text lines, top to bottom. Pieces on the same baseline (a label and its price) are joined left to right.
    static func recognize(_ cg: CGImage, orientation: CGImagePropertyOrientation = .up) -> [Row] {
        let request = VNRecognizeTextRequest()
        request.recognitionLevel = .accurate
        request.usesLanguageCorrection = true
        request.customWords = customWords
        // Prefer Canadian English / French; Vision only lists the languages this iOS version supports.
        let supported = (try? request.supportedRecognitionLanguages()) ?? []
        let wanted = ["en-CA", "fr-CA", "en-US", "fr-FR"].filter { supported.contains($0) }
        if !wanted.isEmpty { request.recognitionLanguages = wanted }
        let handler = VNImageRequestHandler(cgImage: cg, orientation: orientation, options: [:])
        do { try handler.perform([request]) } catch { return [] }
        struct Piece { var text: String; var conf: Float; var midY: CGFloat; var minX: CGFloat; var height: CGFloat }
        var pieces: [Piece] = []
        for o in (request.results ?? []) {
            guard let top = o.topCandidates(1).first else { continue }
            let t = top.string.trimmingCharacters(in: .whitespacesAndNewlines)
            if t.isEmpty { continue }
            pieces.append(Piece(text: t, conf: top.confidence, midY: o.boundingBox.midY, minX: o.boundingBox.minX, height: o.boundingBox.height))
        }
        pieces.sort { $0.midY > $1.midY }
        var rows: [[Piece]] = []
        for p in pieces {
            if var last = rows.last, let first = last.first, abs(first.midY - p.midY) < 0.6 * max(first.height, p.height) {
                last.append(p)
                rows[rows.count - 1] = last
            } else {
                rows.append([p])
            }
        }
        return rows.map { row in
            let ordered = row.sorted { $0.minX < $1.minX }
            let conf = ordered.map { Double($0.conf) }.reduce(0, +) / Double(max(1, ordered.count))
            return ["text": ordered.map { $0.text }.joined(separator: "  "), "conf": conf] as Row
        }
    }

    static func score(_ rows: [Row]) -> Double {
        rows.reduce(0.0) { acc, r in acc + Double((r["text"] as? String ?? "").count) * (r["conf"] as? Double ?? 0) }
    }
    static func mentionsTotal(_ rows: [Row]) -> Bool {
        rows.contains { (($0["text"] as? String) ?? "").lowercased().contains("total") }
    }

    /// Reads one receipt photo. `segment` = look for the paper first (not needed for pages from the document camera).
    static func read(_ cg: CGImage, segment: Bool) -> (rows: [Row], image: CGImage, cropped: Bool) {
        var image = cg
        var cropped = false
        if segment {
            let f = flattened(cg)
            image = f.image
            cropped = f.found
        }
        var rows = recognize(image)
        // The detected paper can cut off part of a long receipt: if it looks incomplete, read the whole photo too.
        if cropped && (rows.count < 8 || !mentionsTotal(rows)) {
            let whole = recognize(cg)
            if score(whole) > score(rows) { rows = whole; image = cg; cropped = false }
        }
        // Photographed sideways or upside down: try the other directions when almost nothing was read.
        if score(rows) < 400 {
            for o in [CGImagePropertyOrientation.right, .left, .down] {
                let r = recognize(image, orientation: o)
                if score(r) > max(400, score(rows) * 1.5) { rows = r }
            }
        }
        return (rows, image, cropped)
    }

    /// Small JPEG (as a data URL) for the confirm screen.
    static func previewJPEG(_ cg: CGImage, maxSide: CGFloat = 1000) -> String {
        let img = UIImage(cgImage: cg)
        let longest = max(img.size.width, img.size.height)
        let k = longest > maxSide ? maxSide / longest : 1
        let size = CGSize(width: max(1, (img.size.width * k).rounded()), height: max(1, (img.size.height * k).rounded()))
        let format = UIGraphicsImageRendererFormat.default()
        format.scale = 1
        format.opaque = true
        let data = UIGraphicsImageRenderer(size: size, format: format).jpegData(withCompressionQuality: 0.7) { _ in
            img.draw(in: CGRect(origin: .zero, size: size))
        }
        return "data:image/jpeg;base64," + data.base64EncodedString()
    }
}

/// Presents Apple's document camera (finds the page, flattens it) and returns what Vision read from it.
final class ReceiptCameraDelegate: NSObject, VNDocumentCameraViewControllerDelegate {
    static var current: ReceiptCameraDelegate?
    private let call: CAPPluginCall
    init(call: CAPPluginCall) { self.call = call }

    func documentCameraViewControllerDidCancel(_ controller: VNDocumentCameraViewController) {
        controller.dismiss(animated: true) {
            self.call.resolve(["ok": true, "cancelled": true])
            ReceiptCameraDelegate.current = nil
        }
    }

    func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFailWithError error: Error) {
        controller.dismiss(animated: true) {
            self.call.resolve(["ok": false, "error": error.localizedDescription])
            ReceiptCameraDelegate.current = nil
        }
    }

    func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFinishWith scan: VNDocumentCameraScan) {
        controller.dismiss(animated: true)
        let count = min(scan.pageCount, 6)
        var pages: [UIImage] = []
        for i in 0..<count { pages.append(scan.imageOfPage(at: i)) }
        DispatchQueue.global(qos: .userInitiated).async {
            var rows: [ReceiptVision.Row] = []
            var preview = ""
            for (i, page) in pages.enumerated() {
                guard let cg = ReceiptVision.upright(page) else { continue }
                let r = ReceiptVision.read(cg, segment: false)
                rows.append(contentsOf: r.rows)
                if i == 0 { preview = ReceiptVision.previewJPEG(r.image) }
            }
            self.call.resolve(["ok": true, "lines": rows, "image": preview, "pages": count])
            ReceiptCameraDelegate.current = nil
        }
    }
}

extension SpareNativePlugin {
    /// A picked photo: find the receipt, flatten it, read it with Vision.
    @objc func recognizeReceipt(_ call: CAPPluginCall) {
        var b64 = call.getString("image") ?? ""
        if let comma = b64.firstIndex(of: ",") { b64 = String(b64[b64.index(after: comma)...]) }
        guard let data = Data(base64Encoded: b64), let img = UIImage(data: data) else { call.reject("bad image"); return }
        DispatchQueue.global(qos: .userInitiated).async {
            guard let cg = ReceiptVision.upright(img) else { call.resolve(["ok": false, "error": "unreadable image"]); return }
            let r = ReceiptVision.read(cg, segment: true)
            call.resolve(["ok": true, "lines": r.rows, "image": ReceiptVision.previewJPEG(r.image), "cropped": r.cropped])
        }
    }

    /// A new scan: the document camera.
    @objc func scanReceipt(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard VNDocumentCameraViewController.isSupported, let host = self.bridge?.viewController else {
                call.resolve(["ok": false, "unsupported": true])
                return
            }
            let delegate = ReceiptCameraDelegate(call: call)
            ReceiptCameraDelegate.current = delegate
            let camera = VNDocumentCameraViewController()
            camera.delegate = delegate
            host.present(camera, animated: true)
        }
    }
}
