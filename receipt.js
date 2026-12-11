/* Spare - receipt reader.
   Everything here runs on the device. Two halves:
   1) parse(): turns OCR lines into a merchant, a total, a date and the reasons behind them (pure; also run by the Node tests).
   2) prepare(): browser-only photo preparation (find the receipt in the frame, crop, straighten, flatten the light, upscale).
   It never invents a value: when it is not sure it leaves the field empty or marks it "Check this". */
(function (root) {
  "use strict";

  /* ---------- small helpers ---------- */
  function strip(s) {
    s = String(s == null ? "" : s);
    try { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) { return s; }
  }
  function cents(n) { return Math.round(n * 100); }
  function pad2(n) { return n < 10 ? "0" + n : String(n); }
  function iso(y, m, d) { return y + "-" + pad2(m) + "-" + pad2(d); }
  function dayNumber(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / 864e5); }
  function validYMD(y, m, d) {
    if (!(y >= 2000 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return false;
    const t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  }
  // Edit distance of `p` against the best matching substring of `t` (Sellers).
  function bestSubstringDistance(p, t) {
    const m = p.length, n = t.length;
    if (!m) return 0;
    let prev = new Array(m + 1), cur = new Array(m + 1), best = m;
    for (let i = 0; i <= m; i++) prev[i] = i;
    for (let j = 1; j <= n; j++) {
      cur[0] = 0;
      for (let i = 1; i <= m; i++) {
        const c = p.charCodeAt(i - 1) === t.charCodeAt(j - 1) ? 0 : 1;
        cur[i] = Math.min(prev[i] + 1, cur[i - 1] + 1, prev[i - 1] + c);
      }
      if (cur[m] < best) best = cur[m];
      const tmp = prev; prev = cur; cur = tmp;
    }
    return best;
  }
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = [], cur = [];
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      cur[0] = i;
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      const t = prev; prev = cur; cur = t;
    }
    return prev[n];
  }

  /* ---------- Canadian merchants ----------
     name = what is filled in; cat = category hint; aliases are matched after lower-casing, removing accents, apostrophes and hyphens.
     Aliases of 5 letters or fewer must match whole words exactly (so "IGA" never matches inside another word). */
  const MERCHANTS = [
    { name: "Real Canadian Superstore", cat: "Groceries", aliases: ["real canadian superstore", "real cdn superstore", "superstore"] },
    { name: "Walmart", cat: "Groceries", aliases: ["walmart supercentre", "walmart", "wal mart"] },
    { name: "Costco", cat: "Groceries", aliases: ["costco wholesale", "costco"] },
    { name: "No Frills", cat: "Groceries", aliases: ["no frills", "nofrills"] },
    { name: "Save-On-Foods", cat: "Groceries", aliases: ["save on foods", "saveonfoods"] },
    { name: "Sobeys", cat: "Groceries", aliases: ["sobeys"] },
    { name: "Safeway", cat: "Groceries", aliases: ["safeway"] },
    { name: "Calgary Co-op", cat: "Groceries", aliases: ["calgary co op", "calgary coop", "calgary co operative"] },
    { name: "Co-op", cat: "Groceries", aliases: ["co op", "coop", "co operative"] },
    { name: "T&T Supermarket", cat: "Groceries", aliases: ["t&t supermarket", "t and t supermarket", "t&t"] },
    { name: "Shoppers Drug Mart", cat: "Shopping", aliases: ["shoppers drug mart", "shoppers drugmart", "pharmaprix"] },
    { name: "London Drugs", cat: "Shopping", aliases: ["london drugs"] },
    { name: "Rexall", cat: "Shopping", aliases: ["rexall"] },
    { name: "Pharmasave", cat: "Shopping", aliases: ["pharmasave"] },
    { name: "Canadian Tire", cat: "Shopping", aliases: ["canadian tire"] },
    { name: "Home Depot", cat: "Shopping", aliases: ["the home depot", "home depot"] },
    { name: "Home Hardware", cat: "Shopping", aliases: ["home hardware"] },
    { name: "RONA", cat: "Shopping", aliases: ["rona"] },
    { name: "Lowe's", cat: "Shopping", aliases: ["lowes"] },
    { name: "Dollarama", cat: "Shopping", aliases: ["dollarama"] },
    { name: "Dollar Tree", cat: "Shopping", aliases: ["dollar tree"] },
    { name: "Loblaws", cat: "Groceries", aliases: ["loblaws", "loblaw"] },
    { name: "FreshCo", cat: "Groceries", aliases: ["freshco", "fresh co"] },
    { name: "Food Basics", cat: "Groceries", aliases: ["food basics"] },
    { name: "Zehrs", cat: "Groceries", aliases: ["zehrs"] },
    { name: "Fortinos", cat: "Groceries", aliases: ["fortinos"] },
    { name: "Independent Grocer", cat: "Groceries", aliases: ["your independent grocer", "independent grocer"] },
    { name: "Farm Boy", cat: "Groceries", aliases: ["farm boy"] },
    { name: "Whole Foods", cat: "Groceries", aliases: ["whole foods"] },
    { name: "IGA", cat: "Groceries", aliases: ["iga"] },
    { name: "Metro", cat: "Groceries", aliases: ["metro plus", "metro"] },
    { name: "Provigo", cat: "Groceries", aliases: ["provigo"] },
    { name: "Maxi", cat: "Groceries", aliases: ["maxi"] },
    { name: "Super C", cat: "Groceries", aliases: ["super c"] },
    { name: "Giant Tiger", cat: "Shopping", aliases: ["giant tiger"] },
    { name: "Winners", cat: "Shopping", aliases: ["winners"] },
    { name: "HomeSense", cat: "Shopping", aliases: ["homesense"] },
    { name: "Marshalls", cat: "Shopping", aliases: ["marshalls"] },
    { name: "Sport Chek", cat: "Shopping", aliases: ["sport chek", "sportchek"] },
    { name: "Mark's", cat: "Shopping", aliases: ["marks"] },
    { name: "Staples", cat: "Shopping", aliases: ["staples"] },
    { name: "Best Buy", cat: "Shopping", aliases: ["best buy", "bestbuy"] },
    { name: "IKEA", cat: "Shopping", aliases: ["ikea"] },
    { name: "Michaels", cat: "Shopping", aliases: ["michaels"] },
    { name: "Indigo", cat: "Shopping", aliases: ["indigo"] },
    { name: "Sephora", cat: "Shopping", aliases: ["sephora"] },
    { name: "LCBO", cat: "Groceries", aliases: ["lcbo"] },
    { name: "Tim Hortons", cat: "Eating Out", aliases: ["tim hortons", "tim horton"] },
    { name: "Starbucks", cat: "Eating Out", aliases: ["starbucks"] },
    { name: "McDonald's", cat: "Eating Out", aliases: ["mcdonalds", "mc donalds"] },
    { name: "A&W", cat: "Eating Out", aliases: ["a&w"] },
    { name: "Subway", cat: "Eating Out", aliases: ["subway"] },
    { name: "Wendy's", cat: "Eating Out", aliases: ["wendys"] },
    { name: "Burger King", cat: "Eating Out", aliases: ["burger king"] },
    { name: "Harvey's", cat: "Eating Out", aliases: ["harveys"] },
    { name: "Pizza Pizza", cat: "Eating Out", aliases: ["pizza pizza"] },
    { name: "Domino's", cat: "Eating Out", aliases: ["dominos"] },
    { name: "Second Cup", cat: "Eating Out", aliases: ["second cup"] },
    { name: "Petro-Canada", cat: "Fuel", aliases: ["petro canada", "petrocanada"] },
    { name: "Shell", cat: "Fuel", aliases: ["shell"] },
    { name: "Esso", cat: "Fuel", aliases: ["esso"] },
    { name: "Husky", cat: "Fuel", aliases: ["husky"] },
    { name: "Ultramar", cat: "Fuel", aliases: ["ultramar"] },
    { name: "Circle K", cat: "Fuel", aliases: ["circle k"] },
    { name: "7-Eleven", cat: "Other", aliases: ["7 eleven", "seven eleven"] },
    { name: "Cineplex", cat: "Other", aliases: ["cineplex"] }
  ];

  const MERCHANT_RE_SKIP = /\b(thank|merci|welcome|bienvenue|customer\s*copy|merchant\s*copy|copy|receipt|recu|invoice|facture|tel|phone|www|http|survey|store\s*#|gst|hst|pst|qst|tps|tvq|visa|mastercard|debit|credit|approved|terminal|sale|void|reprint|duplicate|cashier|caissier|member|points?|manager)\b/i;
  const ADDRESS_RE = /\b(\d{1,5}\s+\w+|st\b|street|ave|avenue|rd\b|road|blvd|boulevard|dr\b|drive|hwy|highway|trail|way\b|crescent|cres\b|rue|chemin|[A-Z]\d[A-Z]\s?\d[A-Z]\d)\b/i;

  /* ---------- merchant ---------- */
  function normLine(s) {
    return strip(s).toLowerCase().replace(/['’`]/g, "").replace(/\s*&\s*/g, "&").replace(/[^a-z0-9&]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function digitFix(s, oneAs) {
    return s.replace(/0/g, "o").replace(/1/g, oneAs).replace(/5/g, "s").replace(/8/g, "b");
  }
  function lineVariants(norm) {
    const out = [norm];
    if (/[a-z]/.test(norm) && /\d/.test(norm)) { out.push(digitFix(norm, "i")); out.push(digitFix(norm, "l")); }
    if (/rn|vv/.test(norm)) out.push(norm.replace(/rn/g, "m").replace(/vv/g, "w"));       // OCR reads m as rn, w as vv
    return out;
  }
  function aliasInfo(alias) {
    const n = normLine(alias);
    return { norm: n, squash: n.replace(/ /g, "") };
  }
  const BUILTIN = MERCHANTS.map(function (m) {
    return { name: m.name, cat: m.cat, user: false, aliases: m.aliases.map(aliasInfo) };
  });

  function matchAliasInLine(a, variants, lineStartsWithDigits) {
    // -> distance (0 = exact) or -1 for no match
    const len = a.squash.length;
    if (len < 2) return -1;
    if (len <= 5) {
      if (lineStartsWithDigits && !/^\d/.test(a.norm)) return -1;
      for (let v = 0; v < variants.length; v++) {
        const words = variants[v].split(" ");
        for (let i = 0; i < words.length; i++) {
          let joined = "";
          for (let j = i; j < Math.min(words.length, i + 4); j++) {
            joined += words[j];
            if (joined === a.squash) return 0;
            if (joined.length > a.squash.length) break;
          }
        }
      }
      return -1;
    }
    let best = 99;
    const maxD = len <= 9 ? 1 : len <= 14 ? 2 : 3;
    for (let v = 0; v < variants.length; v++) {
      const sq = variants[v].replace(/ /g, "");
      if (sq.length < len - maxD) continue;
      const d = bestSubstringDistance(a.squash, sq);
      // a one-letter slip in a short name inside a long garbled line is more likely noise than a store
      if (d > 0 && len / sq.length < 0.5) continue;
      if (d < best) best = d;
      if (best === 0) break;
    }
    return best <= maxD ? best : -1;
  }

  // lines: [{text, conf?}]; opts.known: user's own names (remembered merchants, grocery stores, followed stores).
  function findMerchant(lines, opts) {
    opts = opts || {};
    const dict = BUILTIN.slice();
    (opts.known || []).forEach(function (nm) {
      nm = String(nm || "").trim();
      if (nm.length < 3 || nm.length > 40) return;
      const a = aliasInfo(nm);
      if (a.squash.length < 3) return;
      dict.push({ name: nm, cat: "", user: true, aliases: [a] });
    });
    const top = Math.min(lines.length, 8);
    let best = null;
    function consider(entry, a, d, idx, zone) {
      const len = a.squash.length;
      const rel = len ? d / len : 1;
      const sc = (1 - rel) * 10 + Math.min(len, 24) / 24 + (entry.user ? 0.05 : 0) - (zone === "body" ? 3 : 0) - idx * 0.01;
      if (!best || sc > best.score) best = { entry: entry, alias: a, d: d, idx: idx, zone: zone, score: sc, len: len };
    }
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i].text;
      const norm = normLine(raw);
      if (norm.length < 2) continue;
      const zone = i < top ? "head" : "body";
      const variants = lineVariants(norm);
      const startsDigit = /^\d/.test(norm);
      for (let k = 0; k < dict.length; k++) {
        for (let q = 0; q < dict[k].aliases.length; q++) {
          const a = dict[k].aliases[q];
          if (zone === "body" && a.squash.length < 7) continue;       // footer text: only long, exact names
          const d = matchAliasInLine(a, variants, startsDigit);
          if (d < 0) continue;
          if (zone === "body" && d > 0) continue;
          consider(dict[k], a, d, i, zone);
        }
      }
    }
    if (best) {
      const rel = best.len ? best.d / best.len : 1;
      const conf = best.zone === "head" ? (rel <= 0.1 ? "high" : "medium") : "medium";
      return { name: best.entry.name, cat: best.entry.cat, conf: conf, source: best.entry.user ? "your places" : "known store", line: lines[best.idx].text };
    }
    // no known store: the first line that really looks like a name, else nothing
    for (let i = 0; i < Math.min(lines.length, 6); i++) {
      const t = lines[i].text.trim();
      // the name sits above the first item, price, store number or date; past that point it is body text
      if (amountsOn(t, true).length || /\b(sub\s*total|total|store|term|trans|qty|reg|@|cashier)\b/i.test(t) || dateCandidates(t).length) break;
      if (isNameLike(t, lines[i].conf)) return { name: tidyName(t), cat: "", conf: "low", source: "first line", line: t };
    }
    return { name: "", cat: "", conf: "none", source: "", line: "" };
  }
  function isNameLike(t, conf) {
    if (t.length < 4 || t.length > 40) return false;
    if (conf != null && conf < 70) return false;
    const letters = (t.match(/[A-Za-zÀ-ÿ]/g) || []).length;
    const digits = (t.match(/\d/g) || []).length;
    const other = t.replace(/[A-Za-zÀ-ÿ0-9\s]/g, "").length;
    const nonSpace = t.replace(/\s/g, "").length;
    if (letters < 4 || digits > 1) return false;
    if (letters / nonSpace < 0.85 || other > 3) return false;
    if (MERCHANT_RE_SKIP.test(t) || ADDRESS_RE.test(t)) return false;
    if (/\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}/.test(t)) return false;
    const words = t.split(/\s+/).filter(Boolean);
    const real = words.filter(function (w) { return w.replace(/[^A-Za-zÀ-ÿ]/g, "").length >= 3 && /[aeiouyàâéèêëîïôùûü]/i.test(w); });
    if (!real.length) return false;
    if (real.length < Math.ceil(words.length / 2)) return false;      // mostly fragments: "Ata Arn x"
    return true;
  }
  function tidyName(t) {
    return t.replace(/^[\s*#\-_=.]+|[\s*#\-_=.]+$/g, "").replace(/\s{2,}/g, " ").replace(/[A-Za-zÀ-ÿ']+/g, function (w) {
      return w.length > 1 && w === w.toUpperCase() ? w.charAt(0) + w.slice(1).toLowerCase() : w;
    });
  }

  /* ---------- amounts ---------- */
  const AMOUNT_RE = /(\d{1,3}(?:,\d{3})+|\d+)\s?[.,]\s?(\d{2})(?!\d)/g;
  function fixDigitsInNumbers(line) {
    // OCR reads 5.O0 / 1O.28 / l2.50: repair letters that sit inside a number
    return String(line).replace(/[\dOoIl|]{1,7}\s?[.,]\s?[\dOoIl|]{2}(?![\dA-Za-z])/g, function (tok) {
      if (!/\d/.test(tok)) return tok;
      return tok.replace(/[Oo]/g, "0").replace(/[Il|]/g, "1");
    });
  }
  // All money amounts on a line, with what we know about each one. Amounts that are part of a longer number, a date, a phone,
  // a percentage, a weight or a unit price are skipped, and an amount must end the line (a receipt's price column).
  function amountsOn(line, loose) {
    const s = fixDigitsInNumbers(line);
    const out = [];
    AMOUNT_RE.lastIndex = 0;
    let m;
    while ((m = AMOUNT_RE.exec(s))) {
      const start = m.index, end = m.index + m[0].length;
      const prev = start > 0 ? s.charAt(start - 1) : "";
      const next = end < s.length ? s.charAt(end) : "";
      if (/[\d.,\/]/.test(prev)) continue;
      if (prev === "-" && start > 1 && /\d/.test(s.charAt(start - 2))) continue;       // 403-555.12.. / ranges
      if (/[.,]/.test(next) && /\d/.test(s.charAt(end + 1))) continue;
      const rest = s.slice(end);
      if (/^\s*(%|\/|kg|lb|g\b|ml|l\b|x\b|@|ea\b|each)/i.test(rest)) continue;
      // photos add edge noise after the price ("12.50 -", "12.50 |", "12.50 ="): drop it before judging what follows
      const restT = rest.replace(/[\s=:;|!¡~_.,'"“”`´·•»«<>\\\/—–-]+$/g, function (junk, off) { return off === 0 && /^-/.test(junk) ? junk : ""; }).replace(/\s+/g, " ").trim();
      let negative = (prev === "-" && start > 0) || /^-/.test(rest) || /^CR\b/i.test(restT);
      const flags = restT.replace(/^(-|CR)\s*/i, "");
      const terminal = flags === "" || /^[*$]?\s*[A-Za-z]{1,5}\s*$/.test(flags) || /^(cad|\$)$/i.test(flags) ||
        (loose && /^[A-Za-zÀ-ÿ ]{1,14}$/.test(flags));
      if (!terminal) continue;
      let raw = m[1].replace(/,/g, "") + "." + m[2];
      if (m[1].indexOf(",") !== -1 && /,\d{3}$/.test(m[1]) === false) raw = m[1].replace(/,/g, "") + "." + m[2];
      const n = parseFloat(raw);
      if (!isFinite(n) || n > 99999.99) continue;
      out.push({ amount: Math.round(n * 100) / 100, negative: negative, index: start });
    }
    return out;
  }

  /* ---------- total ---------- */
  const SUBTOTAL_RE = /\b(sub\s*-?\s*total|sous\s*-?\s*total|net\s*sales?|merchandise|marchandise)\b/i;
  const TAX_RE = /\b(gst|hst|pst|qst|tps|tvq|tvh|tax|taxes|taxe|vat|g\.?s\.?t\.?|h\.?s\.?t\.?|p\.?s\.?t\.?)\b/i;
  const TOTAL_NOT_RE = /(total\s*(tax|taxes|taxe|savings?|saved|discounts?|points?|pts|items?|qty|quantity|rewards?|gst|hst|pst|eco|fees?|deposit|economies|rabais)|(tax|taxes|savings?|points?|items?|discount|rewards?)\s*total|you\s*saved|vous\s*avez\s*[ée]conomis|total\s*number|total\s*articles|nbr)/i;
  const TOTAL_KW_RE = /\b(grand\s*total|total\s*(due|owing|a\s*payer|to\s*pay|payable|sale|amount|cad|payment|purchase|\$)|amount\s*(due|owing|paid|to\s*pay)|balance\s*(due|owing)|montant\s*(du|total|a\s*payer)|a\s*payer|total)\b/i;
  const TENDER_RE = /\b(visa|master\s*card|mastercard|mc|debit|interac|amex|american\s*express|credit|cash|comptant|especes|tend(?:er|ered)?|paiement|payment|paid|approved|approuve|purchase|achat|gift\s*card|carte)\b/i;
  const CHANGE_RE = /\b(change|chg|rendu|monnaie|change\s*due)\b/i;
  const ID_RE = /\b(store|str|trans|txn|ref|seq|auth|appr|batch|term|reg|invoice|order|acct|account|member|phone|tel|mid|tid|aid|rrn|stan|card\s*#|card\s*no|id|no\.?|num|serial|barcode|upc|lot|cashier|tran|op|te|tr|st)\b/i;
  const DROP_RE = /\b(points?|pts|optimum|scene|air\s*miles|rewards?|savings?|saved|discount|coupon|rabais|economies|balance(?!\s*due)|tip|gratuity|pourboire|deposit|eco\s*fee|ecofee|fee|offer|offre|earn(?:ed)?|gagne|bonus|value)\b/i;

  function fuzzyTotalWord(line) {
    // "T0TAL", "TOTAI", "TOTA L": tolerate one wrong letter in the word total
    const words = strip(line).toLowerCase().replace(/0/g, "o").replace(/1/g, "l").split(/[^a-z]+/).filter(Boolean);
    for (let i = 0; i < words.length; i++) {
      if (words[i] === "total") return "exact";
      if (words[i].length >= 4 && words[i].length <= 6 && lev(words[i], "total") === 1 && words[i] !== "local" && words[i] !== "tonal") return "fuzzy";
      if (words[i] === "tota" && words[i + 1] === "l") return "fuzzy";
    }
    return "";
  }

  function findTotal(lines) {
    const L = lines.map(function (l) { return l.text; });
    const cand = {};       // cents -> {amount, score, why:[], strong}
    function add(amount, score, why, kind) {
      const k = cents(amount);
      const c = cand[k] || (cand[k] = { amount: Math.round(amount * 100) / 100, score: 0, why: [], kinds: {} });
      c.score += score; if (c.why.indexOf(why) === -1) c.why.push(why); c.kinds[kind] = (c.kinds[kind] || 0) + 1;
    }
    let subtotal = null, cashGiven = null, change = null;
    const taxes = [];
    const loneBelow = [];
    const allAmounts = [];      // every read amount that is not an obvious identifier, for "other amounts"
    for (let i = 0; i < L.length; i++) {
      const line = L[i];
      const am = amountsOn(line, false);
      const amLoose = am.length ? am : amountsOn(line, true);
      const isSub = SUBTOTAL_RE.test(line);
      const isTotalNot = TOTAL_NOT_RE.test(line);
      const isTax = TAX_RE.test(line) && !/total\s*(due|a\s*payer)/i.test(line);
      const tw = isSub || isTotalNot ? "" : fuzzyTotalWord(line) || (TOTAL_KW_RE.test(line) ? "exact" : "");
      const isChange = CHANGE_RE.test(line);
      const isTender = TENDER_RE.test(line) && !isChange && !tw;
      let use = amLoose;
      if (!use.length && (tw || isSub || isTender) && L[i + 1] && !/[A-Za-z]{3,}/.test(L[i + 1])) use = amountsOn(L[i + 1], false);   // label and amount on separate lines
      else if (use.length && tw && L[i + 1] && !/[A-Za-z]{2,}/.test(L[i + 1])) {
        // photo OCR sometimes shifts a price column down a line: an amount alone under the total is a rival reading
        const lone = amountsOn(L[i + 1], false).filter(function (x) { return !x.negative && x.amount > 0; });
        if (lone.length) loneBelow.push(lone[lone.length - 1].amount);
      }
      use = use.filter(function (a) { return !a.negative; });
      if (!use.length) continue;
      const a = use[use.length - 1].amount;
      if (isSub) { subtotal = subtotal == null ? a : subtotal; continue; }
      if (isChange) { change = a; continue; }
      if (isTax && !tw) { taxes.push(a); continue; }
      if (tw) {
        if (a === 0) continue;
        const strong = /grand\s*total|total\s*(due|a\s*payer|to\s*pay|payable|amount)|amount\s*(due|owing)|balance\s*(due|owing)|montant/i.test(line);
        add(a, (tw === "exact" ? 10 : 6) + (strong ? 2 : 0) + (/^\W*total/i.test(line) ? 1 : 0), strong ? "labelled " + line.replace(/[\d.,$\s*]+$/, "").trim().slice(0, 24) : "labelled Total", "total");
        continue;
      }
      if (!tw && !isTender && /\bcard\b|\bcarte\b/i.test(line) && /(\*{2,}|x{3,}|\.{3,})\s*\d{0,4}/i.test(line)) {
        if (a > 0) add(a, 5, "on the card line", "tender");
        continue;
      }
      if (isTender) {
        if (a === 0) continue;
        if (/\bcash|comptant|especes\b/i.test(line)) { cashGiven = a; continue; }
        const nm = (line.match(TENDER_RE) || [""])[0];
        add(a, 7, "paid by " + nm.toLowerCase(), "tender");
        continue;
      }
      if (DROP_RE.test(line) || ID_RE.test(line) && !/\$/.test(line)) continue;
      if (a > 0) allAmounts.push({ amount: a, line: i });
    }
    loneBelow.forEach(function (v) { add(v, 4, "alone on the line under the total", "lone"); });
    // cash: paid − change
    if (cashGiven != null && change != null && cashGiven - change > 0) add(Math.round((cashGiven - change) * 100) / 100, 7, "cash − change", "tender");
    else if (cashGiven != null && change == null && Object.keys(cand).length) add(cashGiven, 0, "cash given", "tender");
    // subtotal + taxes
    let derived = null;
    if (subtotal != null) {
      const t = taxes.slice(0, 5), sums = [];
      for (let mask = 0; mask < (1 << t.length); mask++) {
        let s = subtotal; for (let b = 0; b < t.length; b++) if (mask & (1 << b)) s += t[b];
        sums.push(Math.round(s * 100) / 100);
      }
      sums.sort(function (x, y) { return y - x; });
      let matched = false;
      Object.keys(cand).forEach(function (k) {
        for (let i = 0; i < sums.length; i++) if (Math.abs(sums[i] * 100 - Number(k)) <= 1.5 && (sums[i] !== subtotal || !taxes.length)) { cand[k].score += 5; cand[k].why.push("subtotal + tax matches"); matched = true; break; }
      });
      if (taxes.length) derived = Math.round((subtotal + taxes.reduce(function (x, y) { return x + y; }, 0)) * 100) / 100;
      if (!Object.keys(cand).length) {
        // nothing labelled: the only support is a read amount equal to subtotal + tax
        allAmounts.forEach(function (o) { for (let i = 0; i < sums.length; i++) if (sums[i] !== subtotal && Math.abs(sums[i] - o.amount) < 0.015) add(o.amount, 6, "subtotal + tax matches", "math"); });
        if (!Object.keys(cand).length && derived != null) add(derived, 3, "subtotal + tax (calculated)", "derived");
        else if (!Object.keys(cand).length && !taxes.length) add(subtotal, 2, "subtotal", "derived");
      }
    }
    // a total cannot be smaller than the biggest single item on the receipt (unless the card says so)
    let biggest = 0; allAmounts.forEach(function (o) { if (o.amount > biggest) biggest = o.amount; });
    Object.keys(cand).forEach(function (k) {
      const c = cand[k];
      if (c.amount < biggest - 0.005 && !c.kinds.tender && !c.kinds.math) { c.score -= 6; c.why.push("smaller than an item"); c.implausible = true; }
    });
    const list = Object.keys(cand).map(function (k) { return cand[k]; }).sort(function (a, b) { return b.score - a.score || b.amount - a.amount; });
    let chosen = null, conf = "none";
    if (list.length) {
      chosen = list[0];
      const second = list[1];
      const hasLabel = !!(chosen.kinds.total), hasTender = !!(chosen.kinds.tender), hasMath = chosen.why.some(function (w) { return /subtotal \+ tax matches/.test(w); }) || !!chosen.kinds.math;
      const rival = second && second.score >= chosen.score - 4 && second.score >= 6;
      if (hasLabel && (hasTender || hasMath) && !rival) conf = "high";
      else if (rival) conf = "low";
      else if (hasLabel && !(chosen.kinds.derived)) conf = "medium";
      else if (hasTender && hasMath) conf = "medium";
      else conf = "low";
      // a labelled total that disagrees with what the card was charged is not trustworthy
      const tenders = list.filter(function (c) { return c.kinds.tender && c.amount !== chosen.amount; });
      if (hasLabel && !hasTender && tenders.length && conf !== "low") conf = "low";
      if (chosen.implausible) conf = "low";
    }
    const alts = [];
    list.slice(chosen ? 1 : 0).forEach(function (c) { alts.push({ amount: c.amount, why: c.why[0] }); });
    if (derived != null && (!chosen || Math.abs(chosen.amount - derived) > 0.005) && !alts.some(function (a) { return Math.abs(a.amount - derived) < 0.005; })) alts.push({ amount: derived, why: "subtotal + tax" });
    if (subtotal != null && (!chosen || chosen.amount !== subtotal) && !alts.some(function (a) { return a.amount === subtotal; })) alts.push({ amount: subtotal, why: "subtotal" });
    allAmounts.sort(function (a, b) { return b.amount - a.amount; }).forEach(function (o) {
      if (alts.length < 6 && !(chosen && chosen.amount === o.amount) && !alts.some(function (a) { return a.amount === o.amount; })) alts.push({ amount: o.amount, why: "on the receipt" });
    });
    return { total: chosen ? chosen.amount : null, conf: conf, why: chosen ? chosen.why : [], alternatives: alts.slice(0, 5), subtotal: subtotal, taxes: taxes };
  }

  /* ---------- date ---------- */
  const MONTHS = { jan: 1, janv: 1, janvier: 1, january: 1, feb: 2, fev: 2, fevr: 2, fevrier: 2, february: 2, mar: 3, mars: 3, march: 3, apr: 4, avr: 4, avril: 4, april: 4,
    may: 5, mai: 5, jun: 6, juin: 6, june: 6, jul: 7, juil: 7, juillet: 7, july: 7, aug: 8, aout: 8, august: 8, sep: 9, sept: 9, septembre: 9, september: 9,
    oct: 10, octobre: 10, october: 10, nov: 11, novembre: 11, november: 11, dec: 12, decembre: 12, december: 12 };
  const DATE_SKIP_RE = /\b(exp(?:ires?|iry)?|valid|until|jusqu|offer|offre|ends?|fin|return\s*by|best\s*before|use\s*by|due\s*date|expiry|sale\s*ends|before)\b/i;

  function dateCandidates(line) {
    const s = strip(line);
    const out = [];
    let m;
    const reISO = /(?:^|[^\d])(\d{4})\s?[-\/.]\s?(\d{1,2})\s?[-\/.]\s?(\d{1,2})(?!\d)/g;
    while ((m = reISO.exec(s))) out.push({ opts: [{ y: +m[1], m: +m[2], d: +m[3], fmt: "ymd4" }], strong: true });
    const reNum = /(?:^|[^\d])(\d{1,2})\s?[-\/.]\s?(\d{1,2})\s?[-\/.]\s?(\d{4}|\d{2})(?![\d\/:])/g;
    while ((m = reNum.exec(s))) {
      const a = +m[1], b = +m[2], c = +m[3], four = m[3].length === 4, o = [];
      const yy = four ? c : 2000 + c;
      if (four) { o.push({ y: yy, m: a, d: b, fmt: "mdy" }); o.push({ y: yy, m: b, d: a, fmt: "dmy" }); }
      else { o.push({ y: 2000 + a, m: b, d: c, fmt: "ymd" }); o.push({ y: yy, m: a, d: b, fmt: "mdy" }); o.push({ y: yy, m: b, d: a, fmt: "dmy" }); }
      out.push({ opts: o, strong: false });
    }
    const mon = "(jan(?:v(?:ier)?|uary)?|feb(?:r|ruary)?|fev(?:r(?:ier)?)?|mar(?:s|ch)?|apr(?:il)?|avr(?:il)?|may|mai|jun(?:e)?|juin|jul(?:y)?|juil(?:let)?|aug(?:ust)?|aout|sep(?:t(?:embre|ember)?)?|oct(?:obre|ober)?|nov(?:embre|ember)?|dec(?:embre|ember)?)";
    const reMA = new RegExp("(?:^|[^a-z])" + mon + "\\.?\\s*(\\d{1,2})(?!\\d)(?:st|nd|rd|th|er)?\\s*,?\\s*(\\d{4}|\\d{2})(?![\\d])", "gi");
    while ((m = reMA.exec(s))) {
      const mo = MONTHS[m[1].toLowerCase()]; const yy = m[3].length === 4 ? +m[3] : 2000 + +m[3];
      if (mo) out.push({ opts: [{ y: yy, m: mo, d: +m[2], fmt: "mon" }], strong: true });
    }
    const reDM = new RegExp("(?:^|[^\\d])(\\d{1,2})(?:st|nd|rd|th|er)?\\s*[-\\s]?\\s*" + mon + "\\.?\\s*,?\\s*[-\\s]?(\\d{4}|\\d{2})(?![\\d])", "gi");
    while ((m = reDM.exec(s))) {
      const mo = MONTHS[m[2].toLowerCase()]; const yy = m[3].length === 4 ? +m[3] : 2000 + +m[3];
      if (mo) out.push({ opts: [{ y: yy, m: mo, d: +m[1], fmt: "mon" }], strong: true });
    }
    return out;
  }

  function findDate(lines, today) {
    const t = today instanceof Date ? today : new Date();
    const todayN = dayNumber(t.getFullYear(), t.getMonth() + 1, t.getDate());
    const found = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].text;
      if (DATE_SKIP_RE.test(line)) continue;
      const hasTime = /\b\d{1,2}:\d{2}/.test(line);
      dateCandidates(line).forEach(function (c) {
        const valid = c.opts.filter(function (o) { return validYMD(o.y, o.m, o.d); }).map(function (o) {
          const age = todayN - dayNumber(o.y, o.m, o.d);
          return Object.assign({}, o, { age: age, inWindow: age >= -1 && age <= 60, plausible: age >= -1 && age <= 400 });
        });
        if (valid.length) found.push({ line: i, valid: valid, strong: c.strong, hasTime: hasTime });
      });
    }
    let best = null;
    found.forEach(function (f) {
      const inWin = f.valid.filter(function (o) { return o.inWindow; });
      const pool = inWin.length ? inWin : f.valid.filter(function (o) { return o.plausible; });
      if (!pool.length) return;
      // prefer the reading that is unambiguous; ties go to month/day/year (North American receipts), then year first
      const order = { ymd4: 0, mon: 0, ymd: 1, mdy: 2, dmy: 3 };
      pool.sort(function (a, b) { return order[a.fmt] - order[b.fmt] || Math.abs(a.age - 30) - Math.abs(b.age - 30); });
      const pick = pool[0];
      const ambiguous = !f.strong && pool.length > 1 && pool.some(function (o) { return o.fmt !== pick.fmt && (o.y !== pick.y || o.m !== pick.m || o.d !== pick.d); });
      const score = (pick.inWindow ? 10 : 2) + (f.strong ? 3 : 0) + (f.hasTime ? 2 : 0) - (ambiguous ? 2 : 0);
      if (!best || score > best.score) best = { score: score, pick: pick, ambiguous: ambiguous, line: f.line, strong: f.strong };
    });
    if (!best) return { date: null, conf: "none", source: "today" };
    const p = best.pick;
    const conf = best.ambiguous || !p.inWindow ? "low" : "high";
    return { date: iso(p.y, p.m, p.d), conf: conf, source: "receipt", ambiguous: best.ambiguous, older: !p.inWindow };
  }

  /* ---------- put it together ---------- */
  function toLines(input) {
    if (Array.isArray(input)) {
      return input.map(function (l) { return typeof l === "string" ? { text: l.trim(), conf: null } : { text: String(l.text || "").trim(), conf: l.conf == null ? null : l.conf }; })
        .filter(function (l) { return l.text; });
    }
    return String(input || "").split(/\r?\n/).map(function (t) { return { text: t.trim(), conf: null }; }).filter(function (l) { return l.text; });
  }

  function parse(input, opts) {
    opts = opts || {};
    const lines = toLines(input);
    const mer = findMerchant(lines, opts);
    const tot = findTotal(lines);
    const dt = findDate(lines, opts.today);
    const merchantCheck = mer.conf === "low";
    const totalCheck = tot.total != null && tot.conf === "low";
    const dateCheck = dt.conf === "low";
    return {
      merchant: mer.name, merchantConf: mer.conf, merchantSource: mer.source, merchantCategory: mer.cat,
      total: tot.total, totalConf: tot.conf, totalWhy: tot.why, alternatives: tot.alternatives, subtotal: tot.subtotal, taxes: tot.taxes,
      date: dt.date, dateConf: dt.conf, dateSource: dt.source, dateAmbiguous: !!dt.ambiguous,
      check: { merchant: merchantCheck, total: totalCheck, date: dateCheck },
      rawText: lines.map(function (l) { return l.text; }).join("\n")
    };
  }

  /* Score how much a pass looks like a real read (used to pick the better of two OCR passes). */
  function quality(p) {
    let q = 0;
    if (p.total != null) q += { high: 6, medium: 4, low: 1, none: 0 }[p.totalConf] || 0;
    if (p.merchant) q += { high: 4, medium: 3, low: 0.5, none: 0 }[p.merchantConf] || 0;
    if (p.date) q += p.dateConf === "high" ? 2 : 0.5;
    return q;
  }

  /* ---------- photo preparation (browser only) ---------- */
  function mk(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    return c;
  }
  function otsuThreshold(hist, total) {
    let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
    let sB = 0, wB = 0, best = 0, thr = 127;
    for (let t = 0; t < 256; t++) {
      wB += hist[t]; if (!wB) continue;
      const wF = total - wB; if (!wF) break;
      sB += t * hist[t];
      const mB = sB / wB, mF = (sum - sB) / wF, between = wB * wF * (mB - mF) * (mB - mF);
      if (between > best) { best = between; thr = t; }
    }
    return thr;
  }
  function boxAny(src, w, h, r, needAll) {
    // separable "any / all in window" using prefix sums
    const tmp = new Uint8Array(w * h), out = new Uint8Array(w * h), pre = new Int32Array(Math.max(w, h) + 1);
    for (let y = 0; y < h; y++) {
      pre[0] = 0; for (let x = 0; x < w; x++) pre[x + 1] = pre[x] + src[y * w + x];
      for (let x = 0; x < w; x++) {
        const a = Math.max(0, x - r), b = Math.min(w - 1, x + r), c = pre[b + 1] - pre[a];
        tmp[y * w + x] = needAll ? (c === b - a + 1 ? 1 : 0) : (c > 0 ? 1 : 0);
      }
    }
    for (let x = 0; x < w; x++) {
      pre[0] = 0; for (let y = 0; y < h; y++) pre[y + 1] = pre[y] + tmp[y * w + x];
      for (let y = 0; y < h; y++) {
        const a = Math.max(0, y - r), b = Math.min(h - 1, y + r), c = pre[b + 1] - pre[a];
        out[y * w + x] = needAll ? (c === b - a + 1 ? 1 : 0) : (c > 0 ? 1 : 0);
      }
    }
    return out;
  }
  // Finds the pale paper rectangle in a photo. -> null (use the whole photo) or { cx, cy, ux, uy, long, short, frac } in source pixels.
  function findReceiptRect(src) {
    const sw = src.width, sh = src.height;
    const k = 360 / Math.max(sw, sh), w = Math.max(8, Math.round(sw * k)), h = Math.max(8, Math.round(sh * k));
    const small = mk(w, h), g = small.getContext("2d", { willReadFrequently: true });
    g.drawImage(src, 0, 0, w, h);
    const px = g.getImageData(0, 0, w, h).data, n = w * h;
    const Y = new Uint8Array(n), S = new Float32Array(n), hist = new Int32Array(256);
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      const r = px[j], gg = px[j + 1], b = px[j + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      Y[i] = (r * 77 + gg * 150 + b * 29) >> 8; S[i] = mx ? (mx - mn) / mx : 0; hist[Y[i]]++;
    }
    const thr = otsuThreshold(hist, n);
    let mask = new Uint8Array(n), area1 = 0;
    for (let i = 0; i < n; i++) if (Y[i] > thr && S[i] < 0.3) { mask[i] = 1; area1++; }
    if (area1 < n * 0.02) { area1 = 0; for (let i = 0; i < n; i++) { mask[i] = Y[i] > thr ? 1 : 0; area1 += mask[i]; } }
    if (area1 < n * 0.02) return null;
    const r = Math.max(2, Math.round(Math.max(w, h) / 90));
    mask = boxAny(boxAny(mask, w, h, r, false), w, h, r, true);
    // biggest connected piece
    const lab = new Int32Array(n), stack = new Int32Array(n);
    let bestLab = 0, bestArea = 0, nl = 0;
    for (let i = 0; i < n; i++) {
      if (!mask[i] || lab[i]) continue;
      nl++; let sp = 0, area = 0; stack[sp++] = i; lab[i] = nl;
      while (sp) {
        const p = stack[--sp]; area++;
        const x = p % w, y = (p - x) / w;
        if (x > 0 && mask[p - 1] && !lab[p - 1]) { lab[p - 1] = nl; stack[sp++] = p - 1; }
        if (x < w - 1 && mask[p + 1] && !lab[p + 1]) { lab[p + 1] = nl; stack[sp++] = p + 1; }
        if (y > 0 && mask[p - w] && !lab[p - w]) { lab[p - w] = nl; stack[sp++] = p - w; }
        if (y < h - 1 && mask[p + w] && !lab[p + w]) { lab[p + w] = nl; stack[sp++] = p + w; }
      }
      if (area > bestArea) { bestArea = area; bestLab = nl; }
    }
    const frac = bestArea / n;
    if (frac < 0.03 || frac > 0.9) return null;
    const pts = [];
    const stride = Math.max(1, Math.floor(bestArea / 4000));
    let cnt = 0;
    for (let i = 0; i < n; i++) {
      if (lab[i] !== bestLab) continue;
      const x = i % w, y = (i - x) / w;
      const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1 || lab[i - 1] !== bestLab || lab[i + 1] !== bestLab || lab[i - w] !== bestLab || lab[i + w] !== bestLab;
      if (edge && (cnt++ % Math.max(1, Math.floor(stride / 4))) === 0) pts.push(x, y);
    }
    const np = pts.length / 2;
    if (np < 20) return null;
    let best = null;
    const xs = new Float32Array(np), ys = new Float32Array(np);
    for (let deg = 0; deg < 90; deg++) {
      const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
      for (let i = 0; i < np; i++) { const x = pts[2 * i], y = pts[2 * i + 1]; xs[i] = x * c + y * s; ys[i] = -x * s + y * c; }
      const sx = Float32Array.from(xs).sort(), sy = Float32Array.from(ys).sort();
      const lo = Math.floor(np * 0.004), hi = np - 1 - lo;
      const x0 = sx[lo], x1 = sx[hi], y0 = sy[lo], y1 = sy[hi], area = (x1 - x0) * (y1 - y0);
      if (!best || area < best.area) best = { area: area, deg: deg, x0: x0, x1: x1, y0: y0, y1: y1 };
    }
    const L1 = best.x1 - best.x0, L2 = best.y1 - best.y0;
    if (bestArea / (L1 * L2) < 0.6) return null;                         // not a rectangle: do not trust it
    const t = best.deg * Math.PI / 180, e1 = [Math.cos(t), Math.sin(t)], e2 = [-Math.sin(t), Math.cos(t)];
    const mx = (best.x0 + best.x1) / 2, my = (best.y0 + best.y1) / 2;
    const cx = e1[0] * mx + e2[0] * my, cy = e1[1] * mx + e2[1] * my;
    const longIs1 = L1 >= L2;
    let u = longIs1 ? e1 : e2;
    if (u[1] < 0 || (Math.abs(u[1]) < 1e-6 && u[0] < 0)) u = [-u[0], -u[1]];
    const pad = 2 + Math.min(L1, L2) * 0.025;
    const inv = 1 / k;
    return { cx: (cx + 0.5) * inv, cy: (cy + 0.5) * inv, ux: u[0], uy: u[1], long: (Math.max(L1, L2) + 2 * pad) * inv, short: (Math.min(L1, L2) + 2 * pad) * inv, frac: frac, aspect: Math.max(L1, L2) / Math.min(L1, L2) };
  }
  // The photo at full size when it fits (iOS canvases stop at about 16.7 million pixels); bigger ones are halved, never scaled by an odd factor
  // (odd-factor downscaling of a big photo leaves tile seams in some WebKit builds).
  function toCanvas(img, maxPixels) {
    let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, src = img;
    while (w * h > maxPixels) {
      const c = mk(Math.round(w / 2), Math.round(h / 2));
      c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
      src = c; w = c.width; h = c.height;
    }
    if (src !== img) return src;
    const c = mk(w, h);
    c.getContext("2d").drawImage(img, 0, 0);
    return c;
  }
  function grayOf(canvas) {
    const w = canvas.width, h = canvas.height, d = canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data, n = w * h;
    const gray = new Uint8ClampedArray(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) gray[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
    return gray;
  }
  function canvasFromGray(gray, w, h) {
    const out = mk(w, h), ox = out.getContext("2d"), oi = ox.createImageData(w, h), n = w * h;
    for (let i = 0, j = 0; i < n; i++, j += 4) { oi.data[j] = oi.data[j + 1] = oi.data[j + 2] = gray[i]; oi.data[j + 3] = 255; }
    ox.putImageData(oi, 0, 0);
    return out;
  }
  // The paper's own brightness at every point (block maxima, widened so a text-dense area or a black logo bar still sees paper nearby).
  function paperLevel(gray, w, h) {
    const B = Math.max(8, Math.round(w / 90)), bw = Math.ceil(w / B), bh = Math.ceil(h / B);
    const mx = new Uint8Array(bw * bh);
    for (let y = 0; y < h; y++) { const by = (y / B) | 0; for (let x = 0; x < w; x++) { const k = by * bw + ((x / B) | 0), v = gray[y * w + x]; if (v > mx[k]) mx[k] = v; } }
    const R = 4, tmp = new Uint8Array(bw * bh), wide = new Float32Array(bw * bh);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { let m = 0; for (let dx = -R; dx <= R; dx++) { const xx = x + dx; if (xx >= 0 && xx < bw && mx[y * bw + xx] > m) m = mx[y * bw + xx]; } tmp[y * bw + x] = m; }
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { let m = 0; for (let dy = -R; dy <= R; dy++) { const yy = y + dy; if (yy >= 0 && yy < bh && tmp[yy * bw + x] > m) m = tmp[yy * bw + x]; } wide[y * bw + x] = m; }
    return { B: B, bw: bw, bh: bh, grid: wide };
  }
  function levelAt(L, x, y) {
    const gx = Math.min(L.bw - 1, Math.max(0, (x + 0.5) / L.B - 0.5)), gy = Math.min(L.bh - 1, Math.max(0, (y + 0.5) / L.B - 0.5));
    const x0 = gx | 0, y0 = gy | 0, x1 = Math.min(L.bw - 1, x0 + 1), y1 = Math.min(L.bh - 1, y0 + 1), fx = gx - x0, fy = gy - y0, G = L.grid, bw = L.bw;
    return (G[y0 * bw + x0] * (1 - fx) + G[y0 * bw + x1] * fx) * (1 - fy) + (G[y1 * bw + x0] * (1 - fx) + G[y1 * bw + x1] * fx) * fy;
  }
  // gray + flatten light + stretch contrast; optionally a hard black/white copy. -> canvas
  function enhance(gray, w, h, binary) {
    const n = w * h, L = paperLevel(gray, w, h);
    const flat = new Uint8ClampedArray(n), hist = new Int32Array(256);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, b = Math.max(60, levelAt(L, x, y)), v = Math.min(255, Math.round(gray[i] / b * 250));
      flat[i] = v; hist[v]++;
    }
    let acc = 0, lo = 0; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= n * 0.012) { lo = v; break; } }
    const span = Math.max(60, 250 - lo);
    for (let i = 0; i < n; i++) {
      let v = Math.max(0, Math.min(255, Math.round((flat[i] - lo) / span * 255)));
      if (binary) v = v < 160 ? 0 : 255;
      flat[i] = v;
    }
    return canvasFromGray(flat, w, h);
  }
  // Straightens and crops by sampling the photo directly (canvas rotation of a big image is unreliable in some WebKit builds).
  function warpGray(srcGray, sw, sh, rect, s) {
    const W = Math.max(1, Math.round(rect.short * s)), H = Math.max(1, Math.round(rect.long * s));
    const out = new Uint8ClampedArray(W * H);
    const ux = rect.ux, uy = rect.uy, ax = uy, ay = -ux, inv = 1 / s;
    for (let y = 0; y < H; y++) {
      const dy = (y + 0.5 - H / 2) * inv;
      for (let x = 0; x < W; x++) {
        const dx = (x + 0.5 - W / 2) * inv;
        const px = rect.cx + ax * dx + ux * dy - 0.5, py = rect.cy + ay * dx + uy * dy - 0.5;
        if (px < 0 || py < 0 || px >= sw - 1 || py >= sh - 1) { out[y * W + x] = 255; continue; }
        const x0 = px | 0, y0 = py | 0, fx = px - x0, fy = py - y0, i = y0 * sw + x0;
        out[y * W + x] = (srcGray[i] * (1 - fx) + srcGray[i + 1] * fx) * (1 - fy) + (srcGray[i + sw] * (1 - fx) + srcGray[i + sw + 1] * fx) * fy;
      }
    }
    return { gray: out, w: W, h: H };
  }
  // blocks of dark rows near the top (logos printed white-on-black) -> [{y0, y1}] in canvas pixels
  function darkBands(gray) {
    const w = gray.width, h = Math.round(gray.height * 0.3);
    const d = gray.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    const rows = [];
    for (let y = 0; y < h; y++) { let s = 0; for (let x = Math.round(w * 0.05); x < w * 0.95; x += 2) s += d[(y * w + x) * 4]; rows.push(s / (w * 0.45)); }
    const bands = []; let start = -1;
    for (let y = 0; y <= h; y++) {
      const dark = y < h && rows[y] < 110;
      if (dark && start < 0) start = y;
      if (!dark && start >= 0) { if (y - start >= 24) bands.push({ y0: Math.max(0, start - 4), y1: Math.min(gray.height, y + 4) }); start = -1; }
    }
    return bands;
  }
  function invertedBand(gray, band, scale) {
    const w = gray.width, h = band.y1 - band.y0;
    const c = mk(w * scale, h * scale), x = c.getContext("2d");
    x.drawImage(gray, 0, band.y0, w, h, 0, 0, c.width, c.height);
    const id = x.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < id.data.length; i += 4) { id.data[i] = id.data[i + 1] = id.data[i + 2] = 255 - id.data[i]; }
    x.putImageData(id, 0, 0);
    return c;
  }
  function rotate180(canvas) {
    const c = mk(canvas.width, canvas.height), x = c.getContext("2d");
    x.translate(c.width, c.height); x.rotate(Math.PI); x.drawImage(canvas, 0, 0);
    return c;
  }
  // img: HTMLImageElement / ImageBitmap / canvas. -> { gray (flattened, for OCR), plain, binary(), cropped, rect, width, height, raw }
  // Residual tilt of the text lines (a cut-off receipt gives a poor outline, so the corners alone can't straighten it).
  // Tries angles from -12 to 12 degrees and keeps the one where the dark pixels line up in the sharpest rows.
  function textSkew(gray, w, h) {
    const k = Math.min(1, 500 / w), sw = Math.max(1, Math.round(w * k)), sh = Math.max(1, Math.round(h * k));
    const xs = [], ys = [];
    let sum = 0, n = 0;
    const x0 = Math.round(sw * 0.15), x1 = Math.round(sw * 0.85);
    const val = (x, y) => gray[Math.min(h - 1, Math.round(y / k)) * w + Math.min(w - 1, Math.round(x / k))];
    for (let y = 0; y < sh; y += 1) for (let x = x0; x < x1; x += 1) { sum += val(x, y); n++; }
    const thr = (sum / n) * 0.72;
    for (let y = 0; y < sh; y += 1) for (let x = x0; x < x1; x += 1) if (val(x, y) < thr) { xs.push(x); ys.push(y); }
    if (xs.length < 400) return 0;
    function score(deg) {
      const t = deg * Math.PI / 180, c = Math.cos(t), sn = Math.sin(t), bins = new Float32Array(sh + sw + 4), off = sw + 2;
      for (let i = 0; i < xs.length; i++) bins[Math.round(ys[i] * c - xs[i] * sn) + off]++;
      let q = 0; for (let i = 0; i < bins.length; i++) q += bins[i] * bins[i];
      return q;
    }
    const base = score(0);
    let best = 0, bestQ = base;
    for (let d = -12; d <= 12; d += 1) { const q = score(d); if (q > bestQ) { bestQ = q; best = d; } }
    for (let d = best - 0.9; d <= best + 0.9; d += 0.3) { const q = score(d); if (q > bestQ) { bestQ = q; best = d; } }
    return bestQ > base * 1.12 && Math.abs(best) >= 0.7 ? best : 0;
  }
  function rotateGray(gray, w, h, deg) {
    const t = deg * Math.PI / 180, c = Math.cos(t), sn = Math.sin(t);
    const nw = Math.ceil(Math.abs(w * c) + Math.abs(h * sn)), nh = Math.ceil(Math.abs(h * c) + Math.abs(w * sn));
    const out = new Uint8ClampedArray(nw * nh), cx = w / 2, cy = h / 2, ncx = nw / 2, ncy = nh / 2;
    let fill = 235;
    for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
      const dx = x - ncx, dy = y - ncy, sx = dx * c - dy * sn + cx, sy = dx * sn + dy * c + cy;
      if (sx < 0 || sy < 0 || sx > w - 1 || sy > h - 1) { out[y * nw + x] = fill; continue; }
      const ix = sx | 0, iy = sy | 0, fx = sx - ix, fy = sy - iy, i = iy * w + ix, ix1 = ix + 1 < w ? 1 : 0, iy1 = iy + 1 < h ? w : 0;
      out[y * nw + x] = (gray[i] * (1 - fx) + gray[i + ix1] * fx) * (1 - fy) + (gray[i + iy1] * (1 - fx) + gray[i + iy1 + ix1] * fx) * fy;
    }
    return { gray: out, w: nw, h: nh };
  }
  function prepare(img, opts) {
    opts = opts || {};
    const full = toCanvas(img, opts.maxPixels || 13e6);
    let rect = null;
    try { rect = findReceiptRect(full); } catch (e) { rect = null; }
    let plain, w, h;
    if (rect) {
      const wide = Math.min(rect.short, rect.long);
      let s = Math.max(0.6, Math.min(3, 1500 / wide));
      if (rect.long * s > 7000) s = 7000 / rect.long;
      const o = warpGray(grayOf(full), full.width, full.height, rect, s);
      plain = o.gray; w = o.w; h = o.h;
    } else {
      const k = Math.max(0.6, Math.min(2, 1800 / full.width)), c = mk(full.width * k, full.height * k);
      c.getContext("2d").drawImage(full, 0, 0, c.width, c.height);
      plain = grayOf(c); w = c.width; h = c.height;
    }
    try {
      const sk = textSkew(plain, w, h);
      if (sk) { const r = rotateGray(plain, w, h, sk); plain = r.gray; w = r.w; h = r.h; }
    } catch (e) { /* keep the unrotated image */ }
    const gray = enhance(plain, w, h, false);
    return { gray: gray, plain: canvasFromGray(plain, w, h), binary: function () { return enhance(plain, w, h, true); }, cropped: !!rect, rect: rect, width: w, height: h, raw: gray };
  }
  // small JPEG preview of the prepared receipt (what the sheet shows)
  function preview(canvas, maxSide) {
    const k = Math.min(1, (maxSide || 900) / Math.max(canvas.width, canvas.height));
    const c = mk(canvas.width * k, canvas.height * k);
    c.getContext("2d").drawImage(canvas, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.7);
  }

  // header lines first, then the body, without repeating a line the header already gave
  function mergeLines(head, body) {
    const seen = {}, out = [];
    function key(t) { return strip(t).toLowerCase().replace(/[^a-z0-9]/g, ""); }
    head.forEach(function (l) { const k = key(l.text); if (k.length >= 3 && !seen[k]) { seen[k] = 1; out.push(l); } });
    body.forEach(function (l) { const k = key(l.text); if (!seen[k]) { seen[k] = 1; out.push(l); } });
    return out;
  }

  const api = { mergeLines: mergeLines, parse: parse, findMerchant: findMerchant, findTotal: findTotal, findDate: findDate, amountsOn: amountsOn, quality: quality, MERCHANTS: MERCHANTS, toLines: toLines, isNameLike: isNameLike,
    prepare: prepare, preview: preview, darkBands: darkBands, invertedBand: invertedBand, rotate180: rotate180, findReceiptRect: findReceiptRect, toCanvas: toCanvas };
  root.SpareReceipt = Object.assign(root.SpareReceipt || {}, api);
  if (typeof module !== "undefined" && module.exports) module.exports = root.SpareReceipt;
})(typeof self !== "undefined" ? self : typeof globalThis !== "undefined" ? globalThis : this);
