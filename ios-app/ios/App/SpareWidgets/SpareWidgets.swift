import WidgetKit
import SwiftUI

// Spare widgets. The app writes a display-ready widget.json into the App Group
// group.com.setongames.spare (amounts already formatted, "•••" when hidden).
// Without the group or the file (first run, or a sideloader removed the group) every widget says "Open Spare to refresh".

let spareGroup = "group.com.setongames.spare"

struct WBill: Codable { var name: String; var due: String; var amount: String }
struct WItem: Codable { var name: String; var price: String }
struct WGrocery: Codable { var listId: String; var title: String; var date: String; var count: Int; var total: String; var unpriced: Int?; var items: [WItem] }
struct WData: Codable {
    var v: Int?; var updated: String?; var hidden: Bool?
    var title: String; var left: String; var over: Bool?; var spentPct: Int?
    var spent: String?; var income: String?; var bills: [WBill]?; var grocery: WGrocery?
    // Colour palette chosen in the app (hex). Missing in data written by older versions: fall back to Spare green.
    var accentLight: String?; var accentDark: String?; var brightLight: String?; var brightDark: String?
}

enum SpareStoreReader {
    static func load() -> WData? {
        guard let dir = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: spareGroup),
              let data = try? Data(contentsOf: dir.appendingPathComponent("widget.json")) else { return nil }
        return try? JSONDecoder().decode(WData.self, from: data)
    }
}

struct SpareEntry: TimelineEntry { let date: Date; let data: WData? }

struct SpareProvider: TimelineProvider {
    func placeholder(in context: Context) -> SpareEntry { SpareEntry(date: Date(), data: SpareProvider.sample) }
    func getSnapshot(in context: Context, completion: @escaping (SpareEntry) -> Void) {
        completion(SpareEntry(date: Date(), data: SpareStoreReader.load() ?? (context.isPreview ? SpareProvider.sample : nil)))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<SpareEntry>) -> Void) {
        let e = SpareEntry(date: Date(), data: SpareStoreReader.load())
        completion(Timeline(entries: [e], policy: .after(Date().addingTimeInterval(30 * 60))))
    }
    static let sample = WData(v: 1, updated: nil, hidden: false, title: "Left this month", left: "$1,240.00", over: false, spentPct: 62,
                              spent: "$2,010.00", income: "$3,250.00",
                              bills: [WBill(name: "Rent", due: "Dec 15", amount: "$1,500.00"), WBill(name: "Phone", due: "Dec 18", amount: "$65.00")],
                              grocery: WGrocery(listId: "", title: "Grocery list", date: "Dec 10", count: 3, total: "$18.45", unpriced: 0,
                                                items: [WItem(name: "Bananas", price: "$1.52"), WItem(name: "Milk 4 L", price: "$6.49")]))
}

let spareGreen = Color(red: 0.20, green: 0.78, blue: 0.35)

func spareHexColor(_ hex: String?) -> Color? {
    guard var h = hex?.trimmingCharacters(in: .whitespaces), !h.isEmpty else { return nil }
    if h.hasPrefix("#") { h.removeFirst() }
    guard h.count == 6, let v = UInt32(h, radix: 16) else { return nil }
    return Color(red: Double((v >> 16) & 0xFF) / 255, green: Double((v >> 8) & 0xFF) / 255, blue: Double(v & 0xFF) / 255)
}

/// Palette accent for widget fills; Spare green when the app has not written a palette yet.
func spareAccent(_ d: WData?, dark: Bool, bright: Bool = false) -> Color {
    let hex = bright ? (dark ? d?.brightDark : d?.brightLight) : (dark ? d?.accentDark : d?.accentLight)
    return spareHexColor(hex) ?? (bright ? (spareHexColor(dark ? d?.accentDark : d?.accentLight) ?? spareGreen) : spareGreen)
}
let spareRed = Color(red: 1.0, green: 0.27, blue: 0.23)

extension View {
    @ViewBuilder func spareBackground() -> some View {
        if #available(iOS 17.0, *) { self.containerBackground(.fill.tertiary, for: .widget) } else { self.padding().background(Color(.systemBackground)) }
    }
}

struct RefreshView: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("Spare").font(.headline)
            Text("Open Spare to refresh").font(.caption).foregroundColor(.secondary)
        }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
}

struct SpendBar: View {
    let pct: Int
    var data: WData? = nil
    @Environment(\.colorScheme) var colorScheme
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(Color.secondary.opacity(0.25))
                Capsule().fill(pct > 100 ? spareRed : spareAccent(data, dark: colorScheme == .dark, bright: true)).frame(width: g.size.width * CGFloat(min(pct, 100)) / 100)
            }
        }.frame(height: 6)
    }
}

struct SummaryView: View {
    @Environment(\.widgetFamily) var family
    let entry: SpareEntry
    var body: some View {
        if let d = entry.data {
            switch family {
            case .accessoryCircular:
                Gauge(value: Double(min(d.spentPct ?? 0, 100)), in: 0...100) { Text("Spent") } currentValueLabel: { Text("\(d.spentPct ?? 0)%") }
                    .gaugeStyle(.accessoryCircularCapacity)
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 1) {
                    Text(d.title).font(.caption2)
                    Text(d.left).font(.headline).widgetAccentable()
                    Text("\(d.spentPct ?? 0)% spent").font(.caption2)
                }
            case .systemMedium:
                HStack(alignment: .top, spacing: 14) {
                    leftBlock(d)
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Next bills").font(.caption).foregroundColor(.secondary)
                        if let bills = d.bills, !bills.isEmpty {
                            ForEach(Array(bills.prefix(2).enumerated()), id: \.offset) { _, b in
                                VStack(alignment: .leading, spacing: 0) {
                                    Text(b.name).font(.subheadline).lineLimit(1)
                                    Text("\(b.due) · \(b.amount)").font(.caption).foregroundColor(.secondary).lineLimit(1)
                                }
                            }
                        } else { Text("No bills due").font(.caption).foregroundColor(.secondary) }
                    }.frame(maxWidth: .infinity, alignment: .leading)
                }
            default:
                leftBlock(d)
            }
        } else {
            if family == .accessoryCircular { Text("Spare").font(.caption2) }
            else if family == .accessoryRectangular { Text("Open Spare to refresh").font(.caption2) }
            else { RefreshView() }
        }
    }
    func leftBlock(_ d: WData) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(d.title).font(.caption).foregroundColor(.secondary)
            Text(d.left).font(.title2.weight(.bold)).foregroundColor((d.over ?? false) ? spareRed : .primary).minimumScaleFactor(0.5).lineLimit(1)
            Spacer(minLength: 0)
            SpendBar(pct: d.spentPct ?? 0, data: d)
            Text("\(d.spentPct ?? 0)% of income spent").font(.caption2).foregroundColor(.secondary)
        }.frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct GroceryView: View {
    @Environment(\.widgetFamily) var family
    let entry: SpareEntry
    @Environment(\.colorScheme) var colorScheme
    func link(_ action: String) -> URL {
        let id = entry.data?.grocery?.listId ?? ""
        return URL(string: "spare://grocery/\(action)" + (id.isEmpty ? "" : "?list=\(id)"))!
    }
    var body: some View {
        let g = entry.data?.grocery
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text(g?.title ?? "Groceries").font(.caption).foregroundColor(.secondary).lineLimit(1)
                Spacer()
                if let g = g { Text("\(g.count)").font(.caption2).foregroundColor(.secondary) }
            }
            if let g = g {
                Text(g.total).font(.title3.weight(.bold)).lineLimit(1).minimumScaleFactor(0.5)
                ForEach(Array(g.items.prefix(family == .systemMedium ? 3 : 2).enumerated()), id: \.offset) { _, it in
                    HStack { Text(it.name).font(.caption).lineLimit(1); Spacer(); Text(it.price).font(.caption2).foregroundColor(.secondary) }
                }
            } else {
                Text(entry.data == nil ? "Open Spare to refresh" : "No grocery list yet").font(.caption).foregroundColor(.secondary)
            }
            Spacer(minLength: 0)
            if family == .systemMedium {
                HStack(spacing: 8) {
                    Link(destination: link("add")) { Label("Add", systemImage: "plus").font(.caption.weight(.semibold)).frame(maxWidth: .infinity).padding(.vertical, 6).background(Capsule().fill(spareAccent(entry.data, dark: colorScheme == .dark, bright: true).opacity(0.25))) }
                    Link(destination: link("photo")) { Label("Photo", systemImage: "camera").font(.caption.weight(.semibold)).frame(maxWidth: .infinity).padding(.vertical, 6).background(Capsule().fill(spareAccent(entry.data, dark: colorScheme == .dark, bright: true).opacity(0.25))) }
                }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .widgetURL(family == .systemMedium ? URL(string: "spare://grocery") : link("add"))
    }
}

struct SpareSummaryWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "SpareSummary", provider: SpareProvider()) { entry in
            SummaryView(entry: entry).spareBackground().widgetURL(URL(string: "spare://home"))
        }
        .configurationDisplayName("Left this month")
        .description("What's left this month, how much you've spent, and your next bills.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular])
    }
}

struct SpareGroceryWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "SpareGrocery", provider: SpareProvider()) { entry in
            GroceryView(entry: entry).spareBackground()
        }
        .configurationDisplayName("Grocery list")
        .description("Your latest grocery list total, with Add and Photo buttons.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

@main
struct SpareWidgetsBundle: WidgetBundle {
    var body: some Widget {
        SpareSummaryWidget()
        SpareGroceryWidget()
    }
}
