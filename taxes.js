/* Spare - Taxes & Benefits data and calculators.
   Every figure below is copied from an official government page fetched on 2026-12-10 and carries its source.
   Estimate only - not tax or financial advice. */
(function (root) {
  "use strict";
  const SRC = {
    t4127jan: { label: "CRA T4127 Payroll Deductions Formulas, 122nd ed. (Jan 1, 2026)", url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/payroll-deductions-t4127-payroll-deductions-formulas/t4127-jan-122nd-edition-effective-january-1-2026/t4127-jan-payroll-deductions-formulas-computer-programs.html", year: "2026" },
    t4127jul: { label: "CRA T4127 Payroll Deductions Formulas, 123rd ed. (Jul 1, 2026) - annual (Option 2) values", url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/payroll-deductions-t4127-payroll-deductions-formulas/t4127-jul-123rd-edition-effective-july-1-2026/t4127-jul-payroll-deductions-formulas.html", year: "2026" },
    t4127csv: { label: "CRA T4127 Table 8.1 (CSV), Jan 2026", url: "https://www.canada.ca/content/dam/cra-arc/formspubs/pub/t4127-jan/rtsncmtrshldcnstnt-01-26e.csv", year: "2026" },
    cpp: { label: "CRA T4127 Tables 8.3-8.6 CPP/QPP 2026 (CSV)", url: "https://www.canada.ca/content/dam/cra-arc/formspubs/pub/t4127-jan/cpp-qpp-ttl-01-26e.csv", year: "2026" },
    ei: { label: "CRA T4127 Table 8.7 EI 2026 (CSV)", url: "https://www.canada.ca/content/dam/cra-arc/formspubs/pub/t4127-jan/ei-01-26e.csv", year: "2026" },
    qpip: { label: "CRA T4127 Table 8.8 QPIP 2026 (CSV)", url: "https://www.canada.ca/content/dam/cra-arc/formspubs/pub/t4127-jan/qpip-01-26e.csv", year: "2026" },
    gst: { label: "CRA - GST/HST calculator (and rates)", url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html", year: "2026" },
    ccb: { label: "CRA - How much you can get, Canada child benefit (July 2026 - June 2027)", url: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit/how-much.html", year: "2026-27" },
    t4114: { label: "CRA T4114 Canada Child Benefit and related provincial and territorial programs (July 2026 - June 2027)", url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4114/canada-child-benefit.html", year: "2026-27" },
    cgeb: { label: "CRA - Canada Groceries and Essentials Benefit payment amounts (2025 base year)", url: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-groceries-essentials-benefit/how-much/payment-amounts.html", year: "2026-27" },
    cgebChart: { label: "CRA - CGEB payments chart, July 2026 to June 2027", url: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-groceries-essentials-benefit/how-much/payments-chart.html", year: "2026-27" },
    rc4210: { label: "CRA RC4210 Canada Groceries and Essentials Benefit (2026-2027)", url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/rc4210/canada-groceries-essentials-benefit.html", year: "2026-27" },
    index: { label: "CRA - Indexation adjustment for personal income tax and benefit amounts", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-individuals/adjustment-personal-income-tax-benefit-amounts.html", year: "2026" },
    ita: { label: "Income Tax Act s. 122.7 (Canada workers benefit formula)", url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.7.html", year: "2026" },
    acfb: { label: "Government of Alberta - Alberta Child and Family Benefit", url: "https://www.alberta.ca/alberta-child-and-family-benefit", year: "2026-27" },
    t4: { label: "CRA - T4 slip: Statement of Remuneration Paid", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/tax-slips/understand-your-tax-slips/t4-slips/t4-statement-remuneration-paid.html", year: "2026" },
    l20800: { label: "CRA - Line 20800 RRSP deduction", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-20800-rrsp-deduction.html", year: "2026" },
    l23600: { label: "CRA - Line 23600 Net income", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-23600-net-income.html", year: "2026" },
    l26000: { label: "CRA - Line 26000 Taxable income", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-26000-taxable-income.html", year: "2026" },
    l43700: { label: "CRA - Line 43700 Total income tax deducted", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-43700-total-income-tax-deducted.html", year: "2026" },
    l10100: { label: "CRA - Line 10100 Employment income", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/personal-income/line-10100-employment-income.html", year: "2026" }
  };

  /* ---- Income tax (CRA T4127, 2026 annual values) ---- */
  const FED = { A: [0, 58523, 117045, 181440, 258482], R: [0.14, 0.205, 0.26, 0.29, 0.33], K: [0, 3804, 10241, 15685, 26024],
    bpaMax: 16452, bpaMin: 14829, bpaFrom: 181440, bpaTo: 258482, cea: 1501, abatementQC: 0.165, src: "t4127jan" };
  // Provinces/territories except Quebec. BC, NL, PE use the July 2026 edition's annual (Option 2) values.
  const PROV = {
    AB: { name: "Alberta", A: [0, 61200, 154259, 185111, 246813, 370220], V: [0.08, 0.10, 0.12, 0.13, 0.14, 0.15], KP: [0, 1224, 4309, 6160, 8628, 12331], bpa: 22769, k5p: 4896, src: "t4127csv" },
    BC: { name: "British Columbia", A: [0, 50363, 100728, 115648, 140430, 190405, 265545], V: [0.056, 0.077, 0.105, 0.1229, 0.147, 0.168, 0.205], KP: [0, 1058, 3878, 5948, 9332, 13331, 23156], bpa: 13216, bcReduction: { max: 690, from: 25570, to: 44952, rate: 0.0356 }, src: "t4127jul" },
    MB: { name: "Manitoba", A: [0, 47000, 100000], V: [0.108, 0.1275, 0.174], KP: [0, 917, 5567], bpaMB: { max: 15780, from: 200000, to: 400000 }, src: "t4127csv" },
    NB: { name: "New Brunswick", A: [0, 52333, 104666, 193861], V: [0.094, 0.14, 0.16, 0.195], KP: [0, 2407, 4501, 11286], bpa: 13664, src: "t4127csv" },
    NL: { name: "Newfoundland and Labrador", A: [0, 44678, 89354, 159528, 223340, 285319, 570638, 1141275], V: [0.087, 0.145, 0.158, 0.178, 0.198, 0.208, 0.213, 0.218], KP: [0, 2591, 3753, 6943, 11410, 14263, 17117, 22823], bpa: 13094, src: "t4127jul" },
    NS: { name: "Nova Scotia", A: [0, 30995, 61991, 97417, 157124], V: [0.0879, 0.1495, 0.1667, 0.175, 0.21], KP: [0, 1909, 2976, 3784, 9283], bpa: 11932, src: "t4127csv" },
    NT: { name: "Northwest Territories", A: [0, 53003, 106009, 172346], V: [0.059, 0.086, 0.122, 0.1405], KP: [0, 1431, 5247, 8436], bpa: 18198, src: "t4127csv" },
    NU: { name: "Nunavut", A: [0, 55801, 111602, 181439], V: [0.04, 0.07, 0.09, 0.115], KP: [0, 1674, 3906, 8442], bpa: 19659, src: "t4127csv" },
    ON: { name: "Ontario", A: [0, 53891, 107785, 150000, 220000], V: [0.0505, 0.0915, 0.1116, 0.1216, 0.1316], KP: [0, 2210, 4376, 5876, 8076], bpa: 12989,
      surtax: [[5818, 0.20], [7446, 0.36]], reductionBase: 300, src: "t4127csv" },
    PE: { name: "Prince Edward Island", A: [0, 33928, 65820, 106890, 142520, 200000], V: [0.095, 0.1347, 0.166, 0.1762, 0.19, 0.20], KP: [0, 1347, 3407, 4497, 6464, 8464], bpa: 15000, src: "t4127jul" },
    SK: { name: "Saskatchewan", A: [0, 54532, 155805], V: [0.105, 0.125, 0.145], KP: [0, 1091, 4207], bpa: 20381, src: "t4127csv" },
    YT: { name: "Yukon", A: [0, 58523, 117045, 181440, 500000], V: [0.064, 0.09, 0.109, 0.128, 0.15], KP: [0, 1522, 3745, 7193, 18193], bpaYT: true, cea: 1501, src: "t4127csv" },
    QC: { name: "Quebec", notAvailable: true }
  };
  const CPP = { ympe: 74600, exemption: 3500, rate: 0.0595, baseRate: 0.0495, max: 4230.45, yampe: 85000, rate2: 0.04, max2: 416, src: "cpp" };
  const QPP = { ympe: 74600, exemption: 3500, rate: 0.063, baseRate: 0.053, max: 4479.30, yampe: 85000, rate2: 0.04, max2: 416, src: "cpp" };
  const EI = { max: 68900, rate: 0.0163, maxPremium: 1123.07, rateQC: 0.013, maxPremiumQC: 895.70, src: "ei" };
  const QPIP = { max: 103000, rate: 0.0043, maxPremium: 442.90, src: "qpip" };

  const r2 = (n) => Math.round(n * 100) / 100;
  const pos = (n) => (n > 0 ? n : 0);
  function bracket(table, rates, consts, a) {
    let i = 0;
    for (let j = 0; j < table.length; j++) if (a >= table[j]) i = j;
    return { rate: rates[i], k: consts[i] };
  }
  function bpaf(ni) {
    if (ni <= FED.bpaFrom) return FED.bpaMax;
    if (ni >= FED.bpaTo) return FED.bpaMin;
    return r2(FED.bpaMax - (ni - FED.bpaFrom) * ((FED.bpaMax - FED.bpaMin) / (FED.bpaTo - FED.bpaFrom)));
  }
  function bpamb(ni) {
    const b = PROV.MB.bpaMB;
    if (ni <= b.from) return b.max;
    if (ni >= b.to) return 0;
    return r2(b.max - (ni - b.from) * (b.max / (b.to - b.from)));
  }
  // Annual payroll contributions on employment income.
  function contributions(gross, prov) {
    const qc = prov === "QC";
    const P = qc ? QPP : CPP;
    const pensionable = Math.min(gross, P.ympe);
    const cpp = Math.min(P.max, pos(pensionable - P.exemption) * P.rate);
    const cpp2 = Math.min(P.max2, pos(Math.min(gross, P.yampe) - P.ympe) * P.rate2);
    const ei = Math.min(qc ? EI.maxPremiumQC : EI.maxPremium, Math.min(gross, EI.max) * (qc ? EI.rateQC : EI.rate));
    const qpip = qc ? Math.min(QPIP.maxPremium, Math.min(gross, QPIP.max) * QPIP.rate) : 0;
    const cppBase = cpp * (P.baseRate / P.rate);            // credit portion (K2)
    const cppEnhanced = cpp - cppBase + cpp2;                // deduction from income (F5)
    return { cpp: r2(cpp), cpp2: r2(cpp2), ei: r2(ei), qpip: r2(qpip), cppBase: cppBase, cppEnhanced: cppEnhanced };
  }
  // Federal basic tax T3 = R*A - K - K1 - K2 - K4 (T4127 step 2).
  function federalTax(A, k2Base, employment) {
    const b = bracket(FED.A, FED.R, FED.K, A);
    const low = FED.R[0];
    const K1 = low * bpaf(A);
    const K4 = low * Math.min(FED.cea, employment);
    return { tax: pos(b.rate * A - b.k - K1 - k2Base - K4), rate: b.rate };
  }
  function provincialTax(prov, A, c, employment) {
    const p = PROV[prov];
    if (!p || p.notAvailable) return null;
    const b = bracket(p.A, p.V, p.KP, A);
    const low = p.V[0];
    const bpa = p.bpaMB ? bpamb(A) : p.bpaYT ? bpaf(A) : p.bpa;
    const K1P = low * bpa;
    const K2P = low * (c.cppBase + c.ei);
    const K4P = p.cea ? low * Math.min(p.cea, employment) : 0;
    let K5P = 0;
    if (p.k5p) K5P = pos((K1P + K2P - p.k5p) * 0.25);
    let T4 = pos(b.rate * A - b.k - K1P - K2P - K4P - K5P);
    let V1 = 0, V2 = 0, S = 0;
    if (p.surtax) {
      V1 = (T4 > p.surtax[0][0] ? p.surtax[0][1] * (T4 - p.surtax[0][0]) : 0) + (T4 > p.surtax[1][0] ? p.surtax[1][1] * (T4 - p.surtax[1][0]) : 0);
      V2 = ontarioHealthPremium(A);
      S = pos(Math.min(T4 + V1, 2 * p.reductionBase - (T4 + V1)));
    }
    if (p.bcReduction) {
      const r = p.bcReduction;
      if (A <= r.from) S = Math.min(T4, r.max);
      else if (A <= r.to) S = Math.min(T4, pos(r.max - (A - r.from) * r.rate));
    }
    return { tax: pos(T4 + V1 + V2 - S), basic: T4, surtax: V1, healthPremium: V2, reduction: S, rate: b.rate };
  }
  function ontarioHealthPremium(A) {
    if (A <= 20000) return 0;
    if (A <= 36000) return Math.min(300, 0.06 * (A - 20000));
    if (A <= 48000) return Math.min(450, 300 + 0.06 * (A - 36000));
    if (A <= 72000) return Math.min(600, 450 + 0.25 * (A - 48000));
    if (A <= 200000) return Math.min(750, 600 + 0.25 * (A - 72000));
    return Math.min(900, 750 + 0.25 * (A - 200000));
  }
  const PERIODS = { weekly: 52, "bi-weekly": 26, "semi-monthly": 24, monthly: 12, yearly: 1 };
  /* Canada take-home estimate.
     opts: { pay, frequency, prov, rrsp (annual, line 20800), rpp (annual, T4 box 20), union (annual, T4 box 44) } */
  function canadaTakeHome(opts) {
    const periods = PERIODS[opts.frequency] || 26;
    const gross = Math.max(0, Number(opts.pay) || 0) * periods;
    const prov = opts.prov || "ON";
    const rrsp = Math.max(0, Number(opts.rrsp) || 0), rpp = Math.max(0, Number(opts.rpp) || 0), union = Math.max(0, Number(opts.union) || 0);
    const c = contributions(gross, prov);
    const A = pos(gross - rrsp - rpp - union - c.cppEnhanced);
    const fed = federalTax(A, FED.R[0] * (c.cppBase + c.ei + c.qpip), gross);
    let fedTax = fed.tax;
    if (prov === "QC") fedTax = fedTax * (1 - FED.abatementQC);
    const pr = provincialTax(prov, A, c, gross);
    const provTax = pr ? pr.tax : 0;
    const deductions = fedTax + provTax + c.cpp + c.cpp2 + c.ei + c.qpip + rpp + union;
    const net = gross - deductions - rrsp;
    // marginal rate: tax on +$100 of pay
    let marginal = null;
    if (gross > 0) {
      const c2 = contributions(gross + 100, prov);
      const A2 = pos(gross + 100 - rrsp - rpp - union - c2.cppEnhanced);
      let f2 = federalTax(A2, FED.R[0] * (c2.cppBase + c2.ei + c2.qpip), gross + 100).tax;
      if (prov === "QC") f2 = f2 * (1 - FED.abatementQC);
      const p2 = provincialTax(prov, A2, c2, gross + 100);
      marginal = ((f2 + (p2 ? p2.tax : 0)) - (fedTax + provTax)) / 100;
    }
    return {
      gross: r2(gross), taxable: r2(A), federal: r2(fedTax), provincial: pr ? r2(provTax) : null, provincialAvailable: !!pr,
      cpp: c.cpp, cpp2: c.cpp2, ei: c.ei, qpip: c.qpip, rrsp: r2(rrsp), rpp: r2(rpp), union: r2(union),
      net: r2(net), perPeriod: r2(net / periods), perMonth: r2(net / 12), periods: periods,
      averageRate: gross > 0 ? (fedTax + provTax) / gross : 0, marginalRate: marginal,
      detail: pr
    };
  }

  /* ---- Sales tax ---- */
  const SALES_CA = {
    AB: { gst: 5, pst: 0 }, BC: { gst: 5, pst: 7, pstName: "PST" }, MB: { gst: 5, pst: 7, pstName: "RST" },
    NB: { hst: 15 }, NL: { hst: 15 }, NT: { gst: 5, pst: 0 }, NS: { hst: 14 }, NU: { gst: 5, pst: 0 },
    ON: { hst: 13 }, QC: { gst: 5, pst: 9.975, pstName: "QST" }, PE: { hst: 15 }, SK: { gst: 5, pst: 6, pstName: "PST" }, YT: { gst: 5, pst: 0 }
  };
  function salesRate(prov) {
    const s = SALES_CA[prov];
    if (!s) return null;
    return s.hst != null ? s.hst : s.gst + (s.pst || 0);
  }
  function addTax(price, ratePct) { return r2((Number(price) || 0) * (1 + ratePct / 100)); }
  function removeTax(total, ratePct) { return r2((Number(total) || 0) / (1 + ratePct / 100)); }

  /* ---- Benefits ---- */
  const CCB = { under6: 8157, age6to17: 6883, t1: 38237, t2: 82847,
    rate1: { 1: 0.07, 2: 0.135, 3: 0.19, 4: 0.23 }, base2: { 1: 3123, 2: 6022, 3: 8476, 4: 10260 }, rate2: { 1: 0.032, 2: 0.057, 3: 0.08, 4: 0.095 },
    schedule: "Monthly, usually on the 20th", src: "t4114" };
  function ccb(afni, kidsUnder6, kids6to17) {
    const n = kidsUnder6 + kids6to17;
    if (n <= 0) return 0;
    const max = kidsUnder6 * CCB.under6 + kids6to17 * CCB.age6to17;
    const k = Math.min(n, 4);
    let red = 0;
    if (afni > CCB.t2) red = CCB.base2[k] + CCB.rate2[k] * (afni - CCB.t2);
    else if (afni > CCB.t1) red = CCB.rate1[k] * (afni - CCB.t1);
    return r2(pos(max - red));
  }
  // CGEB (formerly GST/HST credit), 2025 base year. 2% phase-in and 5% phase-out reproduce the CRA payments chart exactly (see tests).
  const CGEB = { individual: 445, spouse: 445, child: 234, firstChildSingleParent: 445, singleSupplement: 234, phaseIn: 11564, phaseOut: 46432,
    phaseInRate: 0.02, phaseOutRate: 0.05, schedule: "Quarterly: July 5 and October 5, 2026; January 5 and April 5, 2027", src: "cgeb" };
  function cgeb(afni, married, kids) {
    let amt = CGEB.individual;
    if (married) amt += CGEB.spouse;
    else if (kids > 0) amt += CGEB.firstChildSingleParent;
    const childCount = married ? kids : Math.max(0, kids - 1);
    amt += childCount * CGEB.child;
    if (!married && kids === 0) amt += Math.min(CGEB.singleSupplement, pos(afni - CGEB.phaseIn) * CGEB.phaseInRate);
    else if (!married && kids > 0) amt += CGEB.singleSupplement;
    amt -= pos(afni - CGEB.phaseOut) * CGEB.phaseOutRate;
    return r2(pos(amt));
  }
  // Canada workers benefit, 2026 tax year (not for Alberta, Quebec, Nunavut residents, which have reconfigured amounts).
  const CWB = { minWork: 3000, maxSingle: 1665, maxFamily: 2869, outSingle: 27392, outFamily: 31251, phaseInRate: 0.27, phaseOutRate: 0.15,
    reconfigured: ["AB", "QC", "NU"], schedule: "Claimed on your tax return (line 45300); up to 50% may be paid in advance in July, October and January", src: "index" };
  function cwb(workingIncome, adjNetIncome, family) {
    const max = family ? CWB.maxFamily : CWB.maxSingle;
    const a = Math.min(max, pos(workingIncome - CWB.minWork) * CWB.phaseInRate);
    const b = pos(adjNetIncome - (family ? CWB.outFamily : CWB.outSingle)) * CWB.phaseOutRate;
    return r2(pos(a - b));
  }
  const ACFB = { base: [1529, 764, 764, 764], working: [782, 712, 426, 141], workThreshold: 2760, workRate: 0.15, baseReduceAbove: 28116, workReduceAbove: 47115,
    schedule: "Quarterly: August, November, February, May", src: "acfb" };
  // Returns the amount before income reductions; the reduction rates are not published on the Alberta page, so above the
  // thresholds the app shows "reduced - use the CRA calculator".
  function acfb(kids, familyEmployment, afni) {
    const n = Math.min(kids, 4);
    let base = 0, work = 0;
    for (let i = 0; i < n; i++) { base += ACFB.base[i]; work += ACFB.working[i]; }
    const workEarned = Math.min(work, pos(familyEmployment - ACFB.workThreshold) * ACFB.workRate);
    return { base: base, working: r2(workEarned), baseReduced: afni > ACFB.baseReduceAbove, workingReduced: afni > ACFB.workReduceAbove };
  }
  // Provincial/territorial child benefits from T4114 (maximums only - reduction formulas are not in T4114).
  const PROV_CHILD = {
    BC: { name: "BC family benefit", text: "Up to $1,750 for the 1st child, $1,100 for the 2nd and $900 for each additional child a year; reduced above $30,176 adjusted family net income; up to $500 extra for single parents.", firstYear: [1750, 1100, 900], reduceAbove: 30176 },
    ON: { name: "Ontario child benefit", text: "Up to $146.66 a month per child under 18; reduced above $26,865 adjusted family net income.", perChildMonth: 146.66, reduceAbove: 26865 },
    NS: { name: "Nova Scotia child benefit", text: "$127.08 a month per child under 18 at lower incomes; between $26,000 and $34,000 it is $127.08 for the 1st child and $63.54 for each other child.", perChildMonth: 127.08, reduceAbove: 26000 },
    NB: { name: "New Brunswick child tax benefit", text: "Basic benefit of $20.83 a month per child; reduced above $20,000 adjusted family net income. Working income supplement up to $20.83 a month per family.", perChildMonth: 20.83, reduceAbove: 20000 },
    NL: { name: "Newfoundland and Labrador child benefit", text: "$157.33 a month for the 1st child, $166.83 for the 2nd, $179.16 for the 3rd and $192.50 for each other child; reduced above $20,397.", monthsByChild: [157.33, 166.83, 179.16, 192.5], reduceAbove: 20397 },
    PE: { name: "Prince Edward Island child benefit", text: "$34.16 a month per child under 18 if adjusted family net income is under $45,000; $24.16 between $45,000 and $80,000; nothing above $80,000.", pe: true },
    YT: { name: "Yukon child benefit", text: "Up to $80.50 a month per child; reduced above $35,000 adjusted family net income.", perChildMonth: 80.5, reduceAbove: 35000 },
    NT: { name: "Northwest Territories child benefit", text: "Monthly amounts depend on the number and ages of children (e.g. $67.91 for 1 child under 6, $54.33 for 1 child 6 to 17); reduced above $30,000 and ends at $80,000." },
    NU: { name: "Nunavut child benefit", text: "Basic benefit of $58 a month per child; reduced above $22,065 adjusted family net income.", perChildMonth: 58, reduceAbove: 22065 }
  };
  function provChild(prov, afni, kids) {
    const p = PROV_CHILD[prov];
    if (!p || kids <= 0) return null;
    let max = null;
    if (p.pe) max = afni < 45000 ? 34.16 * 12 * kids : afni <= 80000 ? 24.16 * 12 * kids : 0;
    else if (p.perChildMonth) max = r2(p.perChildMonth * 12 * kids);
    else if (p.monthsByChild) { max = 0; for (let i = 0; i < kids; i++) max += p.monthsByChild[Math.min(i, 3)] * 12; max = r2(max); }
    else if (p.firstYear) { max = 0; for (let i = 0; i < kids; i++) max += p.firstYear[Math.min(i, 2)]; }
    const exact = !!p.pe || (p.reduceAbove != null && afni <= p.reduceAbove);
    return { name: p.name, text: p.text, amount: max, exact: exact, src: "t4114" };
  }
  function canadaBenefits(o) {
    const kids = (o.under6 || 0) + (o.age6to17 || 0);
    const afni = Math.max(0, Number(o.afni) || 0);
    const out = [];
    const c = ccb(afni, o.under6 || 0, o.age6to17 || 0);
    out.push({ id: "ccb", name: "Canada child benefit", eligible: kids > 0 ? (c > 0 ? "Likely" : "Income too high") : "Needs a child under 18", annual: c, perPayment: r2(c / 12), payments: 12, schedule: CCB.schedule, src: "ccb", exact: true });
    const g = cgeb(afni, !!o.married, Math.min(kids, 99));
    out.push({ id: "cgeb", name: "Canada Groceries and Essentials Benefit (formerly GST/HST credit)", eligible: g > 0 ? "Likely" : "Income too high", annual: g, perPayment: r2(g / 4), payments: 4, schedule: CGEB.schedule, src: "rc4210", exact: true });
    if (CWB.reconfigured.indexOf(o.prov) >= 0) {
      out.push({ id: "cwb", name: "Canada workers benefit", eligible: "Not available yet for this province", annual: null, schedule: CWB.schedule, src: "index", note: "Alberta, Quebec and Nunavut use different amounts under agreements with the federal government." });
    } else {
      const w = cwb(Number(o.working) || 0, afni, !!o.married || kids > 0);
      out.push({ id: "cwb", name: "Canada workers benefit (2026 tax year)", eligible: w > 0 ? "Likely" : ((Number(o.working) || 0) <= CWB.minWork ? "Needs over $3,000 working income" : "Income too high"), annual: w, perPayment: null, payments: 1, schedule: CWB.schedule, src: "ita", exact: true });
    }
    if (o.prov === "AB" && kids > 0) {
      const a = acfb(kids, Number(o.working) || 0, afni);
      const amt = a.base + a.working;
      out.push({ id: "acfb", name: "Alberta child and family benefit", eligible: (a.baseReduced || a.workingReduced) ? "Possibly (reduced)" : "Likely",
        annual: (a.baseReduced || a.workingReduced) ? null : r2(amt), upTo: r2(amt), perPayment: (a.baseReduced || a.workingReduced) ? null : r2(amt / 4), payments: 4, schedule: ACFB.schedule, src: "acfb",
        note: (a.baseReduced || a.workingReduced) ? "Your income is above the reduction threshold ($28,116 base / $47,115 working). Alberta does not publish the reduction rate on this page; use the CRA child and family benefits calculator for the exact amount." : "" });
    } else {
      const pc = provChild(o.prov, afni, kids);
      if (pc) out.push({ id: "prov", name: pc.name, eligible: pc.amount ? (pc.exact ? "Likely" : "Possibly (reduced)") : "Income too high", annual: pc.exact ? pc.amount : null, upTo: pc.amount, perPayment: pc.exact && pc.amount ? r2(pc.amount / 12) : null, payments: 12, schedule: "Monthly, with the CCB", src: "t4114", note: pc.text + (pc.exact ? "" : " Above the reduction threshold the exact amount needs the CRA calculator.") });
    }
    return out;
  }

  /* ---- Slip boxes and return lines ---- */
  const T4_BOXES = [
    { box: "14", label: "Employment income", line: "10100", use: "Gross pay for the income tax estimate" },
    { box: "16", label: "Employee's CPP contributions", line: "30800 / 22215 (via Schedule 8)", use: "Checks the CPP estimate" },
    { box: "16A", label: "Employee's second CPP contributions (CPP2)", line: "22215 (via Schedule 8)", use: "Checks the CPP2 estimate" },
    { box: "17", label: "Employee's QPP contributions (Quebec)", line: "30800 / 22215", use: "Quebec payroll" },
    { box: "18", label: "Employee's EI premiums", line: "31200", use: "Checks the EI estimate" },
    { box: "20", label: "RPP contributions", line: "20700", use: "Pension deduction" },
    { box: "22", label: "Income tax deducted", line: "43700", use: "Compared with estimated tax (refund or balance owing)" },
    { box: "24", label: "EI insurable earnings", line: "-", use: "Earnings EI was calculated on" },
    { box: "26", label: "CPP/QPP pensionable earnings", line: "-", use: "Earnings CPP was calculated on" },
    { box: "44", label: "Union dues", line: "21200", use: "Union dues deduction" },
    { box: "52", label: "Pension adjustment", line: "20600", use: "Not income or a deduction; sets next year's RRSP limit" },
    { box: "55", label: "Employee's PPIP premiums (Quebec)", line: "31205 (QC residents)", use: "QPIP" }
  ];
  const T1_LINES = [
    { line: "10100", label: "Employment income (T4 box 14)", src: "l10100" },
    { line: "20800", label: "RRSP deduction (from your RRSP contribution receipts)", src: "l20800" },
    { line: "23600", label: "Net income - used for benefits (adjusted family net income adds your spouse's line 23600)", src: "l23600" },
    { line: "26000", label: "Taxable income", src: "l26000" },
    { line: "43700", label: "Total income tax deducted (T4 box 22)", src: "l43700" }
  ];

  const COVERAGE = {
    CA: { tax: true, sales: true, benefits: true, slips: true },
    PH: { tax: false, sales: false, benefits: false, slips: false, reason: "BIR, SSS, PhilHealth and Pag-IBIG pages could not be read and verified this session, so no Philippine figures are included yet." }
  };

  const api = { SRC: SRC, FED: FED, PROV: PROV, CPP: CPP, QPP: QPP, EI: EI, QPIP: QPIP, PERIODS: PERIODS, SALES_CA: SALES_CA, CCB: CCB, CGEB: CGEB, CWB: CWB, ACFB: ACFB, PROV_CHILD: PROV_CHILD,
    T4_BOXES: T4_BOXES, T1_LINES: T1_LINES, COVERAGE: COVERAGE,
    bpaf: bpaf, bpamb: bpamb, contributions: contributions, federalTax: federalTax, provincialTax: provincialTax, ontarioHealthPremium: ontarioHealthPremium,
    canadaTakeHome: canadaTakeHome, salesRate: salesRate, addTax: addTax, removeTax: removeTax, ccb: ccb, cgeb: cgeb, cwb: cwb, acfb: acfb, provChild: provChild, canadaBenefits: canadaBenefits,
    disclaimer: "Estimate only, not tax or financial advice." };
  root.SpareTax = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
