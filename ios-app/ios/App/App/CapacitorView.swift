import SwiftUI
import UIKit
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        SpareBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// Registers Spare's small native helper plugin.
class SpareBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(SpareNativePlugin())
    }
}

/// `SpareNative.shareFile({ filename, data })`: writes a text file (backup JSON, CSV) to a temp folder and
/// opens the iOS share sheet so it can be saved to Files, AirDropped or mailed.
@objc(SpareNativePlugin)
public class SpareNativePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "SpareNativePlugin"
    public let jsName = "SpareNative"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "shareFile", returnType: CAPPluginReturnPromise)
    ]

    @objc func shareFile(_ call: CAPPluginCall) {
        let rawName = call.getString("filename") ?? "spare-file.txt"
        let name = (rawName as NSString).lastPathComponent.isEmpty ? "spare-file.txt" : (rawName as NSString).lastPathComponent
        let text = call.getString("data") ?? ""
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(name)
        do {
            try text.write(to: url, atomically: true, encoding: .utf8)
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
            }
            sheet.completionWithItemsHandler = { _, completed, _, _ in
                call.resolve(["completed": completed])
            }
            vc.present(sheet, animated: true)
        }
    }
}
