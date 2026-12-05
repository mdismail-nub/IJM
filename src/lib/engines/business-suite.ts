import { PageSizes, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import QRCode from "qrcode";
import { escapeHtmlText } from "./bold-text";
import {
  getBoolVal,
  getNumberVal,
  getStringVal,
  type EngineRunResult,
  type EngineToolSpec,
  type EngineValues,
} from "./types";

const SUB_FIN = "Finance & Calculators";
const SUB_SAAS = "SaaS, Marketing & Ops";
const SUB_DOC = "Business Documents & Billing";

function bizSpec(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  fields: EngineToolSpec["fields"],
  run: (v: EngineValues) => EngineRunResult | Promise<EngineRunResult>,
  subcategory = SUB_FIN,
  extra?: Partial<EngineToolSpec>,
): EngineToolSpec {
  return {
    slug,
    family: "business-extra",
    categorySlug: "business-tools",
    subcategory,
    name,
    desc,
    keywords,
    inputTypes: extra?.inputTypes ?? ["number"],
    outputTypes: extra?.outputTypes ?? ["metrics", "table"],
    capabilities: extra?.capabilities ?? ["business-math"],
    fields,
    run: (v) => run(v),
  };
}

function fmtMoney(n: number, sym = "$"): string {
  if (!Number.isFinite(n)) return "—";
  const sign = n < 0 ? "-" : "";
  return `${sign}${sym}${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

async function generateSimpleBizPdf(
  docTitle: string,
  docId: string,
  fromName: string,
  toName: string,
  rows: { desc: string; qty: number; rate: number }[],
  notes: string,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage(PageSizes.A4);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const reg = await doc.embedFont(StandardFonts.Helvetica);
  page.drawRectangle({ x: 0, y: 760, width: 595, height: 82, color: rgb(0.08, 0.08, 0.1) });
  page.drawText(docTitle.toUpperCase(), {
    x: 48,
    y: 800,
    size: 20,
    font: bold,
    color: rgb(0.84, 0.96, 0.22),
  });
  page.drawText(`# ${docId}`, { x: 48, y: 778, size: 11, font: reg, color: rgb(0.95, 0.95, 0.95) });
  page.drawText(`From: ${fromName}`, {
    x: 48,
    y: 720,
    size: 11,
    font: bold,
    color: rgb(0.1, 0.1, 0.12),
  });
  page.drawText(`To: ${toName}`, {
    x: 320,
    y: 720,
    size: 11,
    font: bold,
    color: rgb(0.1, 0.1, 0.12),
  });

  let y = 670;
  page.drawRectangle({ x: 48, y: y - 6, width: 499, height: 22, color: rgb(0.94, 0.94, 0.96) });
  page.drawText("Description", { x: 56, y, size: 10, font: bold, color: rgb(0.1, 0.1, 0.12) });
  page.drawText("Qty", { x: 340, y, size: 10, font: bold, color: rgb(0.1, 0.1, 0.12) });
  page.drawText("Unit", { x: 400, y, size: 10, font: bold, color: rgb(0.1, 0.1, 0.12) });
  page.drawText("Total", { x: 475, y, size: 10, font: bold, color: rgb(0.1, 0.1, 0.12) });
  y -= 26;

  let grand = 0;
  for (const r of rows) {
    const lineTotal = r.qty * r.rate;
    grand += lineTotal;
    page.drawText(r.desc.slice(0, 44), {
      x: 56,
      y,
      size: 10,
      font: reg,
      color: rgb(0.15, 0.15, 0.18),
    });
    page.drawText(String(r.qty), { x: 340, y, size: 10, font: reg, color: rgb(0.15, 0.15, 0.18) });
    page.drawText(fmtMoney(r.rate), {
      x: 400,
      y,
      size: 10,
      font: reg,
      color: rgb(0.15, 0.15, 0.18),
    });
    page.drawText(fmtMoney(lineTotal), {
      x: 475,
      y,
      size: 10,
      font: reg,
      color: rgb(0.15, 0.15, 0.18),
    });
    y -= 20;
  }
  y -= 10;
  page.drawText(`Total: ${fmtMoney(grand)}`, {
    x: 420,
    y,
    size: 13,
    font: bold,
    color: rgb(0.08, 0.08, 0.1),
  });
  if (notes.trim()) {
    page.drawText(`Notes: ${notes.slice(0, 90)}`, {
      x: 48,
      y: Math.max(60, y - 40),
      size: 9.5,
      font: reg,
      color: rgb(0.4, 0.4, 0.45),
    });
  }
  doc.setTitle(`${docTitle} ${docId}`);
  return doc.save();
}

function parseLineItemsText(raw: string): { desc: string; qty: number; rate: number }[] {
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const parts = l.split(",").map((s) => s.trim());
      return {
        desc: parts[0] || "Item",
        qty: Math.max(0, Number(parts[1] ?? 1) || 1),
        rate: Number(parts[2] ?? 0) || 0,
      };
    });
}

// ============================================================================
// 75 DISTINCT BUSINESS, FINANCE, SAAS, ACCOUNTING, DOCS & OPS TOOLS
// ============================================================================

export const BUSINESS_SUITE_TOOLS: EngineToolSpec[] = [
  // 1
  bizSpec(
    "compound-interest-calculator",
    "Compound Interest & Contribution Growth",
    "Project investment balance, principal vs contributions vs compound interest earned across monthly, quarterly, or annual compounding.",
    ["compound interest", "savings growth", "investment calculator", "apy"],
    [
      {
        key: "principal",
        label: "Starting Principal ($)",
        type: "number",
        defaultValue: 10000,
        min: 0,
      },
      {
        key: "monthlyContrib",
        label: "Monthly Contribution ($)",
        type: "number",
        defaultValue: 500,
        min: 0,
      },
      {
        key: "ratePct",
        label: "Annual Interest Rate (%)",
        type: "number",
        defaultValue: 7.5,
        min: 0,
        max: 100,
        step: 0.1,
      },
      { key: "years", label: "Years", type: "number", defaultValue: 10, min: 1, max: 60 },
      {
        key: "freq",
        label: "Compounding",
        type: "select",
        defaultValue: "12",
        options: [
          { label: "Monthly (12/yr)", value: "12" },
          { label: "Quarterly (4/yr)", value: "4" },
          { label: "Annually (1/yr)", value: "1" },
        ],
      },
    ],
    (v) => {
      const P = Math.max(0, getNumberVal(v, "principal", 10000));
      const pmt = Math.max(0, getNumberVal(v, "monthlyContrib", 500));
      const r = Math.max(0, getNumberVal(v, "ratePct", 7.5)) / 100;
      const yrs = Math.max(1, Math.min(60, Math.trunc(getNumberVal(v, "years", 10))));
      const n = Number(getStringVal(v, "freq", "12"));
      let bal = P;
      let totalContrib = P;
      const rows: string[][] = [];
      for (let y = 1; y <= yrs; y++) {
        for (let m = 1; m <= 12; m++) {
          bal += pmt;
          totalContrib += pmt;
          if (n === 12 || (n === 4 && m % 3 === 0) || (n === 1 && m === 12)) {
            bal *= 1 + r / n;
          }
        }
        rows.push([
          `Year ${y}`,
          fmtMoney(totalContrib),
          fmtMoney(bal - totalContrib),
          fmtMoney(bal),
        ]);
      }
      return {
        ok: true,
        metrics: [
          { label: "Final Balance", value: fmtMoney(bal), tone: "accent" },
          { label: "Total Contributed", value: fmtMoney(totalContrib) },
          { label: "Interest Earned", value: fmtMoney(bal - totalContrib) },
        ],
        table: {
          title: "Year-by-Year Schedule",
          headers: ["Year", "Contributed", "Interest", "End Balance"],
          rows,
        },
      };
    },
  ),

  // 2
  bizSpec(
    "simple-interest-calculator",
    "Simple Interest & Maturity Calculator",
    "Compute simple interest (I = P × r × t) and total repayment maturity value over days, months, or years.",
    ["simple interest", "maturity value", "short term loan interest"],
    [
      { key: "principal", label: "Principal ($)", type: "number", defaultValue: 5000, min: 0 },
      {
        key: "ratePct",
        label: "Annual Rate (%)",
        type: "number",
        defaultValue: 6,
        min: 0,
        step: 0.1,
      },
      { key: "months", label: "Duration (Months)", type: "number", defaultValue: 18, min: 1 },
    ],
    (v) => {
      const p = Math.max(0, getNumberVal(v, "principal", 5000));
      const r = Math.max(0, getNumberVal(v, "ratePct", 6)) / 100;
      const m = Math.max(1, getNumberVal(v, "months", 18));
      const interest = p * r * (m / 12);
      return {
        ok: true,
        metrics: [
          { label: "Interest", value: fmtMoney(interest), tone: "accent" },
          { label: "Total Maturity", value: fmtMoney(p + interest) },
          { label: "Monthly Interest", value: fmtMoney(interest / m) },
        ],
      };
    },
  ),

  // 3
  bizSpec(
    "roi-cagr-calculator",
    "ROI & Annualized CAGR Calculator",
    "Calculate Return on Investment (ROI %), net profit, and Compound Annual Growth Rate (CAGR) over any holding period.",
    ["roi calculator", "cagr calculator", "annualized return", "investment return"],
    [
      {
        key: "initial",
        label: "Initial Investment ($)",
        type: "number",
        defaultValue: 15000,
        min: 1,
      },
      { key: "finalVal", label: "Final Value ($)", type: "number", defaultValue: 26500, min: 0 },
      {
        key: "years",
        label: "Holding Period (Years)",
        type: "number",
        defaultValue: 3.5,
        min: 0.1,
        step: 0.5,
      },
    ],
    (v) => {
      const init = Math.max(0.01, getNumberVal(v, "initial", 15000));
      const fin = Math.max(0, getNumberVal(v, "finalVal", 26500));
      const yrs = Math.max(0.1, getNumberVal(v, "years", 3.5));
      const roi = ((fin - init) / init) * 100;
      const cagr = (Math.pow(fin / init, 1 / yrs) - 1) * 100;
      return {
        ok: true,
        metrics: [
          { label: "Net Gain", value: fmtMoney(fin - init), tone: "accent" },
          { label: "Total ROI", value: `${roi.toFixed(2)}%` },
          { label: "Annualized CAGR", value: `${cagr.toFixed(2)}%` },
        ],
      };
    },
  ),

  // 4
  bizSpec(
    "break-even-calculator",
    "Break-Even Point & Margin of Safety Calculator",
    "Find exact break-even unit volume, break-even revenue, contribution margin per unit, and profit at target volume.",
    ["break even calculator", "fixed costs", "unit economics", "contribution margin"],
    [
      { key: "fixedCosts", label: "Fixed Costs ($)", type: "number", defaultValue: 18000, min: 0 },
      {
        key: "price",
        label: "Selling Price per Unit ($)",
        type: "number",
        defaultValue: 49,
        min: 0.01,
      },
      {
        key: "variableCost",
        label: "Variable Cost per Unit ($)",
        type: "number",
        defaultValue: 19,
        min: 0,
      },
      {
        key: "targetUnits",
        label: "Projected Sales Volume (Units)",
        type: "number",
        defaultValue: 900,
        min: 0,
      },
    ],
    (v) => {
      const fc = Math.max(0, getNumberVal(v, "fixedCosts", 18000));
      const p = getNumberVal(v, "price", 49);
      const vc = getNumberVal(v, "variableCost", 19);
      const target = Math.max(0, getNumberVal(v, "targetUnits", 900));
      const cm = p - vc;
      if (cm <= 0)
        return {
          ok: false,
          error: "Selling price must exceed variable cost per unit to break even.",
        };
      const beUnits = Math.ceil(fc / cm);
      const beRev = beUnits * p;
      const projProfit = target * cm - fc;
      return {
        ok: true,
        metrics: [
          { label: "Break-Even Units", value: beUnits.toLocaleString(), tone: "accent" },
          { label: "Break-Even Revenue", value: fmtMoney(beRev) },
          {
            label: "Unit Contribution Margin",
            value: `${fmtMoney(cm)} (${((cm / p) * 100).toFixed(1)}%)`,
          },
          {
            label: "Profit at Target",
            value: fmtMoney(projProfit),
            tone: projProfit >= 0 ? "accent" : "warn",
          },
        ],
      };
    },
  ),

  // 5
  bizSpec(
    "markup-margin-matrix",
    "Markup ⇄ Gross Margin Conversion Table",
    "Generate a side-by-side Margin vs Markup reference matrix and convert unit costs into tiered retail/wholesale prices.",
    ["markup vs margin", "pricing matrix", "wholesale pricing"],
    [{ key: "cost", label: "Unit Cost ($)", type: "number", defaultValue: 25, min: 0.01 }],
    (v) => {
      const cost = Math.max(0.01, getNumberVal(v, "cost", 25));
      const margins = [10, 15, 20, 25, 30, 35, 40, 50, 60, 70];
      const rows = margins.map((m) => {
        const price = cost / (1 - m / 100);
        const markup = ((price - cost) / cost) * 100;
        return [`${m}%`, `${markup.toFixed(1)}%`, fmtMoney(price), fmtMoney(price - cost)];
      });
      return {
        ok: true,
        table: {
          title: `Pricing Matrix for ${fmtMoney(cost)} Cost`,
          headers: ["Gross Margin", "Equiv. Markup", "Selling Price", "Profit/Unit"],
          rows,
        },
      };
    },
  ),

  // 6
  bizSpec(
    "stripe-paypal-fee-calculator",
    "Stripe / PayPal Fee & Gross-Up Calculator",
    "Calculate net payout after processing fees (e.g. 2.9% + $0.30) AND exact invoice gross-up amount to receive your full target.",
    ["stripe fee calculator", "paypal fee", "gross up invoice", "merchant fee"],
    [
      {
        key: "amount",
        label: "Target or Charge Amount ($)",
        type: "number",
        defaultValue: 1000,
        min: 1,
      },
      {
        key: "pctFee",
        label: "Percentage Fee (%)",
        type: "number",
        defaultValue: 2.9,
        min: 0,
        max: 30,
        step: 0.1,
      },
      {
        key: "fixedFee",
        label: "Fixed Per-Transaction Fee ($)",
        type: "number",
        defaultValue: 0.3,
        min: 0,
        step: 0.05,
      },
    ],
    (v) => {
      const amt = Math.max(1, getNumberVal(v, "amount", 1000));
      const pct = Math.max(0, getNumberVal(v, "pctFee", 2.9)) / 100;
      const fix = Math.max(0, getNumberVal(v, "fixedFee", 0.3));
      const fee = amt * pct + fix;
      const netIfCharged = amt - fee;
      const chargeToKeepFull = (amt + fix) / Math.max(0.01, 1 - pct);
      return {
        ok: true,
        metrics: [
          {
            label: `Charge to Keep ${fmtMoney(amt)}`,
            value: fmtMoney(chargeToKeepFull),
            tone: "accent",
          },
          { label: `Net if Charging ${fmtMoney(amt)}`, value: fmtMoney(netIfCharged) },
          { label: "Fee Deducted", value: fmtMoney(fee) },
        ],
      };
    },
  ),

  // 7
  bizSpec(
    "freelance-hourly-rate-calculator",
    "Freelance Hourly & Day Rate Calculator",
    "Reverse-engineer sustainable freelance hourly and daily billing rates from target take-home income, business expenses, taxes, and billable hours.",
    ["freelance rate", "consultant hourly rate", "day rate calculator"],
    [
      {
        key: "targetNet",
        label: "Target Annual Net Income ($)",
        type: "number",
        defaultValue: 95000,
        min: 1000,
      },
      {
        key: "annualExpenses",
        label: "Annual Business Overhead ($)",
        type: "number",
        defaultValue: 8000,
        min: 0,
      },
      {
        key: "taxPct",
        label: "Effective Tax Rate (%)",
        type: "number",
        defaultValue: 25,
        min: 0,
        max: 60,
      },
      {
        key: "billableWeeks",
        label: "Working Weeks / Year",
        type: "number",
        defaultValue: 46,
        min: 10,
        max: 52,
      },
      {
        key: "billableHoursWk",
        label: "Billable Hours / Week",
        type: "number",
        defaultValue: 28,
        min: 5,
        max: 60,
      },
    ],
    (v) => {
      const net = Math.max(0, getNumberVal(v, "targetNet", 95000));
      const exp = Math.max(0, getNumberVal(v, "annualExpenses", 8000));
      const tax = Math.min(0.65, Math.max(0, getNumberVal(v, "taxPct", 25) / 100));
      const wks = Math.max(1, getNumberVal(v, "billableWeeks", 46));
      const hrs = Math.max(1, getNumberVal(v, "billableHoursWk", 28));
      const requiredGross = net / (1 - tax) + exp;
      const totalBillableHours = wks * hrs;
      const hourly = requiredGross / totalBillableHours;
      return {
        ok: true,
        metrics: [
          { label: "Recommended Hourly Rate", value: fmtMoney(hourly), tone: "accent" },
          { label: "Day Rate (8h)", value: fmtMoney(hourly * 8) },
          { label: "Required Gross Revenue", value: fmtMoney(requiredGross) },
          { label: "Annual Billable Hours", value: String(totalBillableHours) },
        ],
      };
    },
  ),

  // 8
  bizSpec(
    "project-scope-quote-estimator",
    "Project Cost & Scope Buffer Estimator",
    "Calculate bottom-up project pricing with role hours, hourly rate, contingency buffer %, and target margin.",
    ["project estimator", "agency quote", "scope buffer calculator"],
    [
      { key: "hours", label: "Estimated Base Hours", type: "number", defaultValue: 80, min: 1 },
      { key: "rate", label: "Blended Hourly Rate ($)", type: "number", defaultValue: 110, min: 1 },
      {
        key: "bufferPct",
        label: "Risk / Contingency Buffer (%)",
        type: "number",
        defaultValue: 15,
        min: 0,
        max: 100,
      },
      {
        key: "discountPct",
        label: "Client Retainer Discount (%)",
        type: "number",
        defaultValue: 0,
        min: 0,
        max: 50,
      },
    ],
    (v) => {
      const h = Math.max(1, getNumberVal(v, "hours", 80));
      const r = Math.max(1, getNumberVal(v, "rate", 110));
      const buf = Math.max(0, getNumberVal(v, "bufferPct", 15)) / 100;
      const disc = Math.max(0, getNumberVal(v, "discountPct", 0)) / 100;
      const base = h * r;
      const buffered = base * (1 + buf);
      const finalQuote = buffered * (1 - disc);
      return {
        ok: true,
        metrics: [
          { label: "Final Client Quote", value: fmtMoney(finalQuote), tone: "accent" },
          { label: "Base Labor", value: fmtMoney(base) },
          { label: "Buffer Hours", value: `${(h * buf).toFixed(1)} hrs` },
        ],
      };
    },
  ),

  // 9
  bizSpec(
    "startup-runway-burn-calculator",
    "Startup Burn Rate & Cash Runway Calculator",
    "Calculate net monthly burn, zero-cash runway months, and growth-adjusted runway given monthly revenue growth.",
    ["burn rate", "startup runway", "cash runway", "zero cash date"],
    [
      { key: "cash", label: "Cash in Bank ($)", type: "number", defaultValue: 450000, min: 0 },
      {
        key: "monthlySpend",
        label: "Gross Monthly Operating Expenses ($)",
        type: "number",
        defaultValue: 55000,
        min: 1,
      },
      {
        key: "monthlyRev",
        label: "Current Monthly Revenue ($)",
        type: "number",
        defaultValue: 18000,
        min: 0,
      },
      {
        key: "revGrowthPct",
        label: "Monthly Revenue Growth (%)",
        type: "number",
        defaultValue: 8,
        min: 0,
        max: 100,
      },
    ],
    (v) => {
      let cash = Math.max(0, getNumberVal(v, "cash", 450000));
      const spend = Math.max(1, getNumberVal(v, "monthlySpend", 55000));
      let rev = Math.max(0, getNumberVal(v, "monthlyRev", 18000));
      const g = Math.max(0, getNumberVal(v, "revGrowthPct", 8)) / 100;
      const netBurn = spend - rev;
      const staticRunway = netBurn <= 0 ? Infinity : cash / netBurn;
      let months = 0;
      const rows: string[][] = [];
      while (cash > 0 && months < 60) {
        months++;
        const mBurn = spend - rev;
        cash = Math.max(0, cash - mBurn);
        if (months <= 24)
          rows.push([`Month ${months}`, fmtMoney(rev), fmtMoney(mBurn), fmtMoney(cash)]);
        rev *= 1 + g;
        if (mBurn <= 0 && cash > 0 && months >= 12) break;
      }
      return {
        ok: true,
        metrics: [
          {
            label: "Net Monthly Burn",
            value: netBurn <= 0 ? "Cash-Flow Positive" : fmtMoney(netBurn),
            tone: netBurn <= 0 ? "accent" : "default",
          },
          {
            label: "Flat Runway",
            value: Number.isFinite(staticRunway) ? `${staticRunway.toFixed(1)} mo` : "∞",
          },
          {
            label: "Growth-Adjusted Runway",
            value: cash > 0 ? "Cash-Flow Positive (<60m)" : `${months} months`,
            tone: "accent",
          },
        ],
        table: {
          title: "24-Month Cash Projection",
          headers: ["Month", "Revenue", "Net Burn", "End Cash"],
          rows,
        },
      };
    },
    SUB_SAAS,
  ),

  // 10
  bizSpec(
    "cac-ltv-saas-calculator",
    "SaaS CAC, LTV & Payback Period Calculator",
    "Compute Customer Acquisition Cost (CAC), Lifetime Value (LTV), LTV:CAC ratio, and gross-margin-adjusted CAC payback months.",
    ["cac ltv calculator", "saas metrics", "payback period", "churn"],
    [
      {
        key: "salesMktSpend",
        label: "Monthly Sales & Marketing Spend ($)",
        type: "number",
        defaultValue: 25000,
        min: 0,
      },
      {
        key: "newCustomers",
        label: "New Customers Acquired / Month",
        type: "number",
        defaultValue: 50,
        min: 1,
      },
      {
        key: "arpa",
        label: "Monthly ARPA ($/customer)",
        type: "number",
        defaultValue: 120,
        min: 1,
      },
      {
        key: "grossMarginPct",
        label: "Gross Margin (%)",
        type: "number",
        defaultValue: 80,
        min: 1,
        max: 100,
      },
      {
        key: "churnPct",
        label: "Monthly Logo Churn (%)",
        type: "number",
        defaultValue: 3,
        min: 0.1,
        max: 100,
        step: 0.1,
      },
    ],
    (v) => {
      const spend = Math.max(0, getNumberVal(v, "salesMktSpend", 25000));
      const cust = Math.max(1, getNumberVal(v, "newCustomers", 50));
      const arpa = Math.max(1, getNumberVal(v, "arpa", 120));
      const gm = Math.max(0.01, getNumberVal(v, "grossMarginPct", 80) / 100);
      const churn = Math.max(0.001, getNumberVal(v, "churnPct", 3) / 100);
      const cac = spend / cust;
      const ltv = (arpa * gm) / churn;
      const ratio = ltv / Math.max(1, cac);
      const paybackMo = cac / (arpa * gm);
      return {
        ok: true,
        metrics: [
          {
            label: "LTV : CAC Ratio",
            value: `${ratio.toFixed(2)}×`,
            tone: ratio >= 3 ? "accent" : "warn",
          },
          { label: "CAC", value: fmtMoney(cac) },
          { label: "Customer LTV", value: fmtMoney(ltv) },
          { label: "CAC Payback", value: `${paybackMo.toFixed(1)} months` },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 11
  bizSpec(
    "saas-mrr-arr-nrr-calculator",
    "SaaS MRR, ARR & Net Revenue Retention (NRR)",
    "Calculate Ending MRR, Annual Recurring Revenue (ARR), Net Revenue Retention %, and Gross Revenue Retention %.",
    ["mrr calculator", "arr", "net revenue retention", "nrr", "saas growth"],
    [
      { key: "startMrr", label: "Starting MRR ($)", type: "number", defaultValue: 40000, min: 1 },
      { key: "newMrr", label: "New Business MRR ($)", type: "number", defaultValue: 6500, min: 0 },
      {
        key: "expansionMrr",
        label: "Expansion / Upgrade MRR ($)",
        type: "number",
        defaultValue: 4200,
        min: 0,
      },
      {
        key: "contractionMrr",
        label: "Contraction / Downgrade MRR ($)",
        type: "number",
        defaultValue: 900,
        min: 0,
      },
      { key: "churnedMrr", label: "Churned MRR ($)", type: "number", defaultValue: 1400, min: 0 },
    ],
    (v) => {
      const start = Math.max(1, getNumberVal(v, "startMrr", 40000));
      const newM = Math.max(0, getNumberVal(v, "newMrr", 6500));
      const exp = Math.max(0, getNumberVal(v, "expansionMrr", 4200));
      const cont = Math.max(0, getNumberVal(v, "contractionMrr", 900));
      const churn = Math.max(0, getNumberVal(v, "churnedMrr", 1400));
      const endMrr = start + newM + exp - cont - churn;
      const nrr = ((start + exp - cont - churn) / start) * 100;
      const grr = ((start - cont - churn) / start) * 100;
      return {
        ok: true,
        metrics: [
          { label: "Ending MRR", value: fmtMoney(endMrr), tone: "accent" },
          { label: "Annualized ARR", value: fmtMoney(endMrr * 12) },
          {
            label: "Net Retention (NRR)",
            value: `${nrr.toFixed(1)}%`,
            tone: nrr >= 100 ? "accent" : "warn",
          },
          { label: "Gross Retention (GRR)", value: `${grr.toFixed(1)}%` },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 12
  bizSpec(
    "ecommerce-unit-economics",
    "E-Commerce Product Margin & Ad ROAS Calculator",
    "Compute true net profit per order after COGS, shipping, payment fees, return allowance, and ad CAC.",
    ["ecommerce margin", "shopify profit calculator", "roas break even", "fba calculator"],
    [
      { key: "price", label: "Retail Order Price ($)", type: "number", defaultValue: 68, min: 1 },
      { key: "cogs", label: "Product COGS ($)", type: "number", defaultValue: 18, min: 0 },
      {
        key: "shipping",
        label: "Fulfillment & Shipping ($)",
        type: "number",
        defaultValue: 7.5,
        min: 0,
      },
      {
        key: "adCpa",
        label: "Ad Spend per Order (CPA $)",
        type: "number",
        defaultValue: 16,
        min: 0,
      },
      {
        key: "returnPct",
        label: "Expected Return Rate (%)",
        type: "number",
        defaultValue: 4,
        min: 0,
        max: 50,
      },
    ],
    (v) => {
      const p = Math.max(1, getNumberVal(v, "price", 68));
      const cogs = Math.max(0, getNumberVal(v, "cogs", 18));
      const ship = Math.max(0, getNumberVal(v, "shipping", 7.5));
      const cpa = Math.max(0, getNumberVal(v, "adCpa", 16));
      const ret = p * (Math.max(0, getNumberVal(v, "returnPct", 4)) / 100);
      const fee = p * 0.029 + 0.3;
      const net = p - cogs - ship - cpa - fee - ret;
      const breakEvenRoas = p / Math.max(0.01, p - cogs - ship - fee - ret);
      return {
        ok: true,
        metrics: [
          { label: "Net Profit / Order", value: fmtMoney(net), tone: net > 0 ? "accent" : "warn" },
          { label: "Net Margin", value: `${((net / p) * 100).toFixed(1)}%` },
          { label: "Break-Even ROAS", value: `${breakEvenRoas.toFixed(2)}×` },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 13
  bizSpec(
    "inventory-eoq-reorder",
    "Inventory EOQ & Reorder Point Calculator",
    "Compute Economic Order Quantity (Wilson EOQ formula), optimal orders per year, and safety-stock Reorder Point (ROP).",
    ["eoq calculator", "reorder point", "safety stock", "inventory optimization"],
    [
      {
        key: "annualDemand",
        label: "Annual Demand (units)",
        type: "number",
        defaultValue: 4800,
        min: 1,
      },
      {
        key: "orderCost",
        label: "Fixed Cost per Order ($)",
        type: "number",
        defaultValue: 75,
        min: 0.01,
      },
      {
        key: "holdingCost",
        label: "Annual Holding Cost / Unit ($)",
        type: "number",
        defaultValue: 4.5,
        min: 0.01,
      },
      {
        key: "leadDays",
        label: "Supplier Lead Time (days)",
        type: "number",
        defaultValue: 10,
        min: 0,
      },
      { key: "safetyDays", label: "Safety Buffer (days)", type: "number", defaultValue: 5, min: 0 },
    ],
    (v) => {
      const D = Math.max(1, getNumberVal(v, "annualDemand", 4800));
      const S = Math.max(0.01, getNumberVal(v, "orderCost", 75));
      const H = Math.max(0.01, getNumberVal(v, "holdingCost", 4.5));
      const lead = Math.max(0, getNumberVal(v, "leadDays", 10));
      const safety = Math.max(0, getNumberVal(v, "safetyDays", 5));
      const eoq = Math.round(Math.sqrt((2 * D * S) / H));
      const daily = D / 365;
      const rop = Math.ceil(daily * (lead + safety));
      return {
        ok: true,
        metrics: [
          {
            label: "Optimal Order Qty (EOQ)",
            value: `${eoq.toLocaleString()} units`,
            tone: "accent",
          },
          { label: "Reorder Point (ROP)", value: `${rop.toLocaleString()} units` },
          { label: "Orders / Year", value: (D / Math.max(1, eoq)).toFixed(1) },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 14
  bizSpec(
    "asset-depreciation-calculator",
    "Asset Depreciation Schedule (Straight-Line & DDB)",
    "Generate annual depreciation expense, accumulated depreciation, and book value schedules under Straight-Line or Double Declining Balance.",
    [
      "depreciation calculator",
      "straight line depreciation",
      "double declining balance",
      "fixed asset",
    ],
    [
      { key: "cost", label: "Asset Cost ($)", type: "number", defaultValue: 24000, min: 1 },
      { key: "salvage", label: "Salvage Value ($)", type: "number", defaultValue: 2000, min: 0 },
      {
        key: "lifeYears",
        label: "Useful Life (Years)",
        type: "number",
        defaultValue: 5,
        min: 1,
        max: 40,
      },
      {
        key: "method",
        label: "Method",
        type: "select",
        defaultValue: "sl",
        options: [
          { label: "Straight-Line (SL)", value: "sl" },
          { label: "Double Declining Balance (200% DDB)", value: "ddb" },
        ],
      },
    ],
    (v) => {
      const cost = Math.max(1, getNumberVal(v, "cost", 24000));
      const salvage = Math.min(cost, Math.max(0, getNumberVal(v, "salvage", 2000)));
      const life = Math.max(1, Math.min(40, Math.trunc(getNumberVal(v, "lifeYears", 5))));
      const method = getStringVal(v, "method", "sl");
      let book = cost;
      let accum = 0;
      const rows: string[][] = [];
      for (let yr = 1; yr <= life; yr++) {
        let dep = method === "sl" ? (cost - salvage) / life : book * (2 / life);
        if (book - dep < salvage || yr === life) dep = Math.max(0, book - salvage);
        accum += dep;
        book -= dep;
        rows.push([`Year ${yr}`, fmtMoney(dep), fmtMoney(accum), fmtMoney(book)]);
      }
      return {
        ok: true,
        metrics: [
          { label: "Depreciable Base", value: fmtMoney(cost - salvage), tone: "accent" },
          { label: "Year 1 Expense", value: rows[0]?.[1] ?? "—" },
        ],
        table: {
          title: "Depreciation Schedule",
          headers: ["Year", "Depreciation", "Accumulated", "End Book Value"],
          rows,
        },
      };
    },
  ),

  // 15
  bizSpec(
    "npv-irr-calculator",
    "NPV & Internal Rate of Return (IRR) Calculator",
    "Evaluate Net Present Value (NPV) and Internal Rate of Return (IRR %) for a sequence of initial outlay and future cash flows.",
    ["npv calculator", "irr calculator", "discounted cash flow", "capital budgeting"],
    [
      {
        key: "discountRate",
        label: "Discount Rate / WACC (%)",
        type: "number",
        defaultValue: 10,
        min: 0,
        max: 100,
        step: 0.5,
      },
      {
        key: "cashFlows",
        label: "Cash Flows (Year 0, Year 1, Year 2...)",
        type: "text",
        defaultValue: "-50000, 15000, 20000, 22000, 25000",
      },
    ],
    (v) => {
      const r = getNumberVal(v, "discountRate", 10) / 100;
      const cfs = getStringVal(v, "cashFlows")
        .split(/[,\s]+/)
        .filter(Boolean)
        .map(Number)
        .filter(Number.isFinite);
      if (cfs.length < 2)
        return { ok: false, error: "Enter at least 2 cash flows (e.g. -50000, 20000, 40000)." };
      const npvAt = (rate: number) =>
        cfs.reduce((acc, cf, t) => acc + cf / Math.pow(1 + rate, t), 0);
      const npv = npvAt(r);
      let low = -0.95;
      let high = 5.0;
      let irr: number | null = null;
      if (npvAt(low) * npvAt(high) < 0) {
        for (let iter = 0; iter < 80; iter++) {
          const mid = (low + high) / 2;
          if (npvAt(mid) > 0) low = mid;
          else high = mid;
        }
        irr = ((low + high) / 2) * 100;
      }
      return {
        ok: true,
        metrics: [
          {
            label: `NPV @ ${(r * 100).toFixed(1)}%`,
            value: fmtMoney(npv),
            tone: npv >= 0 ? "accent" : "warn",
          },
          { label: "IRR", value: irr !== null ? `${irr.toFixed(2)}%` : "No unique real IRR" },
        ],
      };
    },
  ),

  // 16
  bizSpec(
    "mortgage-extra-payment-calculator",
    "Mortgage Extra Payment & Payoff Savings",
    "See how extra monthly principal payments shorten a 15- or 30-year mortgage and save tens of thousands in lifetime interest.",
    ["mortgage payoff", "extra payment savings", "amortization savings"],
    [
      {
        key: "balance",
        label: "Mortgage Balance ($)",
        type: "number",
        defaultValue: 350000,
        min: 1000,
      },
      {
        key: "ratePct",
        label: "Annual Interest Rate (%)",
        type: "number",
        defaultValue: 6.5,
        min: 0.1,
        max: 25,
        step: 0.1,
      },
      {
        key: "years",
        label: "Loan Term (Years)",
        type: "number",
        defaultValue: 30,
        min: 1,
        max: 40,
      },
      {
        key: "extraMonthly",
        label: "Extra Monthly Principal ($)",
        type: "number",
        defaultValue: 300,
        min: 0,
      },
    ],
    (v) => {
      const P = Math.max(100, getNumberVal(v, "balance", 350000));
      const mr = getNumberVal(v, "ratePct", 6.5) / 100 / 12;
      const n = Math.max(12, Math.trunc(getNumberVal(v, "years", 30) * 12));
      const extra = Math.max(0, getNumberVal(v, "extraMonthly", 300));
      const basePmt = (P * mr) / (1 - Math.pow(1 + mr, -n));
      const sim = (add: number) => {
        let b = P;
        let mo = 0;
        let intSum = 0;
        while (b > 0.01 && mo < n + 120) {
          mo++;
          const interest = b * mr;
          intSum += interest;
          const prin = Math.min(b, basePmt + add - interest);
          if (prin <= 0) break;
          b -= prin;
        }
        return { mo, intSum };
      };
      const base = sim(0);
      const accel = sim(extra);
      const savedInt = Math.max(0, base.intSum - accel.intSum);
      const savedMo = Math.max(0, base.mo - accel.mo);
      return {
        ok: true,
        metrics: [
          { label: "Total Interest Saved", value: fmtMoney(savedInt), tone: "accent" },
          { label: "Time Shaved Off", value: `${Math.floor(savedMo / 12)}y ${savedMo % 12}m` },
          { label: "Base Monthly P&I", value: fmtMoney(basePmt) },
          { label: "Accelerated Total Pmt", value: fmtMoney(basePmt + extra) },
        ],
      };
    },
  ),

  // 17
  bizSpec(
    "credit-card-payoff-calculator",
    "Credit Card Payoff Timeline & Interest",
    "Compute exact months to pay off a credit card balance and total APR interest paid at a chosen monthly payment.",
    ["credit card payoff", "apr calculator", "debt payoff months"],
    [
      { key: "balance", label: "Card Balance ($)", type: "number", defaultValue: 4200, min: 1 },
      {
        key: "apr",
        label: "APR (%)",
        type: "number",
        defaultValue: 22.9,
        min: 0,
        max: 60,
        step: 0.1,
      },
      { key: "payment", label: "Monthly Payment ($)", type: "number", defaultValue: 200, min: 1 },
    ],
    (v) => {
      let bal = Math.max(1, getNumberVal(v, "balance", 4200));
      const mr = Math.max(0, getNumberVal(v, "apr", 22.9)) / 100 / 12;
      const pmt = Math.max(1, getNumberVal(v, "payment", 200));
      if (pmt <= bal * mr) {
        return {
          ok: false,
          error: `Payment ($${pmt}) must exceed Month 1 interest (${fmtMoney(bal * mr)}) to ever pay off balance.`,
        };
      }
      let months = 0;
      let totalInt = 0;
      while (bal > 0.01 && months < 600) {
        months++;
        const interest = bal * mr;
        totalInt += interest;
        bal = Math.max(0, bal + interest - pmt);
      }
      return {
        ok: true,
        metrics: [
          { label: "Payoff Time", value: `${months} months`, tone: "accent" },
          { label: "Total Interest Paid", value: fmtMoney(totalInt) },
          { label: "Total Outflow", value: fmtMoney(getNumberVal(v, "balance", 4200) + totalInt) },
        ],
      };
    },
  ),

  // 18
  bizSpec(
    "auto-lease-vs-buy-calculator",
    "Auto Lease vs Buy Total Cost Comparison",
    "Compare net 3-year cost of leasing a car (monthly lease + down + fees) versus financing and factoring resale equity.",
    ["lease vs buy car", "auto financing", "car lease calculator"],
    [
      {
        key: "carPrice",
        label: "Vehicle Price ($)",
        type: "number",
        defaultValue: 34000,
        min: 1000,
      },
      {
        key: "leaseMonthly",
        label: "Lease Monthly Payment ($)",
        type: "number",
        defaultValue: 415,
        min: 50,
      },
      {
        key: "leaseDown",
        label: "Lease Due at Signing ($)",
        type: "number",
        defaultValue: 2500,
        min: 0,
      },
      {
        key: "loanRate",
        label: "Purchase Loan APR (%)",
        type: "number",
        defaultValue: 6.2,
        min: 0,
        max: 30,
        step: 0.1,
      },
      {
        key: "resalePct",
        label: "3-Year Resale Value (% of MSRP)",
        type: "number",
        defaultValue: 62,
        min: 20,
        max: 90,
      },
    ],
    (v) => {
      const price = Math.max(1000, getNumberVal(v, "carPrice", 34000));
      const leaseCost =
        getNumberVal(v, "leaseDown", 2500) + getNumberVal(v, "leaseMonthly", 415) * 36;
      const apr = Math.max(0.01, getNumberVal(v, "loanRate", 6.2) / 100 / 12);
      const loanPmt = (price * apr) / (1 - Math.pow(1 + apr, -60));
      const paid36 = loanPmt * 36;
      const remLoan = price * Math.pow(1 + apr, 36) - loanPmt * ((Math.pow(1 + apr, 36) - 1) / apr);
      const resale = price * (getNumberVal(v, "resalePct", 62) / 100);
      const buyNet3Yr = paid36 - (resale - remLoan);
      return {
        ok: true,
        summary:
          buyNet3Yr < leaseCost
            ? `Buying saves ~${fmtMoney(leaseCost - buyNet3Yr)} net over 3 years.`
            : `Leasing saves ~${fmtMoney(buyNet3Yr - leaseCost)} over 3 years.`,
        metrics: [
          { label: "3-Yr Lease Total", value: fmtMoney(leaseCost) },
          { label: "3-Yr Net Buy Cost", value: fmtMoney(buyNet3Yr), tone: "accent" },
          { label: "Est. Equity @ Yr 3", value: fmtMoney(resale - remLoan) },
        ],
      };
    },
  ),

  // 19
  bizSpec(
    "savings-goal-planner",
    "Savings Goal Monthly Target Calculator",
    "Find the exact monthly deposit needed to reach any savings target by your goal date with compound APY.",
    ["savings goal", "sinking fund", "monthly savings calculator"],
    [
      { key: "goal", label: "Target Goal ($)", type: "number", defaultValue: 25000, min: 1 },
      { key: "current", label: "Current Saved ($)", type: "number", defaultValue: 3500, min: 0 },
      {
        key: "months",
        label: "Months Until Goal",
        type: "number",
        defaultValue: 24,
        min: 1,
        max: 360,
      },
      {
        key: "apy",
        label: "High-Yield APY (%)",
        type: "number",
        defaultValue: 4.5,
        min: 0,
        max: 25,
        step: 0.1,
      },
    ],
    (v) => {
      const goal = Math.max(1, getNumberVal(v, "goal", 25000));
      const cur = Math.max(0, getNumberVal(v, "current", 3500));
      const n = Math.max(1, Math.trunc(getNumberVal(v, "months", 24)));
      const r = Math.max(0, getNumberVal(v, "apy", 4.5) / 100 / 12);
      const fvCur = cur * Math.pow(1 + r, n);
      const needed = Math.max(0, goal - fvCur);
      const pmt = r === 0 ? needed / n : (needed * r) / (Math.pow(1 + r, n) - 1);
      return {
        ok: true,
        metrics: [
          { label: "Required Monthly Deposit", value: fmtMoney(pmt), tone: "accent" },
          { label: "Weekly Equivalent", value: fmtMoney((pmt * 12) / 52) },
          { label: "Interest Earned", value: fmtMoney(Math.max(0, goal - cur - pmt * n)) },
        ],
      };
    },
  ),

  // 20
  bizSpec(
    "retirement-401k-match-calculator",
    "401(k) & Employer Match Growth Calculator",
    "Project retirement portfolio value factoring employee contribution %, employer match %, annual return, and years to retire.",
    ["401k calculator", "employer match", "retirement savings"],
    [
      { key: "salary", label: "Annual Salary ($)", type: "number", defaultValue: 90000, min: 1000 },
      {
        key: "empPct",
        label: "Your Contribution (%)",
        type: "number",
        defaultValue: 8,
        min: 0,
        max: 50,
      },
      {
        key: "matchPct",
        label: "Employer Match (% of salary)",
        type: "number",
        defaultValue: 4,
        min: 0,
        max: 20,
      },
      {
        key: "balance",
        label: "Current 401(k) Balance ($)",
        type: "number",
        defaultValue: 45000,
        min: 0,
      },
      {
        key: "years",
        label: "Years Until Retirement",
        type: "number",
        defaultValue: 25,
        min: 1,
        max: 50,
      },
      {
        key: "returnPct",
        label: "Expected Annual Return (%)",
        type: "number",
        defaultValue: 7,
        min: 0,
        max: 20,
        step: 0.2,
      },
    ],
    (v) => {
      const sal = getNumberVal(v, "salary", 90000);
      const emp = getNumberVal(v, "empPct", 8) / 100;
      const match = getNumberVal(v, "matchPct", 4) / 100;
      let bal = getNumberVal(v, "balance", 45000);
      const yrs = Math.max(1, Math.trunc(getNumberVal(v, "years", 25)));
      const r = getNumberVal(v, "returnPct", 7) / 100;
      const annualContrib = sal * (emp + match);
      for (let y = 0; y < yrs; y++) bal = (bal + annualContrib) * (1 + r);
      return {
        ok: true,
        metrics: [
          { label: "Projected Balance", value: fmtMoney(bal), tone: "accent" },
          { label: "Free Employer Match / Yr", value: fmtMoney(sal * match) },
          { label: "4% Safe Withdrawal / Yr", value: fmtMoney(bal * 0.04) },
        ],
      };
    },
  ),

  // 21
  bizSpec(
    "inflation-purchasing-power",
    "Inflation & Purchasing Power Calculator",
    "See what today's dollar amount will be worth in real purchasing power—or how much you'll need to maintain lifestyle.",
    ["inflation calculator", "purchasing power", "cpi erosion"],
    [
      { key: "amount", label: "Amount Today ($)", type: "number", defaultValue: 10000, min: 1 },
      {
        key: "inflationPct",
        label: "Annual Inflation (%)",
        type: "number",
        defaultValue: 3.2,
        min: 0,
        max: 40,
        step: 0.1,
      },
      { key: "years", label: "Years", type: "number", defaultValue: 15, min: 1, max: 60 },
    ],
    (v) => {
      const amt = getNumberVal(v, "amount", 10000);
      const inf = getNumberVal(v, "inflationPct", 3.2) / 100;
      const yrs = getNumberVal(v, "years", 15);
      const futureCost = amt * Math.pow(1 + inf, yrs);
      const realValue = amt / Math.pow(1 + inf, yrs);
      return {
        ok: true,
        metrics: [
          { label: `Future Purchasing Power`, value: fmtMoney(realValue), tone: "warn" },
          { label: "Equivalent Cost Needed", value: fmtMoney(futureCost), tone: "accent" },
        ],
      };
    },
  ),

  // 22
  bizSpec(
    "rule-of-72-calculator",
    "Rule of 72 Doubling-Time Calculator",
    "Compare the Rule of 72 approximation against exact logarithmic doubling time for any annual return or inflation rate.",
    ["rule of 72", "doubling time", "compound return"],
    [
      {
        key: "ratePct",
        label: "Annual Growth Rate (%)",
        type: "number",
        defaultValue: 8,
        min: 0.1,
        max: 100,
        step: 0.25,
      },
    ],
    (v) => {
      const r = Math.max(0.1, getNumberVal(v, "ratePct", 8));
      const approx = 72 / r;
      const exact = Math.log(2) / Math.log(1 + r / 100);
      return {
        ok: true,
        metrics: [
          { label: "Exact Doubling Time", value: `${exact.toFixed(2)} years`, tone: "accent" },
          { label: "Rule of 72 Estimate", value: `${approx.toFixed(2)} years` },
        ],
      };
    },
  ),

  // 23
  bizSpec(
    "tip-bill-splitter",
    "Tip & Restaurant Bill Splitter",
    "Calculate tip, optional sales tax, total check, and exact per-person split with rounding options.",
    ["tip calculator", "split bill", "restaurant check"],
    [
      { key: "subtotal", label: "Bill Subtotal ($)", type: "number", defaultValue: 124.5, min: 0 },
      { key: "tipPct", label: "Tip (%)", type: "number", defaultValue: 18, min: 0, max: 50 },
      {
        key: "people",
        label: "Split Between People",
        type: "number",
        defaultValue: 4,
        min: 1,
        max: 50,
      },
    ],
    (v) => {
      const sub = Math.max(0, getNumberVal(v, "subtotal", 124.5));
      const tip = sub * (Math.max(0, getNumberVal(v, "tipPct", 18)) / 100);
      const total = sub + tip;
      const people = Math.max(1, Math.trunc(getNumberVal(v, "people", 4)));
      return {
        ok: true,
        metrics: [
          { label: "Per Person Total", value: fmtMoney(total / people), tone: "accent" },
          { label: "Tip Amount", value: fmtMoney(tip) },
          { label: "Grand Total", value: fmtMoney(total) },
        ],
      };
    },
  ),

  // 24
  bizSpec(
    "group-expense-debt-settler",
    "Group Expense Splitwise Settlement Minimizer",
    "Compute minimum bank transfers needed to settle shared group expenses across friends or teammates cleanly.",
    ["splitwise calculator", "settle group expenses", "who owes whom", "trip expense split"],
    [
      {
        key: "expenses",
        label: "Paid By Lines (Name: amount)",
        type: "textarea",
        defaultValue: "Alice: 180\nBob: 60\nCara: 0\nDiana: 40",
        rows: 5,
      },
    ],
    (v) => {
      const entries = getStringVal(v, "expenses")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => {
          const [name, amtStr] = l.split(":");
          return { name: (name ?? "Person").trim(), paid: Number(amtStr?.trim() ?? 0) || 0 };
        });
      if (entries.length < 2)
        return { ok: false, error: "Enter at least 2 participants (e.g. Alice: 120)." };
      const total = entries.reduce((a, e) => a + e.paid, 0);
      const share = total / entries.length;
      const debtors = entries
        .map((e) => ({ name: e.name, bal: e.paid - share }))
        .filter((x) => x.bal < -0.01)
        .sort((a, b) => a.bal - b.bal);
      const creditors = entries
        .map((e) => ({ name: e.name, bal: e.paid - share }))
        .filter((x) => x.bal > 0.01)
        .sort((a, b) => b.bal - a.bal);
      const transfers: string[][] = [];
      let i = 0,
        j = 0;
      while (i < debtors.length && j < creditors.length) {
        const d = debtors[i]!;
        const c = creditors[j]!;
        const amt = Math.min(-d.bal, c.bal);
        transfers.push([d.name, "→", c.name, fmtMoney(amt)]);
        d.bal += amt;
        c.bal -= amt;
        if (Math.abs(d.bal) < 0.01) i++;
        if (Math.abs(c.bal) < 0.01) j++;
      }
      return {
        ok: true,
        metrics: [
          { label: "Total Spent", value: fmtMoney(total) },
          { label: "Fair Share / Person", value: fmtMoney(share), tone: "accent" },
          { label: "Transfers Needed", value: String(transfers.length) },
        ],
        table: {
          title: "Minimal Settlement Transfers",
          headers: ["From", "", "To", "Amount"],
          rows: transfers,
        },
      };
    },
  ),

  // 25
  bizSpec(
    "fx-bank-spread-calculator",
    "FX Bank Markup & Conversion Fee Calculator",
    "Uncover hidden foreign exchange rate markups by comparing the mid-market rate against your bank or card quote.",
    ["fx spread", "foreign exchange markup", "bank exchange fee", "hidden fx fee"],
    [
      { key: "amount", label: "Source Amount", type: "number", defaultValue: 5000, min: 1 },
      {
        key: "midRate",
        label: "Mid-Market FX Rate",
        type: "number",
        defaultValue: 1.092,
        min: 0.0001,
        step: 0.001,
      },
      {
        key: "offeredRate",
        label: "Bank / Wire Offered Rate",
        type: "number",
        defaultValue: 1.055,
        min: 0.0001,
        step: 0.001,
      },
      {
        key: "wireFee",
        label: "Fixed Wire Fee (Source Currency)",
        type: "number",
        defaultValue: 25,
        min: 0,
      },
    ],
    (v) => {
      const amt = getNumberVal(v, "amount", 5000);
      const mid = Math.max(0.0001, getNumberVal(v, "midRate", 1.092));
      const off = Math.max(0.0001, getNumberVal(v, "offeredRate", 1.055));
      const wire = Math.max(0, getNumberVal(v, "wireFee", 25));
      const idealOut = amt * mid;
      const actualOut = (amt - wire) * off;
      const spreadPct = ((mid - off) / mid) * 100;
      const hiddenLossTarget = idealOut - actualOut;
      return {
        ok: true,
        metrics: [
          {
            label: "FX Rate Spread",
            value: `${spreadPct.toFixed(2)}%`,
            tone: spreadPct > 1.5 ? "warn" : "accent",
          },
          { label: "Hidden Cost (Target)", value: hiddenLossTarget.toFixed(2) },
          { label: "You Receive", value: actualOut.toFixed(2) },
        ],
      };
    },
  ),

  // 26
  bizSpec(
    "tiered-sales-commission",
    "Tiered Sales Commission Calculator",
    "Compute sales rep payout across progressive quota tiers (accelerator tiers) and effective commission rate.",
    ["sales commission", "quota accelerator", "tiered commission"],
    [
      { key: "sales", label: "Closed Revenue ($)", type: "number", defaultValue: 140000, min: 0 },
      { key: "t1Cap", label: "Tier 1 Cap ($)", type: "number", defaultValue: 50000, min: 0 },
      { key: "t1Pct", label: "Tier 1 Rate (%)", type: "number", defaultValue: 5, min: 0, max: 50 },
      { key: "t2Cap", label: "Tier 2 Cap ($)", type: "number", defaultValue: 100000, min: 0 },
      { key: "t2Pct", label: "Tier 2 Rate (%)", type: "number", defaultValue: 8, min: 0, max: 50 },
      {
        key: "t3Pct",
        label: "Above Tier 2 Accelerator (%)",
        type: "number",
        defaultValue: 12,
        min: 0,
        max: 50,
      },
    ],
    (v) => {
      const s = Math.max(0, getNumberVal(v, "sales", 140000));
      const c1 = Math.max(0, getNumberVal(v, "t1Cap", 50000));
      const r1 = getNumberVal(v, "t1Pct", 5) / 100;
      const c2 = Math.max(c1, getNumberVal(v, "t2Cap", 100000));
      const r2 = getNumberVal(v, "t2Pct", 8) / 100;
      const r3 = getNumberVal(v, "t3Pct", 12) / 100;
      const p1 = Math.min(s, c1) * r1;
      const p2 = Math.max(0, Math.min(s, c2) - c1) * r2;
      const p3 = Math.max(0, s - c2) * r3;
      const total = p1 + p2 + p3;
      return {
        ok: true,
        metrics: [
          { label: "Total Commission", value: fmtMoney(total), tone: "accent" },
          { label: "Effective Rate", value: `${s > 0 ? ((total / s) * 100).toFixed(2) : "0"}%` },
        ],
        table: {
          title: "Tier Breakdown",
          headers: ["Tier", "Payout"],
          rows: [
            ["Tier 1", fmtMoney(p1)],
            ["Tier 2", fmtMoney(p2)],
            ["Accelerator Tier 3", fmtMoney(p3)],
          ],
        },
      };
    },
  ),

  // 27
  bizSpec(
    "overtime-pay-calculator",
    "Overtime & Double-Time Payroll Calculator",
    "Calculate regular pay, 1.5× overtime pay, and 2.0× double-time pay accurately for hourly employees.",
    ["overtime calculator", "time and a half", "double time pay"],
    [
      { key: "hourly", label: "Base Hourly Rate ($)", type: "number", defaultValue: 28, min: 1 },
      { key: "regHours", label: "Regular Hours", type: "number", defaultValue: 40, min: 0 },
      { key: "otHours", label: "1.5× Overtime Hours", type: "number", defaultValue: 6, min: 0 },
      { key: "dtHours", label: "2.0× Double-Time Hours", type: "number", defaultValue: 2, min: 0 },
    ],
    (v) => {
      const rate = Math.max(0, getNumberVal(v, "hourly", 28));
      const reg = Math.max(0, getNumberVal(v, "regHours", 40)) * rate;
      const ot = Math.max(0, getNumberVal(v, "otHours", 6)) * rate * 1.5;
      const dt = Math.max(0, getNumberVal(v, "dtHours", 2)) * rate * 2;
      return {
        ok: true,
        metrics: [
          { label: "Gross Pay", value: fmtMoney(reg + ot + dt), tone: "accent" },
          { label: "Regular Pay", value: fmtMoney(reg) },
          { label: "1.5× Overtime", value: fmtMoney(ot) },
          { label: "2.0× Double-Time", value: fmtMoney(dt) },
        ],
      };
    },
  ),

  // 28
  bizSpec(
    "employee-vs-contractor-cost",
    "W-2 Employee Burden vs Contractor Cost",
    "Compare true loaded employer cost (payroll tax, health, 401k match, PTO overhead) against a contractor hourly/annual quote.",
    ["employee burden rate", "contractor vs employee", "loaded labor cost"],
    [
      {
        key: "baseSalary",
        label: "W-2 Base Salary ($)",
        type: "number",
        defaultValue: 90000,
        min: 1000,
      },
      {
        key: "payrollTaxPct",
        label: "Employer Payroll Taxes (%)",
        type: "number",
        defaultValue: 8.5,
        min: 0,
        max: 35,
      },
      {
        key: "benefitsAnnual",
        label: "Annual Benefits & 401k ($)",
        type: "number",
        defaultValue: 14000,
        min: 0,
      },
      {
        key: "contractorHourly",
        label: "Contractor Rate ($/hr)",
        type: "number",
        defaultValue: 72,
        min: 1,
      },
    ],
    (v) => {
      const sal = getNumberVal(v, "baseSalary", 90000);
      const tax = sal * (getNumberVal(v, "payrollTaxPct", 8.5) / 100);
      const ben = getNumberVal(v, "benefitsAnnual", 14000);
      const loadedEmp = sal + tax + ben;
      const contractorAnnual = getNumberVal(v, "contractorHourly", 72) * 1920;
      return {
        ok: true,
        metrics: [
          { label: "Fully Loaded Employee", value: fmtMoney(loadedEmp), tone: "accent" },
          { label: "Effective Emp $/hr (1920h)", value: fmtMoney(loadedEmp / 1920) },
          { label: "Contractor (1920h)", value: fmtMoney(contractorAnnual) },
          { label: "Burden Multiplier", value: `${(loadedEmp / sal).toFixed(2)}×` },
        ],
      };
    },
  ),

  // 29
  bizSpec(
    "pto-accrual-calculator",
    "PTO & Vacation Accrual Balance Estimator",
    "Project earned Paid Time Off hours/days per pay period through a target vacation date.",
    ["pto calculator", "vacation accrual", "leave balance"],
    [
      {
        key: "currentHours",
        label: "Current PTO Balance (hrs)",
        type: "number",
        defaultValue: 24,
        min: 0,
      },
      {
        key: "accrualPerPeriod",
        label: "Hours Earned Per Biweekly Period",
        type: "number",
        defaultValue: 4.62,
        min: 0,
      },
      {
        key: "periods",
        label: "Pay Periods Until Trip",
        type: "number",
        defaultValue: 10,
        min: 1,
        max: 52,
      },
      {
        key: "plannedUsed",
        label: "Planned Hours to Use",
        type: "number",
        defaultValue: 40,
        min: 0,
      },
    ],
    (v) => {
      const cur = getNumberVal(v, "currentHours", 24);
      const rate = getNumberVal(v, "accrualPerPeriod", 4.62);
      const periods = Math.max(1, getNumberVal(v, "periods", 10));
      const used = getNumberVal(v, "plannedUsed", 40);
      const projected = cur + rate * periods;
      const remaining = projected - used;
      return {
        ok: true,
        metrics: [
          {
            label: "Projected Pre-Trip",
            value: `${projected.toFixed(1)} hrs (${(projected / 8).toFixed(1)}d)`,
          },
          {
            label: "Remaining After Trip",
            value: `${remaining.toFixed(1)} hrs`,
            tone: remaining >= 0 ? "accent" : "warn",
          },
        ],
      };
    },
  ),

  // 30
  bizSpec(
    "meeting-cost-calculator",
    "Meeting Cost & Annual Recurring Burn Calculator",
    "Estimate the real salary cost of a team meeting and its annualized recurring expense.",
    ["meeting cost", "meeting roi", "recurring meeting cost"],
    [
      { key: "attendees", label: "Number of Attendees", type: "number", defaultValue: 7, min: 1 },
      {
        key: "avgHourly",
        label: "Blended Hourly Cost ($/hr)",
        type: "number",
        defaultValue: 85,
        min: 1,
      },
      { key: "minutes", label: "Duration (minutes)", type: "number", defaultValue: 60, min: 5 },
      {
        key: "weeksPerYear",
        label: "Recurrences / Year",
        type: "number",
        defaultValue: 50,
        min: 1,
      },
    ],
    (v) => {
      const att = Math.max(1, getNumberVal(v, "attendees", 7));
      const hr = Math.max(1, getNumberVal(v, "avgHourly", 85));
      const min = Math.max(5, getNumberVal(v, "minutes", 60));
      const rec = Math.max(1, getNumberVal(v, "weeksPerYear", 50));
      const oneCost = att * hr * (min / 60);
      return {
        ok: true,
        metrics: [
          { label: "Single Meeting Cost", value: fmtMoney(oneCost), tone: "accent" },
          { label: "Annualized Cost", value: fmtMoney(oneCost * rec) },
          { label: "Person-Hours Used", value: `${((att * min) / 60).toFixed(1)} hrs` },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 31-34 PDF BUSINESS DOCUMENTS
  // 31
  bizSpec(
    "purchase-order-pdf-generator",
    "Purchase Order (PO) PDF Generator",
    "Create and download a crisp PDF Purchase Order with PO number, vendor, buyer, and itemized line totals.",
    ["purchase order generator", "po pdf", "vendor po"],
    [
      { key: "poNumber", label: "PO Number", type: "text", defaultValue: "PO-2026-041" },
      {
        key: "buyer",
        label: "Buyer Company",
        type: "text",
        defaultValue: "Northstar Operations LLC",
      },
      {
        key: "vendor",
        label: "Vendor / Supplier",
        type: "text",
        defaultValue: "Apex Hardware Supply",
      },
      {
        key: "items",
        label: "Line Items (Desc, Qty, Rate)",
        type: "textarea",
        defaultValue: "27-inch Studio Displays, 4, 420\nUSB-C Docking Stations, 4, 145",
        rows: 3,
      },
      {
        key: "notes",
        label: "Delivery Terms",
        type: "text",
        defaultValue: "Net 30 — Deliver to Receiving Bay B.",
      },
    ],
    async (v) => {
      const rows = parseLineItemsText(getStringVal(v, "items"));
      const pdf = await generateSimpleBizPdf(
        "Purchase Order",
        getStringVal(v, "poNumber", "PO-001"),
        getStringVal(v, "buyer", "Buyer"),
        getStringVal(v, "vendor", "Vendor"),
        rows,
        getStringVal(v, "notes"),
      );
      return {
        ok: true,
        summary: `Generated Purchase Order PDF (${rows.length} line item(s)).`,
        download: {
          filename: `${getStringVal(v, "poNumber", "purchase-order")}.pdf`,
          mimeType: "application/pdf",
          content: pdf,
        },
      };
    },
    SUB_DOC,
    { outputTypes: ["pdf"], capabilities: ["pdf", "billing"] },
  ),

  // 32
  bizSpec(
    "payment-receipt-pdf-generator",
    "Payment Receipt PDF Generator",
    "Issue a clean, downloadable PDF Payment Receipt for paid services, deposits, or rent locally.",
    ["payment receipt", "receipt pdf generator", "paid receipt"],
    [
      { key: "receiptNo", label: "Receipt #", type: "text", defaultValue: "RCPT-884" },
      { key: "issuer", label: "Issued By", type: "text", defaultValue: "Brightline Design Studio" },
      { key: "customer", label: "Received From", type: "text", defaultValue: "Acme Corp" },
      {
        key: "items",
        label: "Paid Items (Desc, Qty, Amount)",
        type: "textarea",
        defaultValue: "Website Retainer — April, 1, 1800",
        rows: 3,
      },
      {
        key: "method",
        label: "Payment Method Note",
        type: "text",
        defaultValue: "Paid in full via ACH Bank Transfer.",
      },
    ],
    async (v) => {
      const rows = parseLineItemsText(getStringVal(v, "items"));
      const pdf = await generateSimpleBizPdf(
        "Payment Receipt",
        getStringVal(v, "receiptNo", "RCPT-001"),
        getStringVal(v, "issuer", "Issuer"),
        getStringVal(v, "customer", "Customer"),
        rows,
        getStringVal(v, "method"),
      );
      return {
        ok: true,
        summary: "Generated downloadable PDF Payment Receipt.",
        download: {
          filename: `${getStringVal(v, "receiptNo", "receipt")}.pdf`,
          mimeType: "application/pdf",
          content: pdf,
        },
      };
    },
    SUB_DOC,
    { outputTypes: ["pdf"], capabilities: ["pdf", "billing"] },
  ),

  // 33
  bizSpec(
    "credit-note-pdf-generator",
    "Credit Note / Refund Memo PDF Generator",
    "Generate a downloadable PDF Credit Note referencing an original invoice, refunded items, and net credit amount.",
    ["credit note pdf", "refund memo", "credit memo"],
    [
      { key: "cnNo", label: "Credit Note #", type: "text", defaultValue: "CN-2026-12" },
      { key: "seller", label: "Seller", type: "text", defaultValue: "Brightline Studio" },
      { key: "buyer", label: "Customer", type: "text", defaultValue: "Horizon Retail" },
      {
        key: "items",
        label: "Credited Items (Desc, Qty, Amount)",
        type: "textarea",
        defaultValue: "Returned License Seat (INV-104), 2, 49",
        rows: 3,
      },
      {
        key: "reason",
        label: "Credit Reason",
        type: "text",
        defaultValue: "Applied toward next billing cycle or refunded.",
      },
    ],
    async (v) => {
      const rows = parseLineItemsText(getStringVal(v, "items"));
      const pdf = await generateSimpleBizPdf(
        "Credit Note",
        getStringVal(v, "cnNo", "CN-001"),
        getStringVal(v, "seller"),
        getStringVal(v, "buyer"),
        rows,
        getStringVal(v, "reason"),
      );
      return {
        ok: true,
        summary: "Generated downloadable PDF Credit Note.",
        download: {
          filename: `${getStringVal(v, "cnNo", "credit-note")}.pdf`,
          mimeType: "application/pdf",
          content: pdf,
        },
      };
    },
    SUB_DOC,
    { outputTypes: ["pdf"], capabilities: ["pdf", "billing"] },
  ),

  // 34
  bizSpec(
    "packing-slip-pdf-generator",
    "Warehouse Packing Slip PDF Generator",
    "Create printable PDF shipping packing slips listing SKU quantities without displaying wholesale prices.",
    ["packing slip pdf", "shipping manifest", "warehouse slip"],
    [
      { key: "orderNo", label: "Order / Shipment #", type: "text", defaultValue: "SHIP-5509" },
      {
        key: "shipFrom",
        label: "Ship From",
        type: "text",
        defaultValue: "Central Fulfillment Warehouse",
      },
      { key: "shipTo", label: "Ship To", type: "text", defaultValue: "Elena Vance, Austin TX" },
      {
        key: "items",
        label: "Items (SKU & Description, Qty)",
        type: "textarea",
        defaultValue: "SKU-101 Ergonomic Keyboard, 2, 0\nSKU-205 Braided Cable 2m, 5, 0",
        rows: 3,
      },
      {
        key: "note",
        label: "Carrier Note",
        type: "text",
        defaultValue: "Fragile — Handle with care.",
      },
    ],
    async (v) => {
      const rows = parseLineItemsText(getStringVal(v, "items"));
      const pdf = await generateSimpleBizPdf(
        "Packing Slip",
        getStringVal(v, "orderNo", "SHIP-001"),
        getStringVal(v, "shipFrom"),
        getStringVal(v, "shipTo"),
        rows,
        getStringVal(v, "note"),
      );
      return {
        ok: true,
        summary: `Generated Packing Slip PDF (${rows.reduce((a, r) => a + r.qty, 0)} total units).`,
        download: {
          filename: `${getStringVal(v, "orderNo", "packing-slip")}.pdf`,
          mimeType: "application/pdf",
          content: pdf,
        },
      };
    },
    SUB_DOC,
    { outputTypes: ["pdf"], capabilities: ["pdf"] },
  ),

  // 35
  bizSpec(
    "weekly-timesheet-calculator",
    "Weekly Timesheet & Billable Hours Calculator",
    "Total daily start/end or daily hours across Monday–Sunday, calculate overtime threshold, and export billable summary CSV.",
    ["timesheet calculator", "work hours calculator", "billable hours"],
    [
      {
        key: "hours",
        label: "Daily Hours (Mon..Sun, comma-separated)",
        type: "text",
        defaultValue: "8, 8.5, 9, 7.5, 8, 0, 0",
      },
      { key: "rate", label: "Hourly Rate ($)", type: "number", defaultValue: 65, min: 0 },
    ],
    (v) => {
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const vals = getStringVal(v, "hours")
        .split(/[,\s]+/)
        .map(Number);
      const rate = Math.max(0, getNumberVal(v, "rate", 65));
      const rows = days.map((d, i) => {
        const h = Math.max(0, vals[i] ?? 0);
        return [d, h.toFixed(2), fmtMoney(h * rate)];
      });
      const totalHrs = days.reduce((a, _, i) => a + Math.max(0, vals[i] ?? 0), 0);
      const reg = Math.min(40, totalHrs);
      const ot = Math.max(0, totalHrs - 40);
      return {
        ok: true,
        metrics: [
          { label: "Total Hours", value: totalHrs.toFixed(2), tone: "accent" },
          { label: "Regular / OT", value: `${reg.toFixed(1)}h / ${ot.toFixed(1)}h` },
          { label: "Billable Total", value: fmtMoney(totalHrs * rate) },
        ],
        table: { title: "Weekly Log", headers: ["Day", "Hours", "Billable"], rows },
      };
    },
    SUB_DOC,
  ),

  // 36
  bizSpec(
    "expense-report-builder",
    "Expense Report Categorizer & CSV Export",
    "Parse itemized receipts (Category, Merchant, Amount), total by category, and export a clean accounting CSV.",
    ["expense report", "reimbursement calculator", "receipt csv"],
    [
      {
        key: "items",
        label: "Expenses (Category, Merchant, Amount)",
        type: "textarea",
        defaultValue:
          "Travel, Delta Airlines, 342.80\nMeals, Bistro 9, 46.50\nSoftware, Figma Seat, 15.00\nMeals, Coffee Co, 12.40",
        rows: 5,
      },
    ],
    (v) => {
      const lines = getStringVal(v, "items")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (!lines.length) return { ok: false, error: "Enter at least one expense line." };
      const byCat = new Map<string, number>();
      let grand = 0;
      const csvRows: string[][] = [];
      for (const l of lines) {
        const [cat = "General", merch = "Vendor", amtStr = "0"] = l.split(",").map((s) => s.trim());
        const amt = Number(amtStr.replace(/[$,]/g, "")) || 0;
        grand += amt;
        byCat.set(cat, (byCat.get(cat) ?? 0) + amt);
        csvRows.push([cat, merch, amt.toFixed(2)]);
      }
      const csv = ["Category,Merchant,Amount", ...csvRows.map((r) => r.join(","))].join("\n");
      return {
        ok: true,
        metrics: [{ label: "Total Reimbursement", value: fmtMoney(grand), tone: "accent" }],
        table: {
          title: "Totals by Category",
          headers: ["Category", "Total"],
          rows: Array.from(byCat.entries()).map(([k, val]) => [k, fmtMoney(val)]),
        },
        download: {
          filename: "expense-report.csv",
          mimeType: "text/csv;charset=utf-8",
          content: csv,
        },
      };
    },
    SUB_DOC,
  ),

  // 37
  bizSpec(
    "mileage-reimbursement-calculator",
    "IRS / Business Mileage Reimbursement Calculator",
    "Compute tax-deductible mileage reimbursement from odometer start/end or total miles/km at standard rates.",
    ["mileage calculator", "irs mileage", "travel reimbursement"],
    [
      {
        key: "distance",
        label: "Trip Distance (miles or km)",
        type: "number",
        defaultValue: 185,
        min: 0,
      },
      {
        key: "rate",
        label: "Reimbursement Rate ($/unit)",
        type: "number",
        defaultValue: 0.7,
        min: 0,
        step: 0.01,
      },
      { key: "tolls", label: "Parking & Tolls ($)", type: "number", defaultValue: 14, min: 0 },
    ],
    (v) => {
      const dist = Math.max(0, getNumberVal(v, "distance", 185));
      const rate = Math.max(0, getNumberVal(v, "rate", 0.7));
      const tolls = Math.max(0, getNumberVal(v, "tolls", 14));
      return {
        ok: true,
        metrics: [
          { label: "Total Reimbursement", value: fmtMoney(dist * rate + tolls), tone: "accent" },
          { label: "Mileage Portion", value: fmtMoney(dist * rate) },
        ],
      };
    },
    SUB_DOC,
  ),

  // 38
  bizSpec(
    "rent-vs-buy-home-calculator",
    "Rent vs Buy Home 7-Year Break-Even Analyzer",
    "Compare cumulative cost of renting plus investing down payment savings against buying with mortgage, property tax, maintenance, and appreciation.",
    ["rent vs buy", "home buying calculator", "real estate breakeven"],
    [
      {
        key: "homePrice",
        label: "Home Price ($)",
        type: "number",
        defaultValue: 450000,
        min: 50000,
      },
      {
        key: "downPct",
        label: "Down Payment (%)",
        type: "number",
        defaultValue: 20,
        min: 3,
        max: 80,
      },
      {
        key: "mortgagePct",
        label: "Mortgage Rate (%)",
        type: "number",
        defaultValue: 6.4,
        min: 1,
        max: 15,
        step: 0.1,
      },
      {
        key: "monthlyRent",
        label: "Comparable Monthly Rent ($)",
        type: "number",
        defaultValue: 2450,
        min: 300,
      },
      {
        key: "years",
        label: "Stay Horizon (Years)",
        type: "number",
        defaultValue: 7,
        min: 1,
        max: 30,
      },
    ],
    (v) => {
      const price = getNumberVal(v, "homePrice", 450000);
      const down = price * (getNumberVal(v, "downPct", 20) / 100);
      const loan = price - down;
      const mr = getNumberVal(v, "mortgagePct", 6.4) / 100 / 12;
      const pmt = (loan * mr) / (1 - Math.pow(1 + mr, -360));
      const yrs = Math.max(1, getNumberVal(v, "years", 7));
      const months = yrs * 12;
      const rent = getNumberVal(v, "monthlyRent", 2450);
      const totalRent = rent * months * 1.09; // avg 3% rent growth proxy
      const homeFuture = price * Math.pow(1.035, yrs);
      const remLoan = loan * Math.pow(1 + mr, months) - pmt * ((Math.pow(1 + mr, months) - 1) / mr);
      const netBuyCost = down + pmt * months + price * 0.02 * yrs - (homeFuture * 0.94 - remLoan);
      return {
        ok: true,
        summary:
          netBuyCost < totalRent
            ? `Buying beats renting by ~${fmtMoney(totalRent - netBuyCost)} over ${yrs} yrs.`
            : `Renting saves ~${fmtMoney(netBuyCost - totalRent)} over ${yrs} yrs.`,
        metrics: [
          { label: `${yrs}-Yr Net Buy Cost`, value: fmtMoney(netBuyCost), tone: "accent" },
          { label: `${yrs}-Yr Est. Rent Total`, value: fmtMoney(totalRent) },
          { label: "Monthly Mortgage P&I", value: fmtMoney(pmt) },
        ],
      };
    },
  ),

  // 39
  bizSpec(
    "rental-cap-rate-cashflow",
    "Rental Property Cap Rate & Cash-on-Cash Return",
    "Analyze rental investment NOI, Cap Rate %, DSCR debt coverage ratio, and annual Cash-on-Cash return.",
    ["cap rate calculator", "cash on cash return", "rental noi", "real estate investing"],
    [
      {
        key: "price",
        label: "Purchase Price ($)",
        type: "number",
        defaultValue: 320000,
        min: 10000,
      },
      {
        key: "monthlyRent",
        label: "Gross Monthly Rent ($)",
        type: "number",
        defaultValue: 2600,
        min: 100,
      },
      {
        key: "annualOpex",
        label: "Annual Taxes, Ins, Maint ($)",
        type: "number",
        defaultValue: 7800,
        min: 0,
      },
      {
        key: "cashInvested",
        label: "Total Cash Invested (Down+Closing $)",
        type: "number",
        defaultValue: 74000,
        min: 1000,
      },
      {
        key: "annualDebt",
        label: "Annual Mortgage P&I ($)",
        type: "number",
        defaultValue: 18500,
        min: 0,
      },
    ],
    (v) => {
      const price = Math.max(1, getNumberVal(v, "price", 320000));
      const gross = getNumberVal(v, "monthlyRent", 2600) * 12 * 0.95; // 5% vacancy
      const noi = gross - getNumberVal(v, "annualOpex", 7800);
      const capRate = (noi / price) * 100;
      const debt = getNumberVal(v, "annualDebt", 18500);
      const cashFlow = noi - debt;
      const coc = (cashFlow / Math.max(1, getNumberVal(v, "cashInvested", 74000))) * 100;
      return {
        ok: true,
        metrics: [
          { label: "Cap Rate", value: `${capRate.toFixed(2)}%`, tone: "accent" },
          { label: "Cash-on-Cash", value: `${coc.toFixed(2)}%` },
          { label: "Annual NOI", value: fmtMoney(noi) },
          { label: "Monthly Cash Flow", value: fmtMoney(cashFlow / 12) },
        ],
      };
    },
  ),

  // 40
  bizSpec(
    "debt-to-income-dti-calculator",
    "Debt-to-Income (DTI) Ratio & Mortgage Readiness",
    "Compute front-end housing DTI and back-end total DTI against standard 28%/36% and 43% underwriting thresholds.",
    ["dti calculator", "debt to income", "mortgage qualification"],
    [
      {
        key: "grossMonthly",
        label: "Gross Monthly Household Income ($)",
        type: "number",
        defaultValue: 8500,
        min: 1,
      },
      {
        key: "housing",
        label: "Monthly Rent / Proposed Mortgage ($)",
        type: "number",
        defaultValue: 2100,
        min: 0,
      },
      {
        key: "otherDebts",
        label: "Monthly Auto, Student & Card Minimums ($)",
        type: "number",
        defaultValue: 550,
        min: 0,
      },
    ],
    (v) => {
      const inc = Math.max(1, getNumberVal(v, "grossMonthly", 8500));
      const h = Math.max(0, getNumberVal(v, "housing", 2100));
      const d = Math.max(0, getNumberVal(v, "otherDebts", 550));
      const front = (h / inc) * 100;
      const back = ((h + d) / inc) * 100;
      return {
        ok: true,
        summary:
          back <= 36
            ? "Healthy DTI (below 36% preferred lender threshold)."
            : back <= 43
              ? "Manageable DTI (within 43% QM cap)."
              : "Elevated DTI above 43%.",
        metrics: [
          {
            label: "Back-End Total DTI",
            value: `${back.toFixed(1)}%`,
            tone: back <= 36 ? "accent" : "warn",
          },
          { label: "Front-End Housing DTI", value: `${front.toFixed(1)}%` },
        ],
      };
    },
  ),

  // 41
  bizSpec(
    "emergency-fund-calculator",
    "Emergency Fund Runway Calculator",
    "Calculate a 3- to 12-month emergency savings target from essential monthly expenses and measure current gap.",
    ["emergency fund", "rainy day fund", "months of expenses"],
    [
      {
        key: "monthlyNeeds",
        label: "Essential Monthly Expenses ($)",
        type: "number",
        defaultValue: 3400,
        min: 1,
      },
      {
        key: "months",
        label: "Target Months Cushion",
        type: "number",
        defaultValue: 6,
        min: 1,
        max: 24,
      },
      {
        key: "currentCash",
        label: "Current Liquid Savings ($)",
        type: "number",
        defaultValue: 12000,
        min: 0,
      },
    ],
    (v) => {
      const target = getNumberVal(v, "monthlyNeeds", 3400) * getNumberVal(v, "months", 6);
      const cur = getNumberVal(v, "currentCash", 12000);
      const gap = Math.max(0, target - cur);
      return {
        ok: true,
        metrics: [
          { label: "Target Fund", value: fmtMoney(target), tone: "accent" },
          { label: "Remaining Gap", value: gap === 0 ? "Fully Funded" : fmtMoney(gap) },
          {
            label: "Progress",
            value: `${Math.min(100, (cur / Math.max(1, target)) * 100).toFixed(0)}%`,
          },
        ],
      };
    },
  ),

  // 42
  bizSpec(
    "net-worth-snapshot",
    "Personal Net Worth & Balance Sheet Calculator",
    "Sum cash, investments, property assets minus mortgages, loans, and liabilities into a crisp balance sheet.",
    ["net worth calculator", "assets minus liabilities", "balance sheet"],
    [
      {
        key: "assets",
        label: "Assets (Name: value)",
        type: "textarea",
        defaultValue: "Checking & HYSA: 22000\nBrokerage & 401k: 85000\nHome Equity: 95000",
        rows: 4,
      },
      {
        key: "liabilities",
        label: "Liabilities (Name: value)",
        type: "textarea",
        defaultValue: "Auto Loan: 11500\nStudent Loans: 18000\nCards: 1200",
        rows: 4,
      },
    ],
    (v) => {
      const sumLines = (raw: string) =>
        raw
          .split(/\r?\n/)
          .reduce((sum, l) => sum + (Number(l.split(":")[1]?.replace(/[$,]/g, "") ?? 0) || 0), 0);
      const a = sumLines(getStringVal(v, "assets"));
      const l = sumLines(getStringVal(v, "liabilities"));
      return {
        ok: true,
        metrics: [
          { label: "Net Worth", value: fmtMoney(a - l), tone: a - l >= 0 ? "accent" : "warn" },
          { label: "Total Assets", value: fmtMoney(a) },
          { label: "Total Liabilities", value: fmtMoney(l) },
        ],
      };
    },
  ),

  // 43
  bizSpec(
    "subscription-cost-auditor",
    "SaaS & Subscription Annual Spend Auditor",
    "Convert mixed monthly and annual subscriptions into annualized burn, daily cost, and 5-year opportunity cost.",
    ["subscription tracker", "recurring spend", "saas audit"],
    [
      {
        key: "subs",
        label: "Subscriptions (Name, Amount, mo|yr)",
        type: "textarea",
        defaultValue:
          "Cloud Hosting, 29, mo\nDesign Tool, 15, mo\nDomain Renewal, 48, yr\nStreaming Bundle, 19, mo",
        rows: 5,
      },
    ],
    (v) => {
      const rows: string[][] = [];
      let annualTotal = 0;
      for (const l of getStringVal(v, "subs")
        .split(/\r?\n/)
        .filter((x) => x.trim())) {
        const [name = "Item", amtStr = "0", period = "mo"] = l.split(",").map((s) => s.trim());
        const amt = Number(amtStr) || 0;
        const yr = period.toLowerCase().startsWith("y") ? amt : amt * 12;
        annualTotal += yr;
        rows.push([name, fmtMoney(yr / 12), fmtMoney(yr)]);
      }
      return {
        ok: true,
        metrics: [
          { label: "Annual Subscription Burn", value: fmtMoney(annualTotal), tone: "accent" },
          { label: "Monthly Avg", value: fmtMoney(annualTotal / 12) },
          { label: "5-Yr Cumulative Cost", value: fmtMoney(annualTotal * 5) },
        ],
        table: { title: "Normalized Spend", headers: ["Service", "Monthly", "Annual"], rows },
      };
    },
    SUB_SAAS,
  ),

  // 44
  bizSpec(
    "ab-test-significance-calculator",
    "A/B Test Statistical Significance Calculator",
    "Run a two-proportion Z-test comparing Control vs Variant conversion rates to compute relative lift, p-value, and 95% confidence verdict.",
    ["ab test calculator", "conversion significance", "p value calculator", "cro"],
    [
      { key: "visA", label: "Control (A) Visitors", type: "number", defaultValue: 5000, min: 1 },
      { key: "convA", label: "Control (A) Conversions", type: "number", defaultValue: 185, min: 0 },
      { key: "visB", label: "Variant (B) Visitors", type: "number", defaultValue: 5000, min: 1 },
      { key: "convB", label: "Variant (B) Conversions", type: "number", defaultValue: 235, min: 0 },
    ],
    (v) => {
      const n1 = Math.max(1, getNumberVal(v, "visA", 5000));
      const c1 = Math.min(n1, Math.max(0, getNumberVal(v, "convA", 185)));
      const n2 = Math.max(1, getNumberVal(v, "visB", 5000));
      const c2 = Math.min(n2, Math.max(0, getNumberVal(v, "convB", 235)));
      const p1 = c1 / n1;
      const p2 = c2 / n2;
      const pooled = (c1 + c2) / (n1 + n2);
      const se = Math.sqrt(pooled * (1 - pooled) * (1 / n1 + 1 / n2));
      const z = se > 0 ? Math.abs(p2 - p1) / se : 0;
      const erf = (x: number) => {
        const t = 1 / (1 + 0.3275911 * x);
        const poly =
          ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
            0.254829592) *
          t;
        return 1 - poly * Math.exp(-x * x);
      };
      const pVal = 1 - erf(z / Math.SQRT2);
      const lift = p1 > 0 ? ((p2 - p1) / p1) * 100 : 0;
      return {
        ok: true,
        summary:
          pVal < 0.05
            ? "Statistically significant difference at 95% confidence (p < 0.05)."
            : "Not statistically significant yet (p ≥ 0.05).",
        metrics: [
          {
            label: "Relative Lift",
            value: `${lift >= 0 ? "+" : ""}${lift.toFixed(2)}%`,
            tone: pVal < 0.05 ? "accent" : "default",
          },
          { label: "Two-Tailed p-value", value: pVal.toFixed(4) },
          {
            label: "Rates (A vs B)",
            value: `${(p1 * 100).toFixed(2)}% vs ${(p2 * 100).toFixed(2)}%`,
          },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 45
  bizSpec(
    "survey-sample-size-calculator",
    "Survey Sample Size & Margin of Error Calculator",
    "Determine statistically required survey responses for a given population size, confidence level (90/95/99%), and margin of error.",
    ["sample size calculator", "margin of error", "survey respondents"],
    [
      {
        key: "population",
        label: "Total Population Size",
        type: "number",
        defaultValue: 50000,
        min: 10,
      },
      {
        key: "confidence",
        label: "Confidence Level",
        type: "select",
        defaultValue: "1.96",
        options: [
          { label: "90% (Z = 1.645)", value: "1.645" },
          { label: "95% (Z = 1.96)", value: "1.96" },
          { label: "99% (Z = 2.576)", value: "2.576" },
        ],
      },
      {
        key: "moePct",
        label: "Margin of Error (%)",
        type: "number",
        defaultValue: 5,
        min: 0.5,
        max: 20,
        step: 0.5,
      },
    ],
    (v) => {
      const N = Math.max(10, getNumberVal(v, "population", 50000));
      const Z = Number(getStringVal(v, "confidence", "1.96")) || 1.96;
      const e = Math.max(0.005, getNumberVal(v, "moePct", 5) / 100);
      const n0 = (Z * Z * 0.25) / (e * e);
      const sample = Math.ceil(n0 / (1 + (n0 - 1) / N));
      return {
        ok: true,
        metrics: [
          { label: "Required Sample Size", value: sample.toLocaleString(), tone: "accent" },
          { label: "Infinite Pop Base", value: Math.ceil(n0).toLocaleString() },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 46
  bizSpec(
    "marketing-funnel-roas-planner",
    "Ad Funnel CPC / CTR / ROAS Planner",
    "Model ad spend through impressions, CTR clicks, landing page conversion rate, average order value, and resulting ROAS.",
    ["roas planner", "ad funnel", "cpc calculator", "ctr conversion"],
    [
      { key: "budget", label: "Ad Budget ($)", type: "number", defaultValue: 5000, min: 10 },
      {
        key: "cpc",
        label: "Avg Cost Per Click ($)",
        type: "number",
        defaultValue: 1.4,
        min: 0.05,
        step: 0.05,
      },
      {
        key: "convPct",
        label: "Site Conversion Rate (%)",
        type: "number",
        defaultValue: 3.2,
        min: 0.1,
        max: 50,
        step: 0.1,
      },
      { key: "aov", label: "Average Order Value ($)", type: "number", defaultValue: 95, min: 1 },
    ],
    (v) => {
      const budget = Math.max(10, getNumberVal(v, "budget", 5000));
      const cpc = Math.max(0.01, getNumberVal(v, "cpc", 1.4));
      const conv = Math.max(0.001, getNumberVal(v, "convPct", 3.2) / 100);
      const aov = Math.max(1, getNumberVal(v, "aov", 95));
      const clicks = budget / cpc;
      const orders = clicks * conv;
      const rev = orders * aov;
      return {
        ok: true,
        metrics: [
          {
            label: "Projected ROAS",
            value: `${(rev / budget).toFixed(2)}×`,
            tone: rev >= budget ? "accent" : "warn",
          },
          { label: "Projected Revenue", value: fmtMoney(rev) },
          {
            label: "Est. Clicks / Orders",
            value: `${Math.round(clicks).toLocaleString()} / ${Math.round(orders)}`,
          },
          { label: "Cost Per Acquisition", value: fmtMoney(budget / Math.max(1, orders)) },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 47
  bizSpec(
    "cpm-cpc-cpa-converter",
    "CPM / CPC / CTR / CPA Media Metric Converter",
    "Calculate Cost Per Thousand Impressions (CPM), Cost Per Click (CPC), Click-Through Rate (CTR), and CPA from raw campaign totals.",
    ["cpm calculator", "cpc cpa", "ad metrics"],
    [
      { key: "spend", label: "Total Spend ($)", type: "number", defaultValue: 1200, min: 1 },
      { key: "impressions", label: "Impressions", type: "number", defaultValue: 150000, min: 1 },
      { key: "clicks", label: "Clicks", type: "number", defaultValue: 2400, min: 1 },
      { key: "conversions", label: "Conversions", type: "number", defaultValue: 48, min: 1 },
    ],
    (v) => {
      const spend = Math.max(0, getNumberVal(v, "spend", 1200));
      const imp = Math.max(1, getNumberVal(v, "impressions", 150000));
      const clk = Math.max(1, getNumberVal(v, "clicks", 2400));
      const conv = Math.max(1, getNumberVal(v, "conversions", 48));
      return {
        ok: true,
        metrics: [
          { label: "CPM", value: fmtMoney((spend / imp) * 1000), tone: "accent" },
          { label: "CPC", value: fmtMoney(spend / clk) },
          { label: "CTR", value: `${((clk / imp) * 100).toFixed(2)}%` },
          { label: "CPA", value: fmtMoney(spend / conv) },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 48
  bizSpec(
    "email-subject-preview-checker",
    "Email Subject Line & Mobile Truncation Checker",
    "Check subject line character count, spam-trigger words, mobile inbox truncation (~38 chars), and desktop preheader fit.",
    ["email subject checker", "mobile inbox preview", "preheader length"],
    [
      {
        key: "subject",
        label: "Email Subject Line",
        type: "text",
        defaultValue: "Your Q2 Product Roadmap + 3 Ready Templates",
      },
      {
        key: "preheader",
        label: "Preview Text / Preheader",
        type: "text",
        defaultValue: "Download the checklist and review updated timelines.",
      },
    ],
    (v) => {
      const sub = getStringVal(v, "subject").trim();
      const pre = getStringVal(v, "preheader").trim();
      if (!sub) return { ok: false, error: "Enter an email subject line." };
      const mobilePreview = sub.length > 38 ? `${sub.slice(0, 35)}...` : sub;
      const spamHits = ["free!!!", "urgent", "100% free", "act now", "guaranteed", "$$$"].filter(
        (w) => sub.toLowerCase().includes(w),
      );
      return {
        ok: true,
        summary: `Mobile preview (~38 chars): "${mobilePreview}"`,
        metrics: [
          {
            label: "Subject Length",
            value: `${sub.length} chars`,
            tone: sub.length <= 50 ? "accent" : "warn",
          },
          { label: "Word Count", value: String(sub.split(/\s+/).length) },
          { label: "Preheader Length", value: `${pre.length} chars` },
          {
            label: "Spam Flags",
            value: spamHits.length ? spamHits.join(", ") : "Clean",
            tone: spamHits.length ? "warn" : "accent",
          },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 49
  bizSpec(
    "nps-csat-calculator",
    "Net Promoter Score (NPS) & CSAT Calculator",
    "Calculate NPS (-100 to +100), Promoter/Passive/Detractor share, or 5-star CSAT % from customer survey counts.",
    ["nps calculator", "net promoter score", "csat score"],
    [
      { key: "promoters", label: "Promoters (9–10)", type: "number", defaultValue: 140, min: 0 },
      { key: "passives", label: "Passives (7–8)", type: "number", defaultValue: 45, min: 0 },
      { key: "detractors", label: "Detractors (0–6)", type: "number", defaultValue: 25, min: 0 },
    ],
    (v) => {
      const p = Math.max(0, getNumberVal(v, "promoters", 140));
      const pa = Math.max(0, getNumberVal(v, "passives", 45));
      const d = Math.max(0, getNumberVal(v, "detractors", 25));
      const total = p + pa + d;
      if (total === 0) return { ok: false, error: "Total responses must be > 0." };
      const nps = ((p - d) / total) * 100;
      return {
        ok: true,
        metrics: [
          {
            label: "NPS Score",
            value: `${nps >= 0 ? "+" : ""}${Math.round(nps)}`,
            tone: nps >= 30 ? "accent" : "default",
          },
          { label: "Promoters %", value: `${((p / total) * 100).toFixed(1)}%` },
          { label: "Passives %", value: `${((pa / total) * 100).toFixed(1)}%` },
          { label: "Detractors %", value: `${((d / total) * 100).toFixed(1)}%` },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 50
  bizSpec(
    "sla-uptime-error-budget",
    "SLA Uptime & Error Budget Calculator (99.9% / 99.99%)",
    "Translate availability targets (e.g. 99.95% SLA) into exact allowed monthly, quarterly, and annual downtime minutes.",
    ["sla calculator", "uptime budget", "four nines", "downtime minutes"],
    [
      {
        key: "uptimePct",
        label: "Target Uptime SLA (%)",
        type: "number",
        defaultValue: 99.95,
        min: 80,
        max: 99.9999,
        step: 0.01,
      },
    ],
    (v) => {
      const up = Math.min(99.9999, Math.max(80, getNumberVal(v, "uptimePct", 99.95)));
      const downFrac = 1 - up / 100;
      const fmtMin = (m: number) =>
        m < 2
          ? `${(m * 60).toFixed(1)} sec`
          : m < 120
            ? `${m.toFixed(1)} min`
            : `${(m / 60).toFixed(2)} hrs`;
      return {
        ok: true,
        metrics: [
          { label: "Monthly Budget (30d)", value: fmtMin(30 * 1440 * downFrac), tone: "accent" },
          { label: "Quarterly Budget", value: fmtMin(91.25 * 1440 * downFrac) },
          { label: "Annual Budget (365d)", value: fmtMin(365 * 1440 * downFrac) },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 51
  bizSpec(
    "business-days-calculator",
    "Business Days Counter & SLA Due Date",
    "Count Mon–Fri working days between two dates (excluding weekend days and optional holiday dates).",
    ["business days", "working days calculator", "sla deadline"],
    [
      { key: "startDate", label: "Start Date", type: "date", defaultValue: "2026-04-01" },
      { key: "endDate", label: "End Date", type: "date", defaultValue: "2026-04-30" },
      {
        key: "holidays",
        label: "Excluded Holidays (YYYY-MM-DD, comma-sep)",
        type: "text",
        defaultValue: "2026-04-03",
      },
    ],
    (v) => {
      const s = new Date(`${getStringVal(v, "startDate")}T00:00:00Z`);
      const e = new Date(`${getStringVal(v, "endDate")}T00:00:00Z`);
      if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) {
        return { ok: false, error: "Provide valid Start and End dates with End ≥ Start." };
      }
      const holSet = new Set(
        getStringVal(v, "holidays")
          .split(/[,\s]+/)
          .filter(Boolean),
      );
      let work = 0,
        weekend = 0,
        holSkipped = 0;
      const cur = new Date(s);
      while (cur <= e && work + weekend < 5000) {
        const day = cur.getUTCDay();
        const iso = cur.toISOString().slice(0, 10);
        if (day === 0 || day === 6) weekend++;
        else if (holSet.has(iso)) holSkipped++;
        else work++;
        cur.setUTCDate(cur.getUTCDate() + 1);
      }
      return {
        ok: true,
        metrics: [
          { label: "Business Days", value: String(work), tone: "accent" },
          { label: "Weekend Days", value: String(weekend) },
          { label: "Holidays Excluded", value: String(holSkipped) },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 52
  bizSpec(
    "exact-date-difference",
    "Exact Date Difference (Years / Months / Days)",
    "Calculate exact elapsed years, months, days, total weeks, and total hours between any two calendar dates.",
    ["date difference", "days between dates", "age calculator"],
    [
      { key: "dateA", label: "Start Date", type: "date", defaultValue: "2025-01-15" },
      { key: "dateB", label: "End Date", type: "date", defaultValue: "2026-12-04" },
    ],
    (v) => {
      const a = new Date(`${getStringVal(v, "dateA")}T00:00:00Z`);
      const b = new Date(`${getStringVal(v, "dateB")}T00:00:00Z`);
      if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()))
        return { ok: false, error: "Enter two valid dates." };
      const diffMs = Math.abs(b.getTime() - a.getTime());
      const days = Math.round(diffMs / 86400000);
      return {
        ok: true,
        metrics: [
          { label: "Total Days", value: days.toLocaleString(), tone: "accent" },
          { label: "Weeks + Days", value: `${Math.floor(days / 7)}w ${days % 7}d` },
          { label: "Total Hours", value: (days * 24).toLocaleString() },
        ],
      };
    },
  ),

  // 53
  bizSpec(
    "add-subtract-date-calculator",
    "Add / Subtract Days, Weeks & Months from Date",
    "Compute Net-30, Net-60, or contract expiration target dates by adding or subtracting days, weeks, and months.",
    ["add days to date", "net 30 date", "due date calculator"],
    [
      { key: "baseDate", label: "Base Date", type: "date", defaultValue: "2026-04-01" },
      { key: "days", label: "Days (+/-)", type: "number", defaultValue: 30 },
      { key: "months", label: "Months (+/-)", type: "number", defaultValue: 0 },
    ],
    (v) => {
      const d = new Date(`${getStringVal(v, "baseDate")}T00:00:00Z`);
      if (Number.isNaN(d.getTime())) return { ok: false, error: "Invalid base date." };
      d.setUTCMonth(d.getUTCMonth() + Math.trunc(getNumberVal(v, "months", 0)));
      d.setUTCDate(d.getUTCDate() + Math.trunc(getNumberVal(v, "days", 30)));
      const iso = d.toISOString().slice(0, 10);
      const weekday = d.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
      return {
        ok: true,
        metrics: [
          { label: "Result Date", value: iso, tone: "accent" },
          { label: "Day of Week", value: weekday },
        ],
      };
    },
  ),

  // 54
  bizSpec(
    "fiscal-quarter-iso-week",
    "ISO Week Number & Fiscal Quarter Lookup",
    "Inspect ISO-8601 week number (W01–W53), day of year, calendar quarter, and fiscal quarter for any date.",
    ["iso week number", "fiscal quarter", "day of year"],
    [
      { key: "date", label: "Date", type: "date", defaultValue: "2026-10-15" },
      {
        key: "fyStartMonth",
        label: "Fiscal Year Start Month (1=Jan, 4=Apr, 7=Jul, 10=Oct)",
        type: "number",
        defaultValue: 1,
        min: 1,
        max: 12,
      },
    ],
    (v) => {
      const d = new Date(`${getStringVal(v, "date")}T00:00:00Z`);
      if (Number.isNaN(d.getTime())) return { ok: false, error: "Invalid date." };
      const tmp = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
      const dayNum = tmp.getUTCDay() || 7;
      tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
      const isoWeek = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
      const m = d.getUTCMonth() + 1;
      const fyStart = Math.max(1, Math.min(12, Math.trunc(getNumberVal(v, "fyStartMonth", 1))));
      const shiftedM = ((m - fyStart + 12) % 12) + 1;
      const fq = Math.ceil(shiftedM / 3);
      return {
        ok: true,
        metrics: [
          {
            label: "ISO Week",
            value: `${tmp.getUTCFullYear()}-W${String(isoWeek).padStart(2, "0")}`,
            tone: "accent",
          },
          { label: "Calendar Quarter", value: `Q${Math.ceil(m / 3)}` },
          { label: "Fiscal Quarter", value: `FY Q${fq}` },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 55
  bizSpec(
    "contract-renewal-notice-deadline",
    "Contract Renewal & Cancellation Notice Calculator",
    "Calculate exact last-day-to-cancel notice deadline before auto-renewal kicks in for annual SaaS or lease contracts.",
    ["contract renewal", "cancellation notice deadline", "auto renewal"],
    [
      { key: "renewalDate", label: "Renewal Date", type: "date", defaultValue: "2026-12-31" },
      {
        key: "noticeDays",
        label: "Required Notice Window (days)",
        type: "number",
        defaultValue: 60,
        min: 1,
        max: 365,
      },
    ],
    (v) => {
      const r = new Date(`${getStringVal(v, "renewalDate")}T00:00:00Z`);
      if (Number.isNaN(r.getTime())) return { ok: false, error: "Invalid renewal date." };
      const notice = Math.max(1, Math.trunc(getNumberVal(v, "noticeDays", 60)));
      const deadline = new Date(r);
      deadline.setUTCDate(deadline.getUTCDate() - notice);
      const remind = new Date(deadline);
      remind.setUTCDate(remind.getUTCDate() - 14);
      return {
        ok: true,
        metrics: [
          { label: "Notice Cutoff Date", value: deadline.toISOString().slice(0, 10), tone: "warn" },
          {
            label: "Recommended 2-Wk Reminder",
            value: remind.toISOString().slice(0, 10),
            tone: "accent",
          },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 56
  bizSpec(
    "global-standup-overlap-finder",
    "Remote Team Overlapping Standup Window Finder",
    "Find shared 9am–5pm working hour overlaps across two or three UTC timezone offsets cleanly.",
    ["remote team hours", "timezone overlap", "utc offset overlap"],
    [
      {
        key: "tz1",
        label: "Team 1 UTC Offset (hrs)",
        type: "number",
        defaultValue: -5,
        min: -12,
        max: 14,
      },
      {
        key: "tz2",
        label: "Team 2 UTC Offset (hrs)",
        type: "number",
        defaultValue: 1,
        min: -12,
        max: 14,
      },
      {
        key: "tz3",
        label: "Team 3 UTC Offset (hrs)",
        type: "number",
        defaultValue: 5.5,
        min: -12,
        max: 14,
        step: 0.5,
      },
    ],
    (v) => {
      const offsets = [
        getNumberVal(v, "tz1", -5),
        getNumberVal(v, "tz2", 1),
        getNumberVal(v, "tz3", 5.5),
      ];
      const overlappingUtc: number[] = [];
      for (let utcHr = 0; utcHr < 24; utcHr += 0.5) {
        const ok = offsets.every((off) => {
          const local = (((utcHr + off) % 24) + 24) % 24;
          return local >= 8 && local <= 18.5;
        });
        if (ok) overlappingUtc.push(utcHr);
      }
      const fmtHr = (h: number) =>
        `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 === 0 ? "00" : "30"}`;
      return {
        ok: true,
        summary: overlappingUtc.length
          ? `Shared 08:00–18:30 window exists (${(overlappingUtc.length * 0.5).toFixed(1)} hours).`
          : "No single 08:00–18:30 window fits all 3 timezones simultaneously — async handoff recommended.",
        metrics: [
          {
            label: "Overlap Duration",
            value: `${(overlappingUtc.length * 0.5).toFixed(1)} hrs`,
            tone: overlappingUtc.length ? "accent" : "warn",
          },
          {
            label: "First UTC Slot",
            value: overlappingUtc[0] !== undefined ? `${fmtHr(overlappingUtc[0])} UTC` : "None",
          },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 57
  bizSpec(
    "wifi-qr-poster-generator",
    "Printable Wi-Fi Guest QR Poster (SVG)",
    "Generate a crisp printable SVG Wi-Fi sign with embedded scannable WIFI: QR code so guests connect in one scan.",
    ["wifi qr poster", "guest wifi sign", "printable wifi qr"],
    [
      {
        key: "ssid",
        label: "Wi-Fi Network Name (SSID)",
        type: "text",
        defaultValue: "IJM_Studio_Guest",
      },
      { key: "password", label: "Wi-Fi Password", type: "text", defaultValue: "localfirst2026" },
      {
        key: "venue",
        label: "Title / Venue Label",
        type: "text",
        defaultValue: "Guest Wi-Fi Access",
      },
    ],
    async (v) => {
      const ssid = getStringVal(v, "ssid").trim();
      const pass = getStringVal(v, "password");
      const venue = getStringVal(v, "venue", "Guest Wi-Fi").trim();
      if (!ssid) return { ok: false, error: "Enter a Wi-Fi network SSID." };
      const payload = `WIFI:T:WPA;S:${ssid};P:${pass};;`;
      const qrSvg = await QRCode.toString(payload, { type: "svg", margin: 1, width: 220 });
      const innerQr = qrSvg
        .replace(/<\?xml[\s\S]*?\?>/, "")
        .replace(/<svg[^>]*>/, "")
        .replace(/<\/svg>/, "");
      const poster = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 440" width="360" height="440"><rect width="360" height="440" rx="28" fill="#141418"/><rect x="20" y="20" width="320" height="400" rx="20" fill="#ffffff"/><text x="180" y="64" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="#141418">${escapeHtmlText(venue)}</text><g transform="translate(70,88)">${innerQr}</g><text x="180" y="346" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#141418">Network: ${escapeHtmlText(ssid)}</text><text x="180" y="374" text-anchor="middle" font-family="monospace" font-size="13" fill="#52525b">Pass: ${escapeHtmlText(pass || "(Open)")}</text></svg>`;
      return {
        ok: true,
        previewSvg: poster,
        outputText: poster,
        outputLabel: "Printable Wi-Fi QR Poster SVG",
        download: { filename: "wifi-poster.svg", mimeType: "image/svg+xml", content: poster },
      };
    },
    SUB_DOC,
    { outputTypes: ["svg"] },
  ),

  // 58
  bizSpec(
    "html-email-signature-generator",
    "HTML Email Signature Generator",
    "Build a clean, XSS-escaped table-based HTML email signature compatible with Gmail, Apple Mail, and Outlook.",
    ["email signature generator", "gmail signature html", "outlook signature"],
    [
      { key: "name", label: "Full Name", type: "text", defaultValue: "Maya Patel" },
      {
        key: "role",
        label: "Title & Company",
        type: "text",
        defaultValue: "Operations Lead · IJM",
      },
      { key: "email", label: "Email", type: "text", defaultValue: "maya@example.org" },
      { key: "website", label: "Website URL", type: "text", defaultValue: "https://example.org" },
      { key: "accent", label: "Accent Color", type: "color", defaultValue: "#141418" },
    ],
    (v) => {
      const name = escapeHtmlText(getStringVal(v, "name").trim() || "Your Name");
      const role = escapeHtmlText(getStringVal(v, "role").trim());
      const email = escapeHtmlText(getStringVal(v, "email").trim());
      const urlRaw = getStringVal(v, "website").trim();
      const safeUrl = /^https?:\/\//i.test(urlRaw) ? escapeHtmlText(urlRaw) : "https://example.org";
      const accent = escapeHtmlText(getStringVal(v, "accent", "#141418"));
      const html = `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,sans-serif;font-size:14px;color:#141418;">\n  <tr>\n    <td style="border-left:4px solid ${accent};padding-left:14px;">\n      <div style="font-weight:700;font-size:16px;">${name}</div>\n      <div style="color:#52525b;margin:2px 0 6px;">${role}</div>\n      <div><a href="mailto:${email}" style="color:${accent};text-decoration:none;">${email}</a> &nbsp;|&nbsp; <a href="${safeUrl}" style="color:${accent};text-decoration:none;">${safeUrl}</a></div>\n    </td>\n  </tr>\n</table>`;
      return {
        ok: true,
        outputText: html,
        outputLabel: "HTML Signature Code",
        download: {
          filename: "email-signature.html",
          mimeType: "text/html;charset=utf-8",
          content: html,
        },
      };
    },
    SUB_DOC,
  ),

  // 59
  bizSpec(
    "upc-ean-check-digit-calculator",
    "UPC-A / EAN-13 / GTIN Check Digit Calculator",
    "Validate or compute the GS1 Modulo-10 check digit for UPC-A (12 digits), EAN-13 (13 digits), and GTIN-14 retail barcodes.",
    ["ean 13 check digit", "upc check digit", "gtin validator", "sku barcode"],
    [
      {
        key: "digits",
        label: "11, 12, or 13 Base Digits",
        type: "text",
        defaultValue: "978014300723",
      },
    ],
    (v) => {
      const clean = getStringVal(v, "digits").replace(/\D/g, "");
      if (clean.length < 7 || clean.length > 17)
        return { ok: false, error: "Enter 7 to 17 numeric barcode digits." };
      let sum = 0;
      const rev = clean.split("").reverse();
      for (let i = 0; i < rev.length; i++) sum += Number(rev[i]) * (i % 2 === 0 ? 3 : 1);
      const check = (10 - (sum % 10)) % 10;
      return {
        ok: true,
        metrics: [
          { label: "Check Digit", value: String(check), tone: "accent" },
          { label: "Complete Code", value: `${clean}${check}` },
        ],
      };
    },
    SUB_DOC,
  ),

  // 60
  bizSpec(
    "isbn-10-13-converter",
    "ISBN-10 ⇄ ISBN-13 Converter & Validator",
    "Validate book ISBN-10 and ISBN-13 check digits and convert cleanly between 10-digit and 13-digit formats.",
    ["isbn converter", "isbn 10 to 13", "isbn validator", "book isbn"],
    [{ key: "isbn", label: "ISBN-10 or ISBN-13", type: "text", defaultValue: "0-14-300723-X" }],
    (v) => {
      const clean = getStringVal(v, "isbn")
        .toUpperCase()
        .replace(/[^0-9X]/g, "");
      if (clean.length === 10) {
        let sum = 0;
        for (let i = 0; i < 10; i++) {
          const val = clean[i] === "X" && i === 9 ? 10 : Number(clean[i]);
          if (Number.isNaN(val)) return { ok: false, error: "Invalid ISBN-10 character." };
          sum += val * (10 - i);
        }
        if (sum % 11 !== 0) return { ok: false, error: "Invalid ISBN-10 checksum." };
        const base12 = `978${clean.slice(0, 9)}`;
        let s13 = 0;
        for (let i = 0; i < 12; i++) s13 += Number(base12[i]) * (i % 2 === 0 ? 1 : 3);
        const c13 = (10 - (s13 % 10)) % 10;
        return {
          ok: true,
          metrics: [
            { label: "ISBN-10 Status", value: "Valid", tone: "accent" },
            { label: "ISBN-13", value: `${base12}${c13}` },
          ],
        };
      }
      if (clean.length === 13 && /^\d{13}$/.test(clean)) {
        let s = 0;
        for (let i = 0; i < 12; i++) s += Number(clean[i]) * (i % 2 === 0 ? 1 : 3);
        const valid = (10 - (s % 10)) % 10 === Number(clean[12]);
        if (!valid) return { ok: false, error: "Invalid ISBN-13 check digit." };
        let isbn10 = "N/A (979 prefix)";
        if (clean.startsWith("978")) {
          const core = clean.slice(3, 12);
          let s10 = 0;
          for (let i = 0; i < 9; i++) s10 += Number(core[i]) * (10 - i);
          const r = (11 - (s10 % 11)) % 11;
          isbn10 = `${core}${r === 10 ? "X" : r}`;
        }
        return {
          ok: true,
          metrics: [
            { label: "ISBN-13 Status", value: "Valid", tone: "accent" },
            { label: "ISBN-10", value: isbn10 },
          ],
        };
      }
      return { ok: false, error: "Enter a 10-digit or 13-digit ISBN." };
    },
    SUB_DOC,
  ),

  // 61
  bizSpec(
    "luhn-number-validator",
    "Luhn Modulo-10 Check Digit Validator",
    "Validate IMEI, NPI, test card numbers, or custom numeric IDs against the standard Luhn Modulo-10 checksum algorithm.",
    ["luhn validator", "mod 10 check", "imei validator"],
    [{ key: "number", label: "Digit Sequence", type: "text", defaultValue: "79927398713" }],
    (v) => {
      const digits = getStringVal(v, "number").replace(/\D/g, "");
      if (digits.length < 2) return { ok: false, error: "Enter at least 2 numeric digits." };
      let sum = 0;
      let dbl = false;
      for (let i = digits.length - 1; i >= 0; i--) {
        let n = Number(digits[i]);
        if (dbl) {
          n *= 2;
          if (n > 9) n -= 9;
        }
        sum += n;
        dbl = !dbl;
      }
      const valid = sum % 10 === 0;
      return {
        ok: true,
        metrics: [
          {
            label: "Luhn Check",
            value: valid ? "Valid (Mod 10 = 0)" : "Invalid Checksum",
            tone: valid ? "accent" : "warn",
          },
          { label: "Length", value: `${digits.length} digits` },
        ],
      };
    },
    SUB_DOC,
  ),

  // 62
  bizSpec(
    "iban-mod97-validator",
    "IBAN Structure & Mod-97 Checksum Validator",
    "Validate International Bank Account Numbers (IBAN) via ISO 13616 Mod-97 checksum and inspect country & BBAN breakdown.",
    ["iban validator", "mod 97 iban", "bank account check"],
    [
      {
        key: "iban",
        label: "IBAN String",
        type: "text",
        defaultValue: "DE89 3704 0044 0532 0130 00",
      },
    ],
    (v) => {
      const clean = getStringVal(v, "iban").replace(/\s+/g, "").toUpperCase();
      if (!/^[A-Z]{2}\d{2}[A-Z0-9]{8,30}$/.test(clean)) {
        return { ok: false, error: "Invalid IBAN character format (expected CCKK + BBAN)." };
      }
      const rearranged = clean.slice(4) + clean.slice(0, 4);
      const expanded = rearranged.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
      let rem = 0;
      for (const ch of expanded) rem = (rem * 10 + Number(ch)) % 97;
      const valid = rem === 1;
      return {
        ok: true,
        metrics: [
          {
            label: "Mod-97 Checksum",
            value: valid ? "Valid (= 1)" : `Invalid (rem=${rem})`,
            tone: valid ? "accent" : "warn",
          },
          { label: "Country Code", value: clean.slice(0, 2) },
          { label: "BBAN", value: clean.slice(4) },
        ],
      };
    },
    SUB_DOC,
  ),

  // 63
  bizSpec(
    "swift-bic-parser",
    "SWIFT / BIC Bank Code Structure Parser",
    "Parse 8- or 11-character ISO 9362 SWIFT/BIC codes into Institution, Country ISO-2, Location, and Branch codes.",
    ["swift code parser", "bic lookup", "bank identifier code"],
    [{ key: "bic", label: "SWIFT / BIC Code", type: "text", defaultValue: "DEUTDEFF500" }],
    (v) => {
      const bic = getStringVal(v, "bic").trim().toUpperCase();
      if (!/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(bic)) {
        return {
          ok: false,
          error: "Expected 8 or 11 character SWIFT/BIC format (e.g. CHASUS33 or DEUTDEFF500).",
        };
      }
      return {
        ok: true,
        metrics: [
          { label: "Bank Institution", value: bic.slice(0, 4), tone: "accent" },
          { label: "Country", value: bic.slice(4, 6) },
          { label: "Location", value: bic.slice(6, 8) },
          { label: "Branch Code", value: bic.slice(8) || "XXX (Head Office)" },
        ],
      };
    },
    SUB_DOC,
  ),

  // 64
  bizSpec(
    "saas-proration-calculator",
    "SaaS Mid-Cycle Upgrade Proration Calculator",
    "Calculate net credit/charge when upgrading or downgrading a subscription plan mid-billing-cycle.",
    ["proration calculator", "saas upgrade billing", "unused credit"],
    [
      {
        key: "oldPrice",
        label: "Current Plan Price ($)",
        type: "number",
        defaultValue: 29,
        min: 0,
      },
      { key: "newPrice", label: "New Plan Price ($)", type: "number", defaultValue: 99, min: 0 },
      {
        key: "daysRemaining",
        label: "Days Remaining in Cycle",
        type: "number",
        defaultValue: 18,
        min: 1,
        max: 365,
      },
      {
        key: "cycleDays",
        label: "Total Days in Cycle",
        type: "number",
        defaultValue: 30,
        min: 1,
        max: 366,
      },
    ],
    (v) => {
      const oldP = getNumberVal(v, "oldPrice", 29);
      const newP = getNumberVal(v, "newPrice", 99);
      const rem = Math.min(
        getNumberVal(v, "cycleDays", 30),
        Math.max(0, getNumberVal(v, "daysRemaining", 18)),
      );
      const tot = Math.max(1, getNumberVal(v, "cycleDays", 30));
      const frac = rem / tot;
      const unusedCredit = oldP * frac;
      const newCharge = newP * frac;
      const netDue = newCharge - unusedCredit;
      return {
        ok: true,
        metrics: [
          { label: "Net Invoice Adjustment", value: fmtMoney(netDue), tone: "accent" },
          { label: "Unused Old Credit", value: fmtMoney(-unusedCredit) },
          { label: "Prorated New Charge", value: fmtMoney(newCharge) },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 65
  bizSpec(
    "promo-code-batch-generator",
    "Unique Promo & Voucher Code Batch Generator",
    "Generate batches of unambiguous alphanumeric coupon codes (excluding 0/O and 1/I/L) with custom prefix and CSV export.",
    ["promo code generator", "coupon batch", "voucher codes"],
    [
      { key: "prefix", label: "Code Prefix", type: "text", defaultValue: "SPRING26-" },
      {
        key: "count",
        label: "Quantity (1–200)",
        type: "number",
        defaultValue: 15,
        min: 1,
        max: 200,
      },
      {
        key: "length",
        label: "Random Characters",
        type: "number",
        defaultValue: 8,
        min: 4,
        max: 16,
      },
    ],
    (v) => {
      const prefix = getStringVal(v, "prefix", "SAVE-").trim();
      const count = Math.max(1, Math.min(200, Math.trunc(getNumberVal(v, "count", 15))));
      const len = Math.max(4, Math.min(16, Math.trunc(getNumberVal(v, "length", 8))));
      const alpha = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
      const codes = new Set<string>();
      if (
        typeof globalThis.crypto === "undefined" ||
        typeof globalThis.crypto.getRandomValues !== "function"
      ) {
        return {
          ok: false,
          error:
            "Cryptographically secure random number generator (crypto.getRandomValues) is unavailable.",
        };
      }
      const randBytes = new Uint8Array(len);
      while (codes.size < count) {
        globalThis.crypto.getRandomValues(randBytes);
        let code = prefix;
        for (let i = 0; i < len; i++) code += alpha[randBytes[i]! % alpha.length]!;
        codes.add(code);
      }
      const list = Array.from(codes);
      return {
        ok: true,
        outputText: list.join("\n"),
        outputLabel: `Generated ${list.length} Promo Codes`,
        download: {
          filename: "promo-codes.csv",
          mimeType: "text/csv;charset=utf-8",
          content: `code\n${list.join("\n")}`,
        },
      };
    },
    SUB_SAAS,
  ),

  // 66
  bizSpec(
    "multi-rate-gst-splitter",
    "Multi-Line GST / VAT Tax Breakdown Calculator",
    "Compute CGST/SGST (50/50 split) or multi-tier VAT breakdown across itemized products at custom tax percentages.",
    ["gst splitter", "cgst sgst", "multi rate vat"],
    [
      {
        key: "items",
        label: "Items (Name, Net Amount, Tax %)",
        type: "textarea",
        defaultValue:
          "Consulting Service, 1200, 18\nPrinted Books, 150, 5\nSoftware License, 400, 18",
        rows: 4,
      },
    ],
    (v) => {
      const lines = getStringVal(v, "items")
        .split(/\r?\n/)
        .filter((s) => s.trim());
      if (!lines.length) return { ok: false, error: "Enter at least one taxable line." };
      let netSum = 0,
        taxSum = 0;
      const rows = lines.map((l) => {
        const [name = "Item", amtS = "0", rateS = "0"] = l.split(",").map((s) => s.trim());
        const net = Number(amtS) || 0;
        const rate = Number(rateS) || 0;
        const tax = net * (rate / 100);
        netSum += net;
        taxSum += tax;
        return [
          name,
          fmtMoney(net),
          `${rate}%`,
          fmtMoney(tax / 2),
          fmtMoney(tax / 2),
          fmtMoney(net + tax),
        ];
      });
      return {
        ok: true,
        metrics: [
          { label: "Grand Total", value: fmtMoney(netSum + taxSum), tone: "accent" },
          { label: "Total Tax", value: fmtMoney(taxSum) },
          { label: "Subtotal", value: fmtMoney(netSum) },
        ],
        table: {
          title: "Tax Split (50/50 Half-Tax Breakdown)",
          headers: ["Item", "Net", "Rate", "Half 1", "Half 2", "Gross"],
          rows,
        },
      };
    },
    SUB_DOC,
  ),

  // 67
  bizSpec(
    "overdue-invoice-late-fee",
    "Overdue Invoice Late Fee & Interest Calculator",
    "Compute daily accrued simple interest and optional flat late fee on past-due client invoices.",
    ["late fee calculator", "overdue invoice interest", "accounts receivable"],
    [
      {
        key: "invoiceAmount",
        label: "Invoice Balance ($)",
        type: "number",
        defaultValue: 3200,
        min: 1,
      },
      { key: "daysLate", label: "Days Past Due", type: "number", defaultValue: 42, min: 0 },
      {
        key: "annualPct",
        label: "Annual Late Interest (%)",
        type: "number",
        defaultValue: 18,
        min: 0,
        max: 50,
      },
      {
        key: "flatFee",
        label: "Flat Late Admin Fee ($)",
        type: "number",
        defaultValue: 35,
        min: 0,
      },
    ],
    (v) => {
      const bal = Math.max(0, getNumberVal(v, "invoiceAmount", 3200));
      const days = Math.max(0, getNumberVal(v, "daysLate", 42));
      const apr = Math.max(0, getNumberVal(v, "annualPct", 18)) / 100;
      const flat = Math.max(0, getNumberVal(v, "flatFee", 35));
      const interest = bal * apr * (days / 365);
      return {
        ok: true,
        metrics: [
          { label: "Updated Total Due", value: fmtMoney(bal + interest + flat), tone: "accent" },
          { label: "Accrued Interest", value: fmtMoney(interest) },
          { label: "Flat Late Fee", value: fmtMoney(flat) },
        ],
      };
    },
    SUB_DOC,
  ),

  // 68
  bizSpec(
    "royalty-revenue-split",
    "Co-Author & Partner Revenue Share Calculator",
    "Split gross revenue after platform fees according to custom equity or royalty percentage shares.",
    ["royalty split", "revenue share", "partner payout"],
    [
      { key: "gross", label: "Gross Sales ($)", type: "number", defaultValue: 12000, min: 0 },
      {
        key: "platformPct",
        label: "Platform / Store Fee (%)",
        type: "number",
        defaultValue: 15,
        min: 0,
        max: 60,
      },
      {
        key: "splits",
        label: "Partner Splits (Name: %)",
        type: "textarea",
        defaultValue: "Author A: 50\nAuthor B: 30\nIllustrator: 20",
        rows: 3,
      },
    ],
    (v) => {
      const gross = Math.max(0, getNumberVal(v, "gross", 12000));
      const fee = gross * (getNumberVal(v, "platformPct", 15) / 100);
      const net = gross - fee;
      const lines = getStringVal(v, "splits")
        .split(/\r?\n/)
        .filter((l) => l.trim());
      const parsed = lines.map((l) => {
        const [n = "Partner", p = "0"] = l.split(":");
        return { name: n.trim(), pct: Number(p.trim()) || 0 };
      });
      const pctSum = parsed.reduce((a, b) => a + b.pct, 0);
      if (Math.abs(pctSum - 100) > 0.5)
        return { ok: false, error: `Partner percentages sum to ${pctSum}%, must equal 100%.` };
      return {
        ok: true,
        metrics: [
          { label: "Distributable Pool", value: fmtMoney(net), tone: "accent" },
          { label: "Platform Fees", value: fmtMoney(fee) },
        ],
        table: {
          title: "Payouts",
          headers: ["Recipient", "Share %", "Payout"],
          rows: parsed.map((p) => [p.name, `${p.pct}%`, fmtMoney(net * (p.pct / 100))]),
        },
      };
    },
  ),

  // 69
  bizSpec(
    "price-elasticity-demand",
    "Price Elasticity of Demand (Midpoint PED) Calculator",
    "Measure demand sensitivity to a price change using the midpoint arc elasticity formula and classify Elastic vs Inelastic pricing.",
    ["price elasticity", "demand elasticity", "pricing strategy"],
    [
      { key: "p1", label: "Old Price ($)", type: "number", defaultValue: 50, min: 0.01 },
      { key: "p2", label: "New Price ($)", type: "number", defaultValue: 60, min: 0.01 },
      { key: "q1", label: "Old Quantity Sold", type: "number", defaultValue: 1000, min: 1 },
      { key: "q2", label: "New Quantity Sold", type: "number", defaultValue: 860, min: 0 },
    ],
    (v) => {
      const p1 = getNumberVal(v, "p1", 50);
      const p2 = getNumberVal(v, "p2", 60);
      const q1 = getNumberVal(v, "q1", 1000);
      const q2 = getNumberVal(v, "q2", 860);
      const pctQ = (q2 - q1) / ((q1 + q2) / 2);
      const pctP = (p2 - p1) / ((p1 + p2) / 2);
      if (pctP === 0) return { ok: false, error: "Old and new price must differ." };
      const ped = pctQ / pctP;
      const absPed = Math.abs(ped);
      const revChange = p2 * q2 - p1 * q1;
      return {
        ok: true,
        summary:
          absPed < 1
            ? "Demand is Inelastic (|PED| < 1): price increase raised revenue."
            : "Demand is Elastic (|PED| > 1): customers are price-sensitive.",
        metrics: [
          { label: "Arc Elasticity (PED)", value: ped.toFixed(3), tone: "accent" },
          {
            label: "Revenue Change",
            value: fmtMoney(revChange),
            tone: revChange >= 0 ? "accent" : "warn",
          },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 70
  bizSpec(
    "ten-year-revenue-forecast",
    "10-Year Compound Revenue Forecast Table",
    "Project annual and cumulative ARR/revenue over 10 years at any starting run-rate and annual growth %.",
    ["revenue forecast", "10 year projection", "cagr forecast"],
    [
      {
        key: "startRev",
        label: "Year 1 Revenue ($)",
        type: "number",
        defaultValue: 120000,
        min: 1,
      },
      {
        key: "growthPct",
        label: "Annual Growth Rate (%)",
        type: "number",
        defaultValue: 35,
        min: -50,
        max: 300,
      },
    ],
    (v) => {
      let cur = Math.max(1, getNumberVal(v, "startRev", 120000));
      const g = getNumberVal(v, "growthPct", 35) / 100;
      let cum = 0;
      const rows: string[][] = [];
      for (let y = 1; y <= 10; y++) {
        cum += cur;
        rows.push([`Year ${y}`, fmtMoney(cur), fmtMoney(cum)]);
        cur *= 1 + g;
      }
      return {
        ok: true,
        metrics: [
          { label: "Year 10 Annual Revenue", value: rows[9]?.[1] ?? "—", tone: "accent" },
          { label: "10-Yr Cumulative", value: fmtMoney(cum) },
        ],
        table: {
          title: "10-Year Projection",
          headers: ["Year", "Annual Revenue", "Cumulative"],
          rows,
        },
      };
    },
    SUB_SAAS,
  ),

  // 71
  bizSpec(
    "pay-rate-conversion-matrix",
    "Hourly / Daily / Weekly / Annual Pay Reference Matrix",
    "Convert any hourly wage or annual salary into full-time equivalent daily, weekly, biweekly, monthly, and annual gross pay.",
    ["hourly to salary", "annual to hourly", "pay rate table"],
    [
      { key: "hourly", label: "Hourly Rate ($)", type: "number", defaultValue: 45, min: 1 },
      {
        key: "hoursPerWeek",
        label: "Hours / Week",
        type: "number",
        defaultValue: 40,
        min: 1,
        max: 80,
      },
    ],
    (v) => {
      const hr = Math.max(1, getNumberVal(v, "hourly", 45));
      const hpw = Math.max(1, getNumberVal(v, "hoursPerWeek", 40));
      const weekly = hr * hpw;
      const annual = weekly * 52;
      return {
        ok: true,
        metrics: [
          { label: "Annual (52w)", value: fmtMoney(annual), tone: "accent" },
          { label: "Monthly (Annual/12)", value: fmtMoney(annual / 12) },
          { label: "Biweekly", value: fmtMoney(weekly * 2) },
          { label: "Daily (8h)", value: fmtMoney(hr * 8) },
        ],
      };
    },
  ),

  // 72
  bizSpec(
    "agency-utilization-capacity",
    "Agency Team Utilization & Billable Capacity",
    "Compute billable utilization %, maximum weekly billable capacity, and revenue headroom across team headcount.",
    ["utilization rate", "agency capacity", "billable utilization"],
    [
      { key: "teamSize", label: "Team Headcount", type: "number", defaultValue: 8, min: 1 },
      {
        key: "weeklyHours",
        label: "Paid Hours / Person / Week",
        type: "number",
        defaultValue: 40,
        min: 10,
      },
      {
        key: "billedHours",
        label: "Actual Billable Hours Logged / Week",
        type: "number",
        defaultValue: 230,
        min: 0,
      },
      { key: "rate", label: "Avg Billable Rate ($/hr)", type: "number", defaultValue: 135, min: 1 },
    ],
    (v) => {
      const cap = Math.max(1, getNumberVal(v, "teamSize", 8) * getNumberVal(v, "weeklyHours", 40));
      const billed = Math.max(0, getNumberVal(v, "billedHours", 230));
      const util = (billed / cap) * 100;
      const rate = getNumberVal(v, "rate", 135);
      return {
        ok: true,
        metrics: [
          {
            label: "Utilization Rate",
            value: `${util.toFixed(1)}%`,
            tone: util >= 75 ? "accent" : "warn",
          },
          { label: "Weekly Billed Revenue", value: fmtMoney(billed * rate) },
          { label: "Unused Capacity / Wk", value: `${Math.max(0, cap - billed).toFixed(0)} hrs` },
        ],
      };
    },
    SUB_SAAS,
  ),

  // 73
  bizSpec(
    "okr-progress-scorer",
    "OKR Key Result & Objective Progress Scorer",
    "Track and score Objective & Key Results (0.0 to 1.0 Google OKR scale) with automatic weighted average.",
    ["okr scorer", "objective key results", "okr tracker"],
    [
      {
        key: "krs",
        label: "Key Results (Title, Current, Target)",
        type: "textarea",
        defaultValue:
          "Launch 500+ tools, 540, 500\nZero hydration errors, 100, 100\nNewsletter subscribers, 4200, 6000",
        rows: 4,
      },
    ],
    (v) => {
      const lines = getStringVal(v, "krs")
        .split(/\r?\n/)
        .filter((l) => l.trim());
      if (!lines.length) return { ok: false, error: "Enter at least one Key Result." };
      const rows: string[][] = [];
      let sumScore = 0;
      for (const l of lines) {
        const [title = "KR", curS = "0", tgtS = "100"] = l.split(",").map((s) => s.trim());
        const cur = Number(curS) || 0;
        const tgt = Math.max(0.01, Number(tgtS) || 100);
        const score = Math.min(1, Math.max(0, cur / tgt));
        sumScore += score;
        rows.push([title, String(cur), String(tgt), score.toFixed(2)]);
      }
      const overall = sumScore / lines.length;
      return {
        ok: true,
        metrics: [
          {
            label: "Objective Score",
            value: overall.toFixed(2),
            tone: overall >= 0.7 ? "accent" : "default",
          },
          { label: "Completion %", value: `${Math.round(overall * 100)}%` },
        ],
        table: {
          title: "Key Results Breakdown",
          headers: ["Key Result", "Current", "Target", "Score (0–1)"],
          rows,
        },
      };
    },
    SUB_SAAS,
  ),

  // 74
  bizSpec(
    "swot-matrix-builder",
    "SWOT Strategic Analysis Matrix Builder",
    "Organize Strengths, Weaknesses, Opportunities, and Threats into a structured Markdown & visual HTML strategic brief.",
    ["swot analysis", "swot matrix", "business strategy"],
    [
      {
        key: "topic",
        label: "Initiative / Product",
        type: "text",
        defaultValue: "IJM Browser Toolkit",
      },
      {
        key: "strengths",
        label: "Strengths (one per line)",
        type: "textarea",
        defaultValue: "100% local privacy\nInstant load speed",
        rows: 2,
      },
      {
        key: "weaknesses",
        label: "Weaknesses",
        type: "textarea",
        defaultValue: "Limited by browser memory on multi-GB files",
        rows: 2,
      },
      {
        key: "opportunities",
        label: "Opportunities",
        type: "textarea",
        defaultValue: "Multi-step local workflows\nZero-account enterprise trust",
        rows: 2,
      },
      {
        key: "threats",
        label: "Threats",
        type: "textarea",
        defaultValue: "Ad-heavy clone competitors",
        rows: 2,
      },
    ],
    (v) => {
      const topic = getStringVal(v, "topic", "Strategy").trim();
      const fmtList = (k: string) =>
        getStringVal(v, k)
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean)
          .map((s) => `- ${s}`)
          .join("\n") || "- (None listed)";
      const md = `# SWOT Analysis: ${topic}\n\n## Strengths\n${fmtList("strengths")}\n\n## Weaknesses\n${fmtList("weaknesses")}\n\n## Opportunities\n${fmtList("opportunities")}\n\n## Threats\n${fmtList("threats")}`;
      return {
        ok: true,
        outputText: md,
        outputLabel: "Markdown SWOT Brief",
        download: {
          filename: "swot-analysis.md",
          mimeType: "text/markdown;charset=utf-8",
          content: md,
        },
      };
    },
    SUB_SAAS,
    { inputTypes: ["text"], outputTypes: ["markdown"] },
  ),

  // 75
  bizSpec(
    "eisenhower-priority-matrix",
    "Eisenhower Task Priority Matrix Classifier",
    "Categorize tasks into Do First (Urgent+Important), Schedule, Delegate, or Eliminate quadrants cleanly.",
    ["eisenhower matrix", "priority matrix", "urgent important"],
    [
      {
        key: "tasks",
        label: "Tasks (Task, urgent:y/n, important:y/n)",
        type: "textarea",
        defaultValue:
          "Fix checkout bug, y, y\nQuarterly strategy review, n, y\nReply to routine vendor ping, y, n\nReorganize archive icons, n, n",
        rows: 5,
      },
    ],
    (v) => {
      const lines = getStringVal(v, "tasks")
        .split(/\r?\n/)
        .filter((l) => l.trim());
      if (!lines.length) return { ok: false, error: "Enter at least one task." };
      const rows = lines.map((l) => {
        const [task = "Task", u = "n", imp = "n"] = l.split(",").map((s) => s.trim().toLowerCase());
        const isU = u.startsWith("y") || u === "true";
        const isI = imp.startsWith("y") || imp === "true";
        const quad =
          isU && isI
            ? "Q1: Do Immediately"
            : !isU && isI
              ? "Q2: Schedule Focus Time"
              : isU && !isI
                ? "Q3: Delegate"
                : "Q4: Drop / Defer";
        return [task, isU ? "Yes" : "No", isI ? "Yes" : "No", quad];
      });
      return {
        ok: true,
        table: {
          title: "Eisenhower Quadrant Assignment",
          headers: ["Task", "Urgent", "Important", "Action"],
          rows,
        },
      };
    },
    SUB_SAAS,
    { inputTypes: ["text"], outputTypes: ["table"] },
  ),
];
