/* Spare - suggested grocery prices for a scanned barcode.
   Order of preference: (1) what you paid before for the same barcode (same store/chain first, then any store),
   (2) Open Prices (prices.openfoodfacts.org, crowdsourced shelf prices, ODbL), same chain / nearby / most recent first.
   Nothing here is ever applied silently: the app shows it as an estimate with its source, date and store.
   No retailer website or private store API is used. */
(function (root) {
  "use strict";
  const OP_BASE = "https://prices.openfoodfacts.org";

  /* ---- chain names (from the STORE field and from reverse-geocoded / Open Prices place names) ---- */
  // Order matters: the first chain whose pattern matches wins (longer, more specific names first).
  const CHAINS = [
    { id: "rcss", name: "Real Canadian Superstore", re: /\b(real canadian super ?store|rcss|real cdn superstore)\b/ },
    { id: "atlantic-superstore", name: "Atlantic Superstore", re: /\batlantic super ?store\b/ },
    { id: "rcss", name: "Real Canadian Superstore", re: /\bsuper ?store\b/ },
    { id: "nofrills", name: "No Frills", re: /\bno ?frills\b/ },
    { id: "walmart", name: "Walmart", re: /\bwal ?mart\b/ },
    { id: "costco", name: "Costco", re: /\bcostco\b/ },
    { id: "saveonfoods", name: "Save-On-Foods", re: /\bsave ?on ?foods?\b|\bsave on\b/ },
    { id: "safeway", name: "Safeway", re: /\bsafeway\b/ },
    { id: "sobeys", name: "Sobeys", re: /\bsobeys?\b/ },
    { id: "freshco", name: "FreshCo", re: /\bfresh ?co\b/ },
    { id: "foodbasics", name: "Food Basics", re: /\bfood basics\b/ },
    { id: "superc", name: "Super C", re: /\bsuper c\b/ },
    { id: "metro", name: "Metro", re: /\bmetro\b/ },
    { id: "iga", name: "IGA", re: /\biga\b/ },
    { id: "loblaws", name: "Loblaws", re: /\bloblaws?\b/ },
    { id: "zehrs", name: "Zehrs", re: /\bzehrs\b/ },
    { id: "fortinos", name: "Fortinos", re: /\bfortinos\b/ },
    { id: "valumart", name: "Valu-mart", re: /\bvalu ?mart\b/ },
    { id: "independent", name: "Your Independent Grocer", re: /\b(your )?independent grocer\b/ },
    { id: "maxi", name: "Maxi", re: /\bmaxi\b/ },
    { id: "provigo", name: "Provigo", re: /\bprovigo\b/ },
    { id: "coop", name: "Co-op", re: /\bco ?op\b|\bcooperative\b/ },
    { id: "gianttiger", name: "Giant Tiger", re: /\bgiant tiger\b/ },
    { id: "tandt", name: "T&T Supermarket", re: /\bt ?& ?t\b|\bt and t\b/ },
    { id: "londondrugs", name: "London Drugs", re: /\blondon drugs\b/ },
    { id: "shoppers", name: "Shoppers Drug Mart", re: /\bshoppers drug mart\b|\bpharmaprix\b/ },
    { id: "dollarama", name: "Dollarama", re: /\bdollarama\b/ },
    { id: "wholefoods", name: "Whole Foods", re: /\bwhole foods\b/ },
    { id: "farmboy", name: "Farm Boy", re: /\bfarm boy\b/ }
  ];
  function normText(s) {
    let t = String(s == null ? "" : s).toLowerCase();
    try { t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return t.replace(/['’`]/g, "").replace(/[^a-z0-9&]+/g, " ").trim();
  }
  // "Walmart Supercentre #3114 - Seton" -> { id: "walmart", name: "Walmart" }; unknown names -> null.
  function chainFromText(text) {
    const t = normText(text);
    if (!t) return null;
    for (let i = 0; i < CHAINS.length; i++) if (CHAINS[i].re.test(t)) return { id: CHAINS[i].id, name: CHAINS[i].name };
    return null;
  }
  function sameStoreText(a, b) { const x = normText(a), y = normText(b); return !!x && x === y; }

  /* ---- barcodes ---- */
  // UPC-A (12), EAN-13 and Open Prices' zero-padded form are all the same product.
  function barcodeKey(code) { return String(code || "").replace(/\D/g, "").replace(/^0+/, ""); }
  function sameBarcode(a, b) { const x = barcodeKey(a); return !!x && x === barcodeKey(b); }

  /* ---- helpers ---- */
  function validPrice(n) { return typeof n === "number" && isFinite(n) && n > 0 && n < 10000; }
  function isoDate(s) { return /^\d{4}-\d{2}-\d{2}/.test(String(s || "")) ? String(s).slice(0, 10) : ""; }
  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371, rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }
  function monthsBetween(iso, now) {
    const d = new Date(iso + "T12:00:00"); if (isNaN(d)) return null;
    const n = now instanceof Date ? now : new Date();
    return (n.getFullYear() - d.getFullYear()) * 12 + (n.getMonth() - d.getMonth());
  }

  /* ---- 1. your own history ---- */
  // trips: state.groceryTrips. ctx: { barcode, store, mode, unit, excludeItemId }
  // Items whose price was itself a suggestion are skipped: only prices you typed or read from a tag count as "what you paid".
  function historyCandidates(trips, ctx) {
    const out = [];
    (Array.isArray(trips) ? trips : []).forEach(function (t) {
      (t && t.items || []).forEach(function (i) {
        if (!i || i.id === ctx.excludeItemId || !sameBarcode(i.barcode, ctx.barcode)) return;
        const price = typeof i.price === "number" ? i.price : parseFloat(i.price);
        if (!validPrice(price) || i.priceSource === "suggested") return;
        if ((i.mode === "weight" ? "weight" : "qty") !== (ctx.mode === "weight" ? "weight" : "qty")) return;
        if (i.mode === "weight" && (i.unit || "kg") !== (ctx.unit || "kg")) return;
        const store = String(t.store || (i.loc && i.loc.name) || "").trim();
        const date = isoDate(i.loc && i.loc.at) || isoDate(t.date);
        out.push({ price: price, store: store, date: date, chain: chainFromText(store) });
      });
    });
    return out;
  }
  function byNewest(a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }
  // -> { source:"history", price, store, date, sameStore } | null
  function suggestFromHistory(trips, ctx) {
    const c = historyCandidates(trips, ctx).sort(byNewest);
    if (!c.length) return null;
    const myChain = chainFromText(ctx.store);
    const same = c.filter(function (x) {
      if (myChain && x.chain) return x.chain.id === myChain.id;
      return sameStoreText(x.store, ctx.store);
    });
    const pick = same[0] || c[0];
    return { source: "history", price: pick.price, store: pick.store, date: pick.date, sameStore: !!same[0], others: c.length - 1 };
  }

  /* ---- 2. Open Prices ---- */
  // Query: only the barcode (and CAD) leaves the device. A second query adds the chain name when the first page has no match.
  function openPricesUrl(barcode, opts) {
    const o = opts || {};
    const code = String(barcode || "").replace(/\D/g, "");
    let u = OP_BASE + "/api/v1/prices?product_code=" + encodeURIComponent(code) + "&currency=CAD&order_by=-date&size=" + (o.size || 50);
    if (o.chainQuery) u += "&location__osm_name__like=" + encodeURIComponent(o.chainQuery);
    return u;
  }
  // Open Prices answer -> compact, storable candidates. Uses only what the database says; skips per-kg/per-litre rows.
  function compactOpenPrices(json) {
    const items = json && Array.isArray(json.items) ? json.items : [];
    const out = [];
    items.forEach(function (i) {
      if (!i || i.currency !== "CAD" || !validPrice(i.price)) return;
      if (i.price_per && i.price_per !== "UNIT") return;
      const date = isoDate(i.date); if (!date) return;
      const loc = i.location || {};
      const name = String(loc.osm_brand || loc.osm_name || "").trim();
      const lat = typeof loc.osm_lat === "number" ? loc.osm_lat : null, lon = typeof loc.osm_lon === "number" ? loc.osm_lon : null;
      out.push({ id: Number(i.id) || 0, price: Math.round(i.price * 100) / 100, date: date, store: name.slice(0, 80),
        osmName: String(loc.osm_name || "").slice(0, 80), city: String(loc.osm_address_city || "").slice(0, 60),
        lat: lat, lon: lon, sale: !!i.price_is_discounted });
    });
    return out;
  }
  // Rank candidates. ctx: { store, loc: {lat, lon}|null, now }
  // tier 1 = same chain and near you; 2 = same chain; 3 = another store near you; 4 = another store.
  // Within a tier the most recent price wins. Prices older than 36 months are ignored.
  const NEAR_KM = 25, MAX_AGE_MONTHS = 36;
  function suggestFromOpenPrices(cands, ctx) {
    const list = Array.isArray(cands) ? cands : [];
    const my = chainFromText(ctx && ctx.store);
    const loc = ctx && ctx.loc && typeof ctx.loc.lat === "number" && typeof ctx.loc.lon === "number" ? ctx.loc : null;
    const ranked = [];
    list.forEach(function (c) {
      const age = monthsBetween(c.date, ctx && ctx.now);
      if (age != null && age > MAX_AGE_MONTHS) return;
      const ch = chainFromText(c.osmName || c.store);
      const chainMatch = !!(my && ch && ch.id === my.id);
      const km = loc && c.lat != null && c.lon != null ? haversineKm(loc.lat, loc.lon, c.lat, c.lon) : null;
      const near = km != null && km <= NEAR_KM;
      const tier = chainMatch ? (near ? 1 : 2) : (near ? 3 : 4);
      ranked.push({ c: c, tier: tier, chainMatch: chainMatch, km: km, age: age });
    });
    if (!ranked.length) return null;
    ranked.sort(function (a, b) { return a.tier - b.tier || byNewest(a.c, b.c); });
    const best = ranked[0], c = best.c;
    return { source: "openprices", price: c.price, store: c.store || c.osmName, city: c.city, date: c.date, id: c.id,
      chainMatch: best.chainMatch, nearKm: best.km == null ? null : Math.round(best.km), sale: c.sale, old: best.age != null && best.age > 12,
      tier: best.tier, others: ranked.length - 1 };
  }
  // What to ask Open Prices when the first page has no row for your chain (Open Prices matches part of the place name).
  function chainQueryTerm(chain) {
    if (!chain) return "";
    return { rcss: "Superstore", "atlantic-superstore": "Superstore", saveonfoods: "Save-On", independent: "Independent" }[chain.id] || chain.name;
  }
  function hasChainMatch(cands, store) {
    const my = chainFromText(store); if (!my) return false;
    return (cands || []).some(function (c) { const ch = chainFromText(c.osmName || c.store); return ch && ch.id === my.id; });
  }

  /* ---- wording ---- */
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function dateLabel(iso, withDay) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); if (!m) return "";
    return MONTHS[Number(m[2]) - 1] + (withDay ? " " + Number(m[3]) + "," : "") + " " + m[1];
  }
  function placeText(s) {
    const parts = [];
    if (s.store) parts.push(s.store);
    if (s.city) parts.push(s.city);
    return parts.join(", ");
  }
  // -> { line, detail } e.g. "$2.49 at Walmart, Calgary" / "Open Prices, Nov 2026"
  function describe(s, money) {
    const fmt = typeof money === "function" ? money : function (n) { return "$" + n.toFixed(2); };
    const place = placeText(s);
    if (s.source === "history") {
      return { line: fmt(s.price) + (place ? " at " + place : ""), detail: (s.sameStore ? "Last price you paid here" : "Last price you paid") + ", " + dateLabel(s.date, true) };
    }
    return { line: fmt(s.price) + (place ? " at " + place : ""), detail: "Open Prices, " + dateLabel(s.date, false) };
  }
  // Plain-text label saved with the item when the user accepts a suggestion (for the list and returns).
  function sourceNote(s) {
    const place = placeText(s);
    return (s.source === "history" ? "Your history" : "Open Prices") + (place ? " · " + place : "") + " · " + dateLabel(s.date, s.source === "history");
  }

  const api = { OP_BASE: OP_BASE, CHAINS: CHAINS, NEAR_KM: NEAR_KM, MAX_AGE_MONTHS: MAX_AGE_MONTHS,
    normText: normText, chainFromText: chainFromText, sameStoreText: sameStoreText, barcodeKey: barcodeKey, sameBarcode: sameBarcode,
    haversineKm: haversineKm, suggestFromHistory: suggestFromHistory, openPricesUrl: openPricesUrl, compactOpenPrices: compactOpenPrices,
    suggestFromOpenPrices: suggestFromOpenPrices, chainQueryTerm: chainQueryTerm, hasChainMatch: hasChainMatch, dateLabel: dateLabel, describe: describe, sourceNote: sourceNote };
  root.SparePrices = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
