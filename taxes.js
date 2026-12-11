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
    rq: { label: "Revenu Québec - Income tax rates (2026)", url: "https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/", year: "2026" },
    rqEmp: { label: "Revenu Québec - Employers: Principal Changes for 2026 (basic personal amount, QPP, QPIP)", url: "https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/employers-principal-changes-for-2026-1/", year: "2026" },
    qcParams: { label: "Finances Québec - Parameters of the Personal Income Tax System for 2026 (PDF)", url: "https://cdn-contenu.quebec.ca/cdn-contenu/adm/min/finances/publications-adm/parametres/AUTEN_IncomeTax2026.pdf", year: "2026" },
    birRR8: { label: "BIR Revenue Regulations No. 8-2018, Sec. 3 - income tax table effective Jan 1, 2023 onwards (PDF)", url: "https://bir-cdn.bir.gov.ph/local/pdf/RR%20No.%208-2018.pdf", year: "2023 onwards (applies to 2026)" },
    birRR11: { label: "BIR Revenue Regulations No. 11-2018 - withholding on compensation, Annex E (PDF)", url: "https://bir-cdn.bir.gov.ph/local/pdf/RR%20No.%2011-2018.pdf", year: "2023 onwards (applies to 2026)" },
    birRR13: { label: "BIR Revenue Regulations No. 13-2018 - VAT under TRAIN, 12% (PDF)", url: "https://bir-cdn.bir.gov.ph/local/pdf/RR%20No.%2013-2018%20Corrected%20Copy.pdf", year: "2018 onwards (applies to 2026)" },
    sss: { label: "SSS Circular No. 2024-006 - Schedule of SSS contributions effective January 2025 (PDF)", url: "https://www.sss.gov.ph/wp-content/uploads/2024/12/CI-2024-006-Publication.pdf", year: "Jan 2025 onwards (current in 2026)" },
    sssPay: { label: "SSS - Pay contributions (15% of MSC: employer 10%, employee 5%)", url: "https://www.sss.gov.ph/pay-contribution/", year: "2025 onwards (current in 2026)" },
    phic: { label: "PhilHealth Advisory No. 2026-0042 - premium 5% of monthly income", url: "https://www.philhealth.gov.ph/advisories/2026/PA2026-0042.pdf", year: "2026" },
    phic25: { label: "PhilHealth Advisory No. 2025-0002 - 5%, income floor P10,000, ceiling P100,000, shared equally", url: "https://www.philhealth.gov.ph/advisories/2025/PA2025-0002.pdf", year: "2025 onwards" },
    pagibig: { label: "DBM Circular Letter 2024-2 quoting Pag-IBIG Fund Circular No. 460 (max fund salary P10,000; 1%/2% employee, 2% employer)", url: "https://www.dbm.gov.ph/wp-content/uploads/Issuances/2024/Circular-Letter/CIRCULAR-LETTER-NO-2024-2-DATED-FEBRUARY-01-2024.pdf", year: "Feb 2024 onwards (current in 2026)" },
    dswd4ps: { label: "DSWD - Pantawid Pamilyang Pilipino Program (4Ps), RA 11310", url: "https://pantawid.dswd.gov.ph/about/", year: "2026" },
    t4a: { label: "CRA - T4A slip: Statement of Pension, Retirement, Annuity, and Other Income", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/tax-slips/understand-your-tax-slips/t4-slips/t4a-slip.html", year: "2026" },
    t4015: { label: "CRA T4015 T5 Guide - Return of Investment Income 2026", url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4015/t5-guide-return-investment-income.html", year: "2026" },
    t1form: { label: "CRA T1 Income Tax and Benefit Return 5006-R (2025 form; the 2026 form is not out yet)", url: "https://www.canada.ca/content/dam/cra-arc/formspubs/pbg/5006-r/5006-r-25e.pdf", year: "2025" },
    craBC: { label: "CRA - Province of British Columbia (BC family benefit, July 2026 - June 2027)", url: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/provincial-territorial-programs/province-british-columbia.html", year: "2026-27" },
    craAB: { label: "CRA - Province of Alberta (ACFB thresholds)", url: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/provincial-territorial-programs/province-alberta.html", year: "2026-27" },
    craSave: { label: "CRA - Benefits chart: contributions to savings and pension plans (group RRSP, TFSA)", url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/benefits-allowances/benefits-allowances-chart/saving-pensions.html", year: "2026" },
    t4130: { label: "CRA T4130 Employers' Guide - Taxable Benefits and Allowances (RRSP, TFSA)", url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4130/employers-guide-taxable-benefits-allowances.html", year: "2026" },
    ita6: { label: "Income Tax Act s. 6(1)(a)(i) - employer DPSP contributions are not an employment benefit", url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-6.html", year: "2026" },
    limits: { label: "CRA - MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE and YAMPE", url: "https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html", year: "2026" },
    secopt: { label: "CRA T4130 Employers' Guide - Taxable Benefits and Allowances: ESPP / security options (box 14, code 38; CPP yes, EI no)", url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4130/employers-guide-taxable-benefits-allowances.html", year: "2026" },
    tfsaRoom: { label: "CRA - TFSA contributions and contribution room", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/tax-free-savings-account/contributions.html", year: "2026" },
    rrspRoom: { label: "CRA - How contributions affect your RRSP deduction limit", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/contributing-a-rrsp-prpp/contributions-affect-your-rrsp-prpp-deduction-limit.html", year: "2026" },
    gbChart: { label: "CRA - Determine if a benefit is taxable (benefits chart: premiums and contributions to insurance plans; CPP yes, EI no for non-cash, T4 code 40)", url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/benefits-allowances/benefits-allowances-chart.html", year: "2026" },
    gbPremiums: { label: "CRA - Premiums and contributions to insurance plans (group term life, group sickness or accident, private health services plan)", url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/benefits-allowances/benefits-allowances-chart/premiums-contributions.html", year: "2026" },
    gbT4130: { label: "CRA T4130 Employers' Guide - Group term life, group sickness or accident (AD&D, critical illness taxable; wage-loss plans not), private health services plan premiums", url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4130/employers-guide-taxable-benefits-allowances.html", year: "2026" },
    it428: { label: "CRA IT-428 (archived) - Wage loss replacement plans: benefits are tax-free if the employee paid all premiums", url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/it428/archived-wage-loss-replacement-plans.html", year: "archived" },
    rqGroup: { label: "Revenu Québec - Contributions to a group insurance plan (including a private health services plan): taxable benefit in Québec", url: "https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/calculating-source-deductions-and-contributions/special-cases-source-deductions-and-employer-contributions/taxable-benefits/list-of-taxable-benefits/insurance-plans/contributions-to-a-group-insurance-plan-including-a-private-health-services-plan/", year: "2026" },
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
    // Quebec: Revenu Québec 2026 rates; KP are the cumulative constants of those brackets. Credit: 14% x basic personal amount.
    QC: { name: "Quebec", A: [0, 54345, 108680, 132245], V: [0.14, 0.19, 0.24, 0.2575], KP: [0, 2717.25, 8151.25, 10465.54], bpa: 18952, quebec: true, workerDeductionMax: 1450, src: "rq" }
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
  function contributions(gross, prov, insurable) {
    if (insurable == null) insurable = gross;
    const qc = prov === "QC";
    const P = qc ? QPP : CPP;
    const pensionable = Math.min(gross, P.ympe);
    const cpp = Math.min(P.max, pos(pensionable - P.exemption) * P.rate);
    const cpp2 = Math.min(P.max2, pos(Math.min(gross, P.yampe) - P.ympe) * P.rate2);
    const ei = Math.min(qc ? EI.maxPremiumQC : EI.maxPremium, Math.min(insurable, EI.max) * (qc ? EI.rateQC : EI.rate));
    const qpip = qc ? Math.min(QPIP.maxPremium, Math.min(insurable, QPIP.max) * QPIP.rate) : 0;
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
    if (p.quebec) {
      const t = pos(b.rate * A - b.k - low * p.bpa);
      return { tax: t, basic: t, surtax: 0, healthPremium: 0, reduction: 0, rate: b.rate, quebec: true };
    }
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
  /* Savings taken from pay (verified against CRA T4127 factor F, the CRA benefits chart, T4130 and ITA 6(1)(a)(i)):
     - employee RRSP through payroll: reduces income subject to tax (T4127 F), not CPP or EI
     - employee TFSA: after-tax, no tax effect
     - employer RRSP: taxable benefit (box 14, code 40) and pensionable; insurable only if the employee can withdraw it (cash);
       no tax is withheld when the employee can deduct it, so it is treated as both income and an RRSP deduction
     - employer TFSA: taxable, pensionable and insurable
     - employer DPSP: not an employment benefit (ITA 6(1)(a)(i)); reported as a pension adjustment (T4 box 52) */
  function perPeriodAmount(mode, value, grossPerPeriod) {
    const v = Math.max(0, Number(value) || 0);
    return mode === "pct" ? grossPerPeriod * v / 100 : v;
  }
  /* Employer match, shared by Taxes and Income > savings (a copy of this function lives in the budget logic; a test keeps them equal).
     o: { ee: employee contribution per pay, gross: gross per pay, ratio: match % (blank -> blankRatio), blankRatio, cap, capMode: "pct" | "amount", capOn: "employer" | "employee" }
     capOn "employer": employer = min(ratio x employee, cap)      e.g. 100% match, cap 4% of salary: employee 6% -> 4%, 2% -> 2%
     capOn "employee": employer = ratio x min(employee, cap)      e.g. 50% match on the first 3%:   employee 10% -> 1.5%, 2% -> 1% */
  function employerMatch(o) {
    const ee = Math.max(0, Number(o.ee) || 0), gross = Math.max(0, Number(o.gross) || 0);
    const blank = o.ratio === "" || o.ratio == null || isNaN(Number(o.ratio));
    const ratio = blank ? (o.blankRatio == null ? 0 : o.blankRatio) : Math.max(0, Number(o.ratio));
    const capN = Number(o.cap);
    const hasCap = o.cap !== "" && o.cap != null && capN > 0;
    const cap = !hasCap ? Infinity : (o.capMode === "amount" ? capN : gross * capN / 100);
    return o.capOn === "employee" ? Math.min(ee, cap) * ratio / 100 : Math.min(ee * ratio / 100, cap);
  }
  function payrollSavings(c, grossPerPeriod) {
    c = c || {};
    const eeRrsp = perPeriodAmount(c.rrspMode, c.rrspValue, grossPerPeriod);
    const eeTfsa = perPeriodAmount(c.tfsaMode, c.tfsaValue, grossPerPeriod);
    let er = 0;
    if (c.erType === "match") {
      const base = c.erMatchOn === "tfsa" ? eeTfsa : c.erMatchOn === "both" ? eeRrsp + eeTfsa : eeRrsp;
      // Cap applies to the employer's contribution (default, e.g. "up to 4% of salary"); saved plans from before v15 keep "my contribution".
      const capOn = c.erMatchCapOn === "employee" || c.erMatchCapOn === "employer" ? c.erMatchCapOn : ((c.erMatchPct || c.erMatchCap) ? "employee" : "employer");
      er = employerMatch({ ee: base, gross: grossPerPeriod, ratio: c.erMatchPct, blankRatio: 100, cap: c.erMatchCap, capMode: "pct", capOn: capOn });
    } else if (c.erType === "flat") er = Math.max(0, Number(c.erValue) || 0);
    else if (c.erType === "pct") er = grossPerPeriod * Math.max(0, Number(c.erValue) || 0) / 100;
    const acct = c.erAccount === "dpsp" || c.erAccount === "tfsa" ? c.erAccount : "rrsp";
    // ESPP: employee buys shares with after-tax pay; employer match is a security-options benefit (T4 box 14, code 38).
    const eeEspp = perPeriodAmount(c.esppMode, c.esppValue, grossPerPeriod);
    const erEspp = employerMatch({ ee: eeEspp, gross: grossPerPeriod, ratio: c.esppMatchPct, blankRatio: 0, cap: c.esppMatchCap, capMode: c.esppMatchCapMode === "amount" ? "amount" : "pct", capOn: "employee" });
    return { eeRrsp: eeRrsp, eeTfsa: eeTfsa, er: er, erAccount: acct, eeEspp: eeEspp, erEspp: erEspp, erWithdrawable: c.erWithdrawable !== false && c.erWithdrawable !== "0" };
  }
  /* Group benefits (Manulife, Sun Life, Canada Life, Great-West, Blue Cross, other). All amounts are per paycheque and typed by the user.
     Employee premiums come out of take-home after tax (no tax effect). Employer-paid parts:
     - group term life, AD&D / critical illness: taxable benefit (T4 box 14 + code 40); CPP yes, EI no (non-cash)
     - private health services plan (health / dental): not taxable federally; taxable for Québec income tax (RL-1 boxes A and J)
     - LTD and STD (wage-loss replacement plans paying periodic benefits): not a taxable benefit
     Sources: CRA benefits chart, CRA "Premiums and contributions to insurance plans", T4130, Revenu Québec group insurance page. */
  const GB_KINDS = [["health", "Health / dental"], ["life", "Life insurance"], ["add", "AD&D / critical illness"], ["ltd", "Long-term disability (LTD)"], ["std", "Short-term disability (STD)"]];
  const GB_CARRIERS = ["Manulife", "Sun Life", "Canada Life", "Great-West Life", "Blue Cross", "Other"];
  function groupBenefits(g, prov) {
    g = g || {};
    const n = function (pre, k) { return Math.max(0, Number(g[pre + k]) || 0); };
    const ee = {}, er = {};
    GB_KINDS.forEach(function (k) { ee[k[0]] = n("ee", k[0]); er[k[0]] = n("er", k[0]); });
    const qc = prov === "QC";
    const taxablePens = er.life + er.add;                 // federal and Québec: taxable + pensionable (CPP/QPP), not insurable
    const taxableOnly = qc ? er.health : 0;               // Québec income tax only (QPP/QPIP effect not modelled)
    const sum = function (o) { return o.health + o.life + o.add + o.ltd + o.std; };
    return { ee: ee, er: er, eeTotal: sum(ee), erTotal: sum(er), taxablePens: taxablePens, taxableOnly: taxableOnly,
      carrier: String(g.carrier || ""), any: sum(ee) + sum(er) > 0 };
  }
  function computeTax(gross, prov, rrspDeduct, rpp, union, erRrsp, erTfsa, erWithdrawable, erEspp, benPens, benTax) {
    erEspp = erEspp || 0; benPens = benPens || 0; benTax = benTax || 0;
    const pensionable = gross + erRrsp + erTfsa + erEspp + benPens;   // security options and taxable insurance benefits: pensionable
    const insurable = gross + erTfsa + (erWithdrawable ? erRrsp : 0); // security options: non-cash, not insurable
    const c = contributions(pensionable, prov, insurable);
    const income = gross + erRrsp + erTfsa + erEspp + benPens + benTax;
    const A = pos(income - rrspDeduct - erRrsp - rpp - union - c.cppEnhanced);
    let fedTax = federalTax(A, FED.R[0] * (c.cppBase + c.ei + c.qpip), gross).tax;
    if (prov === "QC") fedTax = fedTax * (1 - FED.abatementQC);
    const pr = provincialTax(prov, A, c, gross);
    return { c: c, A: A, fedTax: fedTax, pr: pr, provTax: pr ? pr.tax : 0 };
  }
  function canadaTakeHome(opts) {
    const periods = PERIODS[opts.frequency] || 26;
    const gpp = Math.max(0, Number(opts.pay) || 0);
    const gross = gpp * periods;
    const prov = opts.prov || "ON";
    const rrsp = Math.max(0, Number(opts.rrsp) || 0), rpp = Math.max(0, Number(opts.rpp) || 0), union = Math.max(0, Number(opts.union) || 0);
    const sv = payrollSavings(opts.contrib, gpp);
    const eeRrsp = sv.eeRrsp * periods, eeTfsa = sv.eeTfsa * periods, er = sv.er * periods;
    const erRrsp = sv.erAccount === "rrsp" ? er : 0, erTfsa = sv.erAccount === "tfsa" ? er : 0, erDpsp = sv.erAccount === "dpsp" ? er : 0;
    const eeEspp = sv.eeEspp * periods, erEspp = sv.erEspp * periods;
    const gb = groupBenefits(opts.groupBenefits, prov);
    const gbPens = gb.taxablePens * periods, gbTax = gb.taxableOnly * periods, gbEE = gb.eeTotal * periods;
    const t = computeTax(gross, prov, rrsp + eeRrsp, rpp, union, erRrsp, erTfsa, sv.erWithdrawable, erEspp, gbPens, gbTax);
    const c = t.c, fedTax = t.fedTax, provTax = t.provTax, pr = t.pr;
    const deductions = fedTax + provTax + c.cpp + c.cpp2 + c.ei + c.qpip + rpp + union;
    const savedEE = eeRrsp + eeTfsa + eeEspp;
    const noE = computeTax(gross, prov, rrsp + eeRrsp, rpp, union, erRrsp, erTfsa, sv.erWithdrawable, 0, gbPens, gbTax);
    const esppExtraTax = (fedTax + provTax + c.cpp + c.cpp2) - (noE.fedTax + noE.provTax + noE.c.cpp + noE.c.cpp2);
    const noG = computeTax(gross, prov, rrsp + eeRrsp, rpp, union, erRrsp, erTfsa, sv.erWithdrawable, erEspp, 0, 0);
    const gbExtraTax = (fedTax + provTax + c.cpp + c.cpp2) - (noG.fedTax + noG.provTax + noG.c.cpp + noG.c.cpp2);
    const net = gross - deductions - rrsp - savedEE - gbEE;
    // tax saved by the RRSP contributions (payroll + other): same pay without them
    const noR = computeTax(gross, prov, 0, rpp, union, erRrsp, erTfsa, sv.erWithdrawable, erEspp, gbPens, gbTax);
    const rrspTaxSaved = pos((noR.fedTax + noR.provTax) - (fedTax + provTax));
    let marginal = null;
    if (gross > 0) {
      const t2 = computeTax(gross + 100, prov, rrsp + eeRrsp, rpp, union, erRrsp, erTfsa, sv.erWithdrawable, erEspp, gbPens, gbTax);
      marginal = ((t2.fedTax + t2.provTax) - (fedTax + provTax)) / 100;
    }
    return {
      gross: r2(gross), taxable: r2(t.A), federal: r2(fedTax), provincial: pr ? r2(provTax) : null, provincialAvailable: !!pr,
      cpp: c.cpp, cpp2: c.cpp2, ei: c.ei, qpip: c.qpip, rrsp: r2(rrsp), rpp: r2(rpp), union: r2(union),
      savings: { eeRrsp: r2(eeRrsp), eeTfsa: r2(eeTfsa), erRrsp: r2(erRrsp), erTfsa: r2(erTfsa), erDpsp: r2(erDpsp), employee: r2(savedEE), employer: r2(er + erEspp), total: r2(savedEE + er + erEspp),
        perPeriod: { eeRrsp: r2(sv.eeRrsp), eeTfsa: r2(sv.eeTfsa), er: r2(sv.er), eeEspp: r2(sv.eeEspp), erEspp: r2(sv.erEspp) }, erAccount: sv.erAccount, rrspTaxSaved: r2(rrspTaxSaved),
        eeEspp: r2(eeEspp), erEspp: r2(erEspp), esppExtraTax: r2(esppExtraTax) },
      groupBenefits: { any: gb.any, carrier: gb.carrier, ee: gb.ee, er: gb.er,
        eePerPay: r2(gb.eeTotal), eeYear: r2(gbEE), erPerPay: r2(gb.erTotal), erYear: r2(gb.erTotal * periods),
        taxableBenefitYear: r2(gbPens + gbTax), taxableBenefitFederalYear: r2(gbPens), extraTaxYear: r2(gbExtraTax),
        notTaxedYear: r2(gb.erTotal * periods - gbPens - gbTax) },
      net: r2(net), perPeriod: r2(net / periods), perMonth: r2(net / 12), periods: periods,
      averageRate: gross > 0 ? (fedTax + provTax) / gross : 0, marginalRate: marginal,
      savingsRate: gross > 0 ? (savedEE + er) / gross : 0,
      detail: pr
    };
  }
  const SAVINGS_LIMITS = { rrspDollar2026: 33810, rrspPct: 18, tfsa2026: 7000, dpsp2026: 17695, src: "limits" };

  /* ---- Philippines (BIR RR 8-2018 / RR 11-2018, SSS Circular 2024-006, PhilHealth 2025-0002 / 2026-0042, Pag-IBIG Circular 460) ---- */
  const PH_TAX = { over: [0, 250000, 400000, 800000, 2000000, 8000000], base: [0, 0, 22500, 102500, 402500, 2202500], rate: [0, 0.15, 0.20, 0.25, 0.30, 0.35], nonTaxableBenefitsMax: 90000, src: "birRR8" };
  const PH_SSS = { minMSC: 5000, maxMSC: 35000, step: 500, eeRate: 0.05, erRate: 0.10, ecLow: 10, ecHigh: 30, ecHighFrom: 15000, src: "sss" };
  const PH_PHIC = { rate: 0.05, floor: 10000, ceiling: 100000, employeeShare: 0.5, src: "phic25" };
  const PH_HDMF = { maxFundSalary: 10000, lowSalary: 1500, eeLow: 0.01, ee: 0.02, er: 0.02, src: "pagibig" };
  const PH_VAT = { rate: 12, src: "birRR13" };
  function phIncomeTax(taxable) {
    const T = PH_TAX; let i = 0;
    for (let j = 0; j < T.over.length; j++) if (taxable > T.over[j]) i = j;
    return r2(T.base[i] + T.rate[i] * (taxable - T.over[i]));
  }
  function phSSS(monthly) {
    const S = PH_SSS;
    const msc = Math.min(S.maxMSC, Math.max(S.minMSC, S.step * Math.floor((monthly + 250) / S.step)));
    const ec = msc >= S.ecHighFrom ? S.ecHigh : S.ecLow;
    return { msc: msc, employee: r2(msc * S.eeRate), employer: r2(msc * S.erRate + ec), ec: ec };
  }
  function phPhilHealth(monthly) {
    const base = Math.min(PH_PHIC.ceiling, Math.max(PH_PHIC.floor, monthly));
    const total = r2(base * PH_PHIC.rate);
    return { total: total, employee: r2(total * PH_PHIC.employeeShare), employer: r2(total - total * PH_PHIC.employeeShare) };
  }
  function phPagIbig(monthly) {
    const fs = Math.min(PH_HDMF.maxFundSalary, monthly);
    return { employee: r2(fs * (monthly <= PH_HDMF.lowSalary ? PH_HDMF.eeLow : PH_HDMF.ee)), employer: r2(fs * PH_HDMF.er) };
  }
  function phTakeHome(opts) {
    const periods = PERIODS[opts.frequency] || 24;
    const gross = Math.max(0, Number(opts.pay) || 0) * periods;
    const monthly = gross / 12;
    const sss = phSSS(monthly), phic = phPhilHealth(monthly), hdmf = phPagIbig(monthly);
    const eeMonthly = sss.employee + phic.employee + hdmf.employee;
    const bonus = Math.max(0, Number(opts.bonus) || 0);
    const taxable = pos(gross - eeMonthly * 12 + pos(bonus - PH_TAX.nonTaxableBenefitsMax));
    const tax = phIncomeTax(taxable);
    const net = gross + bonus - tax - eeMonthly * 12;
    const t2 = phIncomeTax(taxable + 100);
    return { gross: r2(gross), bonus: r2(bonus), taxable: r2(taxable), incomeTax: tax, sss: sss, philhealth: phic, pagibig: hdmf,
      contributionsMonthly: r2(eeMonthly), contributionsYear: r2(eeMonthly * 12), employerMonthly: r2(sss.employer + phic.employer + hdmf.employer),
      net: r2(net), perPeriod: r2((gross - tax - eeMonthly * 12) / periods), perMonth: r2((gross - tax - eeMonthly * 12) / 12), periods: periods,
      averageRate: gross + bonus > 0 ? tax / (gross + bonus) : 0, marginalRate: gross > 0 ? (t2 - tax) / 100 : null };
  }
  const PH_4PS = { name: "Pantawid Pamilyang Pilipino Program (4Ps)", criteria: "Poor and near-poor families identified by DSWD, with members aged 0-18 or a pregnant member at the time of enumeration, who agree to the program's health and education conditions.", amounts: null, src: "dswd4ps" };
  function ph4ps(o) {
    const has = (Number(o.kids) || 0) > 0 || o.pregnant === "1";
    return { name: PH_4PS.name, eligible: has ? "Possibly - DSWD decides through its household assessment" : "Needs a child 0-18 or a pregnant member", criteria: PH_4PS.criteria, annual: null, src: "dswd4ps",
      note: "Grant amounts are not shown: DSWD's page lists them only as images, so they could not be verified as text this session (not available yet)." };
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
    BC: { name: "BC family benefit", exactFormula: "bc", text: "Up to $1,750 for the 1st child, $1,100 for the 2nd and $900 for each additional child a year; reduced above $30,176 adjusted family net income; up to $500 extra for single parents.", firstYear: [1750, 1100, 900], reduceAbove: 30176 },
    ON: { name: "Ontario child benefit", text: "Up to $146.66 a month per child under 18; reduced above $26,865 adjusted family net income.", perChildMonth: 146.66, reduceAbove: 26865 },
    NS: { name: "Nova Scotia child benefit", text: "$127.08 a month per child under 18 at lower incomes; between $26,000 and $34,000 it is $127.08 for the 1st child and $63.54 for each other child.", perChildMonth: 127.08, reduceAbove: 26000 },
    NB: { name: "New Brunswick child tax benefit", text: "Basic benefit of $20.83 a month per child; reduced above $20,000 adjusted family net income. Working income supplement up to $20.83 a month per family.", perChildMonth: 20.83, reduceAbove: 20000 },
    NL: { name: "Newfoundland and Labrador child benefit", text: "$157.33 a month for the 1st child, $166.83 for the 2nd, $179.16 for the 3rd and $192.50 for each other child; reduced above $20,397.", monthsByChild: [157.33, 166.83, 179.16, 192.5], reduceAbove: 20397 },
    PE: { name: "Prince Edward Island child benefit", text: "$34.16 a month per child under 18 if adjusted family net income is under $45,000; $24.16 between $45,000 and $80,000; nothing above $80,000.", pe: true },
    YT: { name: "Yukon child benefit", text: "Up to $80.50 a month per child; reduced above $35,000 adjusted family net income.", perChildMonth: 80.5, reduceAbove: 35000 },
    NT: { name: "Northwest Territories child benefit", text: "Monthly amounts depend on the number and ages of children (e.g. $67.91 for 1 child under 6, $54.33 for 1 child 6 to 17); reduced above $30,000 and ends at $80,000." },
    NU: { name: "Nunavut child benefit", text: "Basic benefit of $58 a month per child; reduced above $22,065 adjusted family net income.", perChildMonth: 58, reduceAbove: 22065 }
  };
  // BC family benefit, July 2026 - June 2027 (CRA province page): monthly amounts, 4% reduction above $30,176 to a floor, then 4% above $96,562.
  const BCFB = { first: 145.83, singleFirst: 41.66, second: 91.66, other: 75, floor: [64.58, 62.5, 60.41], t1: 30176, t2: 96562, rate: 0.04, src: "craBC" };
  function bcfb(afni, kids, single) {
    if (kids <= 0) return 0;
    let max = BCFB.first + (single ? BCFB.singleFirst : 0), floor = BCFB.floor[0];
    for (let i = 1; i < kids; i++) { max += i === 1 ? BCFB.second : BCFB.other; floor += i === 1 ? BCFB.floor[1] : BCFB.floor[2]; }
    max *= 12; floor *= 12;
    let amt = max;
    if (afni > BCFB.t1) amt = Math.max(Math.min(max, floor), max - BCFB.rate * (afni - BCFB.t1));
    if (afni >= BCFB.t2) amt = pos(Math.min(amt, floor) - BCFB.rate * (afni - BCFB.t2));
    return r2(amt);
  }
  function provChild(prov, afni, kids, single) {
    const p = PROV_CHILD[prov];
    if (!p || kids <= 0) return null;
    if (p.exactFormula === "bc") {
      const a = bcfb(afni, kids, single);
      return { name: p.name, text: "$145.83 a month for the 1st child (+$41.66 for a single parent), $91.66 for the 2nd and $75 for each other child; reduced by 4% above $30,176 down to a floor, then by 4% above $96,562.", amount: a, exact: true, src: "craBC" };
    }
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
        note: (a.baseReduced || a.workingReduced) ? "Your income is above the reduction threshold ($28,116 base / $47,115 working). The reduction rates are not published on alberta.ca or the CRA Alberta page, so the exact amount is not available yet; use the CRA child and family benefits calculator." : "" });
    } else {
      const pc = provChild(o.prov, afni, kids, !o.married);
      if (pc) out.push({ id: "prov", name: pc.name, eligible: pc.amount ? (pc.exact ? "Likely" : "Possibly (reduced)") : "Income too high", annual: pc.exact ? pc.amount : null, upTo: pc.amount, perPayment: pc.exact && pc.amount ? r2(pc.amount / 12) : null, payments: 12, schedule: "Monthly, with the CCB", src: pc.src || "t4114", note: pc.text + (pc.exact ? "" : " Above the reduction threshold the exact amount needs the CRA calculator.") });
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
  const T4A_BOXES = [
    { box: "016", label: "Pension or superannuation", line: "11500" },
    { box: "018", label: "Lump-sum payments", line: "13000" },
    { box: "020", label: "Self-employed commissions", line: "13899 (gross) / 13900 (net)" },
    { box: "022", label: "Income tax deducted", line: "43700" },
    { box: "024", label: "Annuities", line: "11500 (see line)" },
    { box: "028", label: "Other income", line: "13000 or 13499-14300" },
    { box: "048", label: "Fees for services", line: "13499-14300 (self-employment)" }
  ];
  const T5_BOXES = [
    { box: "10", label: "Actual amount of dividends other than eligible dividends" },
    { box: "11", label: "Taxable amount of dividends other than eligible dividends (box 10 + 15% gross-up)" },
    { box: "13", label: "Interest from Canadian sources" },
    { box: "14", label: "Other income from Canadian sources" },
    { box: "15", label: "Foreign income" },
    { box: "18", label: "Capital gains dividends" },
    { box: "24", label: "Actual amount of eligible dividends" },
    { box: "25", label: "Taxable amount of eligible dividends (box 24 + 38% gross-up)" },
    { box: "26", label: "Dividend tax credit for eligible dividends (15.0198% of box 25)" }
  ];
  const RRSP_RECEIPT = { text: "RRSP contribution receipts: claim them on Schedule 7 and line 20800. Receipts cover contributions from March 3, 2026 to March 1, 2027 for the 2026 return. Your limit is generally 18% of last year's earned income up to the yearly maximum, minus your pension adjustment (T4 box 52).", src: "l20800" };
  const T1_LINES = [
    { line: "15000", label: "Total income (line 15000 on the T1 return)", src: "t1form" },
    { line: "10100", label: "Employment income (T4 box 14)", src: "l10100" },
    { line: "20800", label: "RRSP deduction (from your RRSP contribution receipts)", src: "l20800" },
    { line: "23600", label: "Net income - used for benefits (adjusted family net income adds your spouse's line 23600)", src: "l23600" },
    { line: "26000", label: "Taxable income", src: "l26000" },
    { line: "43700", label: "Total income tax deducted (T4 box 22)", src: "l43700" }
  ];

  const COVERAGE = {
    CA: { tax: true, sales: true, benefits: true, slips: true },
    PH: { tax: true, sales: true, benefits: true, slips: false, slipsReason: "BIR Form 2316 could not be downloaded from bir.gov.ph this session, so its field mapping is not available yet." }
  };

  const api = { SRC: SRC, FED: FED, PROV: PROV, CPP: CPP, QPP: QPP, EI: EI, QPIP: QPIP, PERIODS: PERIODS, SALES_CA: SALES_CA, CCB: CCB, CGEB: CGEB, CWB: CWB, ACFB: ACFB, PROV_CHILD: PROV_CHILD,
    T4_BOXES: T4_BOXES, T1_LINES: T1_LINES, T4A_BOXES: T4A_BOXES, T5_BOXES: T5_BOXES, RRSP_RECEIPT: RRSP_RECEIPT, COVERAGE: COVERAGE, BCFB: BCFB, bcfb: bcfb,
    SAVINGS_LIMITS: SAVINGS_LIMITS, payrollSavings: payrollSavings, employerMatch: employerMatch, groupBenefits: groupBenefits, GB_KINDS: GB_KINDS, GB_CARRIERS: GB_CARRIERS, PH_TAX: PH_TAX, PH_SSS: PH_SSS, PH_PHIC: PH_PHIC, PH_HDMF: PH_HDMF, PH_VAT: PH_VAT, PH_4PS: PH_4PS,
    phIncomeTax: phIncomeTax, phSSS: phSSS, phPhilHealth: phPhilHealth, phPagIbig: phPagIbig, phTakeHome: phTakeHome, ph4ps: ph4ps,
    bpaf: bpaf, bpamb: bpamb, contributions: contributions, federalTax: federalTax, provincialTax: provincialTax, ontarioHealthPremium: ontarioHealthPremium,
    canadaTakeHome: canadaTakeHome, salesRate: salesRate, addTax: addTax, removeTax: removeTax, ccb: ccb, cgeb: cgeb, cwb: cwb, acfb: acfb, provChild: provChild, canadaBenefits: canadaBenefits,
    disclaimer: "Estimate only, not tax or financial advice." };
  root.SpareTax = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
