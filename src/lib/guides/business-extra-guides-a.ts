import type { ToolGuideMap } from "./types";

const BIZ_PRIVACY =
  "Financial projections, payroll numbers, and client document details calculate locally inside browser memory—no amounts, client names, or assumptions leave your device. Hosted deployments load cookie-free analytics and Google Fonts.";

export const BUSINESS_EXTRA_GUIDES_A: ToolGuideMap = {
  "compound-interest-calculator": {
    slug: "compound-interest-calculator",
    summary:
      "Project ending investment balances, cumulative contributions, and total compound interest earned across monthly, quarterly, or annual compounding schedules.",
    whenToUse:
      "Compare long-term savings growth scenarios, CD yields, or recurring contribution plans over multi-year horizons.",
    steps: [
      "Enter Starting Principal ($), Monthly Contribution ($), Annual Interest Rate (%), and investment Years.",
      "Pick a Compounding frequency (Monthly, Quarterly, or Annually).",
      "Inspect ending total, principal-vs-interest split, and the year-by-year growth schedule.",
    ],
    inputsAndOutputs: [
      "Inputs: Starting principal, monthly contribution, nominal annual rate %, duration in years, and compounding interval.",
      "Outputs: Final balance, principal contributed, total compound interest earned, and annual schedule table.",
    ],
    limitations: [
      "Assumes a constant nominal interest rate and steady contributions without modeling inflation, management fees, or capital-gains taxes; informational only, not investment advice.",
      "Monthly deposits assume end-of-period contribution timing.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "simple-interest-calculator": {
    slug: "simple-interest-calculator",
    summary:
      "Calculate simple interest (I = P * r * t) and total maturity repayment value over a chosen number of months without interest compounding.",
    whenToUse:
      "Useful for short-term bridge notes, promissory IOUs, flat-fee treasury bills, or classroom finance problems.",
    steps: [
      "Enter Principal ($), Annual Rate (%), and Duration (Months).",
      "Inspect accrued simple interest and total maturity payout.",
    ],
    inputsAndOutputs: [
      "Inputs: Principal amount, simple annual percentage rate, and duration in months.",
      "Outputs: Interest accrued, total maturity balance, and effective monthly interest cost.",
    ],
    limitations: [
      "Uses simple non-compounding time weighting (Months / 12) and does not account for late penalties, fees, or actual/365 day-count conventions.",
      "Educational estimate only—verify promissory note terms with formal lender agreements.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "roi-cagr-calculator": {
    slug: "roi-cagr-calculator",
    summary:
      "Compute cumulative Return on Investment (ROI %), net profit dollar gain, multiple on invested capital, and annualized Compound Annual Growth Rate (CAGR).",
    whenToUse:
      "Compare returns fairly across investments held for unequal time spans (for instance, a 2-year startup bet vs a 5-year index fund).",
    steps: [
      "Enter Initial Investment ($), Final Value ($), and Holding Period (Years).",
      "Inspect Net Profit, Total ROI %, and smoothed annualized CAGR %.",
    ],
    inputsAndOutputs: [
      "Inputs: Initial outlay, ending value, and holding duration in years.",
      "Outputs: Net gain/loss, cumulative ROI %, equity multiple, and annualized CAGR %.",
    ],
    limitations: [
      "CAGR smooths interim volatility and assumes no intermediate cash inflows or withdrawals (use NPV / IRR for staggered cash flows).",
      "Informational calculation only—does not adjust for inflation or investment taxes.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "break-even-calculator": {
    slug: "break-even-calculator",
    summary:
      "Determine exact unit break-even volume, break-even revenue, contribution margin per unit, and projected profit or margin of safety at target sales.",
    whenToUse:
      "Essential before launching a physical product, event ticket tier, or fixed-overhead service line.",
    steps: [
      "Enter Fixed Costs ($), Selling Price per Unit ($), Variable Cost per Unit ($), and Projected Sales Volume (Units).",
      "Review Contribution Margin per unit, Break-Even Units, Break-Even Revenue, and Profit at Target Volume.",
    ],
    inputsAndOutputs: [
      "Inputs: Fixed overhead, unit price, unit variable cost, and target unit sales.",
      "Outputs: Contribution margin ($ and %), break-even units/dollars, and profit sensitivity metrics.",
    ],
    limitations: [
      "Assumes flat unit selling price and constant variable cost without volume discounts, stepped fixed overhead, or sales taxes.",
      "If variable cost meets or exceeds selling price, break-even is mathematically unreachable.",
      "Treat results as planning estimates — real break-even depends on actual costs, prices, and sales volume, and this is not financial advice.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "markup-margin-matrix": {
    slug: "markup-margin-matrix",
    summary:
      "Convert any unit cost into a side-by-side table showing Gross Margin %, equivalent Markup %, target Selling Price, and Profit per unit from 10% to 80%.",
    whenToUse:
      "Prevents the classic retail pricing mistake of applying a 30% markup when targeting a 30% gross profit margin.",
    steps: [
      "Enter your product's Unit Cost ($).",
      "Review the conversion matrix comparing Markup % vs Gross Margin % across common wholesale and retail tiers.",
    ],
    inputsAndOutputs: [
      "Input: Unit Cost ($).",
      "Output: Reference pricing table across standard margin tiers showing selling price, markup %, and gross profit dollars.",
    ],
    limitations: [
      "Excludes payment gateway fees, sales tax, shipping subsidies, and return shrinkage from unit cost unless baked in beforehand.",
      "Generates fixed benchmark margin tiers rather than arbitrary single-margin entry (use Profit Margin Calculator for custom values).",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "stripe-paypal-fee-calculator": {
    slug: "stripe-paypal-fee-calculator",
    summary:
      "Calculate net payout after card-processing percentage + fixed transaction fees (such as 2.9% + $0.30) AND compute the exact invoice gross-up needed to net your full target amount.",
    whenToUse:
      "Helpful for freelancers, nonprofits, or SaaS billing teams passing exact processing fees transparently or auditing net settlements.",
    steps: [
      "Enter your Target or Charge Amount ($).",
      "Verify Percentage Fee (%) and Fixed Per-Transaction Fee ($) matching your processor plan.",
      "Inspect both Net Payout (if absorbing fees) and Required Gross Charge (if passing fees cleanly).",
    ],
    inputsAndOutputs: [
      "Inputs: Base dollar amount, percentage rate, and fixed cents fee.",
      "Outputs: Net Settlement metrics and Gross-Up invoice amount.",
    ],
    limitations: [
      "Does not automatically include international card surcharges (+1.5%), currency conversion spreads, or ACH caps—confirm your merchant agreement and local rules on fee pass-throughs.",
      "Rounded to standard 2-decimal currency cents.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "freelance-hourly-rate-calculator": {
    slug: "freelance-hourly-rate-calculator",
    summary:
      "Back-calculate sustainable freelance hourly and day rates from desired annual take-home income, overhead costs, effective tax rate, working weeks, and billable hours per week.",
    whenToUse:
      "Prevents underpricing when transitioning from W-2 employment (where PTO, taxes, and health benefits are employer-funded) to independent contracting.",
    steps: [
      "Enter Target Annual Net Income ($), Annual Business Overhead ($), and Effective Tax Rate (%).",
      "Set realistic Working Weeks / Year (after vacation/sick days) and Billable Hours / Week (excluding admin/sales).",
      "Inspect required gross revenue, hourly billing rate, and 8-hour day rate.",
    ],
    inputsAndOutputs: [
      "Inputs: Net income goal, annual expenses, tax percentage, active weeks, and weekly billable hours.",
      "Outputs: Gross billing target, sustainable hourly rate, day rate, and utilization metrics.",
    ],
    limitations: [
      "Uses a flat user-supplied effective tax % rather than modeling progressive self-employment brackets, deductions, or local VAT—consult an accountant for tax planning.",
      "Assumes consistent weekly billing utilization across active weeks.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "project-scope-quote-estimator": {
    slug: "project-scope-quote-estimator",
    summary:
      "Price fixed-bid client proposals from estimated base hours, blended hourly rate, contingency risk buffer %, and optional retainer discount %.",
    whenToUse:
      "Builds defensible SOW pricing tables covering scope creep buffers before sending client proposals.",
    steps: [
      "Enter Estimated Base Hours and Blended Hourly Rate ($).",
      "Set Risk / Contingency Buffer (%) and any Client Retainer Discount (%).",
      "Inspect Base Fee, Buffer Reserve, Net Quote Total, and Effective Hourly Yield.",
    ],
    inputsAndOutputs: [
      "Inputs: Base hours, hourly rate, contingency %, and discount %.",
      "Outputs: Quote breakdown metrics and tiered low/expected/buffered estimate table.",
    ],
    limitations: [
      "Does not itemize multi-role rate cards separately (use blended team rate) or calculate sales tax/VAT.",
      "Estimating base hours accurately remains critical for fixed-fee profitability.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "startup-runway-burn-calculator": {
    slug: "startup-runway-burn-calculator",
    summary:
      "Calculate net monthly burn rate, zero-growth cash runway months, and revenue-growth-adjusted runway month-by-month until cash exhaustion or profitability.",
    whenToUse:
      "Essential before board updates, fundraising kickoffs, or hiring approvals to quantify exact cash runway.",
    steps: [
      "Enter Cash in Bank ($), Gross Monthly Operating Expenses ($), Current Monthly Revenue ($), and Monthly Revenue Growth (%).",
      "Inspect Gross vs Net Burn, Zero-Growth Runway, and Growth-Adjusted Cash Runway.",
    ],
    inputsAndOutputs: [
      "Inputs: Cash reserves, monthly OpEx, monthly revenue, and MoM revenue growth %.",
      "Outputs: Net burn rate, zero-growth runway months, and month-by-month growth simulation.",
    ],
    limitations: [
      "Assumes fixed monthly operating expenses (no step-function hiring spikes) and smooth compounding revenue growth—informational financial model only, not audit advice.",
      "Caps runway horizons safely when projected monthly revenue overtakes burn (cash-flow positive).",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "cac-ltv-saas-calculator": {
    slug: "cac-ltv-saas-calculator",
    summary:
      "Compute Customer Acquisition Cost (CAC), gross-margin-adjusted Lifetime Value (LTV), LTV:CAC ratio, and CAC payback months for subscription SaaS.",
    whenToUse:
      "Benchmarks unit economics ahead of investor diligence or paid acquisition budget increases.",
    steps: [
      "Enter Monthly Sales & Marketing Spend ($), New Customers Acquired / Month, Monthly ARPA ($), Gross Margin (%), and Monthly Logo Churn (%).",
      "Review CAC, LTV, LTV:CAC ratio, and Payback Months against common SaaS benchmarks.",
    ],
    inputsAndOutputs: [
      "Inputs: S&M spend, new customer count, ARPA, gross margin %, and monthly churn %.",
      "Outputs: CAC, Lifetime months (1/churn), LTV, LTV:CAC multiple, and payback period.",
    ],
    limitations: [
      "Uses standard simplified steady-state formula LTV = (ARPA * Gross Margin) / Churn; real cohort retention curves often decay non-linearly.",
      "Does not model expansion MRR or net negative churn.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "saas-mrr-arr-nrr-calculator": {
    slug: "saas-mrr-arr-nrr-calculator",
    summary:
      "Reconcile Ending MRR, annualized ARR, Net Revenue Retention (NRR %), and Gross Revenue Retention (GRR %) from cohort monthly MRR movements.",
    whenToUse:
      "Great for monthly SaaS financial closes and tracking whether expansion upgrades outpace customer churn.",
    steps: [
      "Enter Starting MRR, New Business MRR, Expansion MRR, Contraction MRR, and Churned MRR.",
      "Inspect Net New MRR, Ending MRR, Ending ARR (12x), NRR %, and GRR %.",
    ],
    inputsAndOutputs: [
      "Inputs: Five monthly recurring revenue movement buckets ($).",
      "Outputs: Ending MRR/ARR, Net New MRR, NRR %, and GRR % (excluding new logos).",
    ],
    limitations: [
      "Computes monthly period retention annualized naively (`Ending ARR = 12 * Ending MRR`) rather than 12-month trailing cohort NRR.",
      "Requires consistent recurring billing normalization across annual vs monthly plans.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "ecommerce-unit-economics": {
    slug: "ecommerce-unit-economics",
    summary:
      "Calculate contribution profit per D2C order after deducting product COGS, fulfillment/shipping, ad CPA, and expected product return/refund allowance.",
    whenToUse:
      "Avoid scaling unprofitable ad campaigns by verifying true net margin per checkout order before raising daily ad budgets.",
    steps: [
      "Enter Retail Order Price ($), Product COGS ($), Fulfillment & Shipping ($), Ad Spend per Order (CPA $), and Expected Return Rate (%).",
      "Inspect Contribution Profit per order, Net Margin %, and Break-Even ROAS.",
    ],
    inputsAndOutputs: [
      "Inputs: AOV, COGS, shipping, CPA, and return rate %.",
      "Outputs: Net unit profit, net margin %, return impact, and break-even ROAS target.",
    ],
    limitations: [
      "Does not include merchant payment processing fees or fixed warehouse overhead unless added to COGS/fulfillment.",
      "Operational estimate only—verify exact fulfillment carrier tiers and tax nexus separately.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "inventory-eoq-reorder": {
    slug: "inventory-eoq-reorder",
    summary:
      "Compute optimal Economic Order Quantity (Wilson EOQ = sqrt(2DS/H)), annual order frequency, and safety-stock Reorder Point (ROP) from demand and lead time.",
    whenToUse:
      "Balances bulk purchase/shipping setup savings against warehouse carrying costs for physical SKU planning.",
    steps: [
      "Enter Annual Demand (units), Fixed Cost per Order ($), Annual Holding Cost / Unit ($), Supplier Lead Time (days), and Safety Buffer (days).",
      "Inspect Optimal Order Quantity (EOQ), Expected Orders/Year, and Reorder Point unit threshold.",
    ],
    inputsAndOutputs: [
      "Inputs: Annual unit demand, fixed ordering cost, holding cost per unit-year, lead days, and safety stock days.",
      "Outputs: EOQ units, annual ordering/holding cost estimate, and ROP trigger stock.",
    ],
    limitations: [
      "Classical Wilson EOQ assumes steady uniform demand, constant supplier lead times, and no quantity price breaks.",
      "Seasonal spikes require adjusting safety buffer assumptions manually.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "asset-depreciation-calculator": {
    slug: "asset-depreciation-calculator",
    summary:
      "Generate a year-by-year depreciation expense, accumulated depreciation, and ending book value table under Straight-Line or Double Declining Balance (DDB).",
    whenToUse:
      "Useful for modeling equipment write-downs in startup budgets or studying financial accounting depreciation schedules.",
    steps: [
      "Enter Asset Cost ($), Salvage Value ($), and Useful Life (Years).",
      "Pick Straight-Line or Double Declining Balance (DDB) Method.",
      "Inspect the complete multi-year depreciation schedule table.",
    ],
    inputsAndOutputs: [
      "Inputs: Acquisition cost, residual salvage value, useful years, and depreciation method.",
      "Output: Annual depreciation table clamping final book value cleanly at salvage value.",
    ],
    limitations: [
      "Models textbook full-year Straight-Line and 200% DDB methods rather than tax-specific IRS MACRS half-year conventions or Section 179 expensing—not accounting or tax advice.",
      "Assumes positive depreciable base (Cost >= Salvage Value).",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "npv-irr-calculator": {
    slug: "npv-irr-calculator",
    summary:
      "Evaluate Net Present Value (NPV), Profitability Index, Payback Period, and Internal Rate of Return (IRR %) for any sequence of initial outlay and annual cash flows.",
    whenToUse:
      "Compare capital expenditure investments, R&D projects, or equipment purchases against your company's cost of capital (WACC).",
    steps: [
      "Enter Discount Rate / WACC (%).",
      "Enter annual Cash Flows starting at Year 0 (usually negative initial investment, e.g., -50000, 18000, 22000, 25000).",
      "Inspect NPV, numeric IRR %, and cumulative discounted cash-flow table.",
    ],
    inputsAndOutputs: [
      "Inputs: Annual discount rate % and comma-separated periodic cash flows.",
      "Outputs: NPV ($), IRR (%), Profitability Index, and discounted annual table.",
    ],
    limitations: [
      "IRR uses numerical root-finding and may have zero or multiple solutions when cash-flow signs flip more than once (unconventional projects).",
      "Assumes equal annual periods with Year 0 at t=0; informational corporate-finance model only.",
      "Results are planning estimates from the cash flows you enter and are not investment advice.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "mortgage-extra-payment-calculator": {
    slug: "mortgage-extra-payment-calculator",
    summary:
      "Quantify months shaved off a fixed-rate mortgage and lifetime interest saved when paying extra principal every month.",
    whenToUse:
      "See immediately whether putting an extra $200–$500/month toward mortgage principal beats keeping cash in low-yield accounts.",
    steps: [
      "Enter current Mortgage Balance ($), Annual Interest Rate (%), remaining Loan Term (Years), and Extra Monthly Principal ($).",
      "Compare standard vs accelerated payoff dates, total interest paid, and interest dollars saved.",
    ],
    inputsAndOutputs: [
      "Inputs: Balance, APR %, term years, and monthly extra principal.",
      "Outputs: Base monthly P&I payment, months saved, interest saved, and amortization summary.",
    ],
    limitations: [
      "Calculates principal-and-interest (P&I) only; excludes escrow property taxes, homeowner insurance, HOA dues, PMI, or lender prepayment penalties.",
      "Educational estimator—confirm extra-principal application rules with your mortgage servicer.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "credit-card-payoff-calculator": {
    slug: "credit-card-payoff-calculator",
    summary:
      "Compute exact months until zero balance and cumulative APR interest charges for a credit card at a chosen fixed monthly payment.",
    whenToUse:
      "Test how doubling a minimum payment drastically shortens payoff time and cuts credit card interest expense.",
    steps: [
      "Enter Card Balance ($), APR (%), and planned Monthly Payment ($).",
      "Inspect payoff timeline in months/years and total interest cost.",
    ],
    inputsAndOutputs: [
      "Inputs: Current balance, APR %, and fixed monthly payment.",
      "Outputs: Payoff months, total paid, total interest, and first-year balance snapshots.",
    ],
    limitations: [
      "Assumes no new purchases, constant APR (no penalty rate hikes), and zero monthly statement fees; if payment does not exceed first-month interest, payoff never converges.",
      "Informational planning tool, not financial counseling.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "auto-lease-vs-buy-calculator": {
    slug: "auto-lease-vs-buy-calculator",
    summary:
      "Compare 3-year out-of-pocket lease costs (monthly payments + due at signing) against auto-loan financing net of estimated 3-year vehicle resale equity.",
    whenToUse:
      "Clarifies true net financial cost before walking into a car dealership when debating between leasing and financing.",
    steps: [
      "Enter Vehicle Price ($), Lease Monthly Payment ($), Lease Due at Signing ($), Purchase Loan APR (%), and expected 3-Year Resale Value (% of MSRP).",
      "Review net 3-year lease spend vs net financed cost after resale equity.",
    ],
    inputsAndOutputs: [
      "Inputs: MSRP price, lease terms, purchase APR, and 3-year residual value %.",
      "Outputs: Net 3-year cost comparison, equity position, and side-by-side summary.",
    ],
    limitations: [
      "Simplifies assumptions by omitting regional sales tax structures, dealer doc/disposition fees, mileage overage penalties, and out-of-warranty maintenance differences.",
      "Resale percentage is user-estimated rather than vehicle-specific VIN valuation.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "savings-goal-planner": {
    slug: "savings-goal-planner",
    summary:
      "Solve the exact monthly deposit required to reach a specific savings target by a chosen month count factoring starting savings and compound APY.",
    whenToUse:
      "Great for planning wedding budgets, house down-payment targets, tuition funds, or emergency reserves.",
    steps: [
      "Enter Target Goal ($), Current Saved ($), Months Until Goal, and High-Yield APY (%).",
      "Inspect required monthly contribution, total contributions vs interest earned.",
    ],
    inputsAndOutputs: [
      "Inputs: Target balance, existing savings, horizon months, and annual APY %.",
      "Outputs: Required monthly savings amount, total cash deposited, and compound interest earned.",
    ],
    limitations: [
      "Assumes constant APY across the goal window and ignores taxes on interest income.",
      "Informational calculator only—APY rates on savings accounts can float over time.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "retirement-401k-match-calculator": {
    slug: "retirement-401k-match-calculator",
    summary:
      "Project 401(k) retirement balance growth combining annual salary, employee deferral %, employer match %, starting balance, investment years, and expected annual return.",
    whenToUse:
      "Visualize how capturing full employer match contributions accelerates long-term retirement compounding.",
    steps: [
      "Enter Annual Salary ($), Your Contribution (%), Employer Match (% of salary), Current Balance ($), Years Until Retirement, and Expected Annual Return (%).",
      "Review projected ending balance alongside employee vs employer vs investment-growth breakdown.",
    ],
    inputsAndOutputs: [
      "Inputs: Salary, employee/employer contribution %, current balance, horizon years, and return %.",
      "Outputs: Projected balance, free employer-match total, and multi-year balance checkpoints.",
    ],
    limitations: [
      "Uses fixed annual salary and constant return assumptions without enforcing annual IRS statutory contribution caps (e.g., 402(g) limits), vesting schedules, or market sequence-of-returns volatility.",
      "Educational projection only, not fiduciary retirement or tax advice.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "inflation-purchasing-power": {
    slug: "inflation-purchasing-power",
    summary:
      "Calculate both how much future purchasing power today's cash retains and how many nominal dollars will be needed in N years at a steady annual inflation rate.",
    whenToUse:
      "Useful for reality-checking long-term fixed pension payouts, cash savings erosion, or multi-year SaaS price escalators.",
    steps: [
      "Enter Amount Today ($), expected Annual Inflation (%), and Years.",
      "Inspect future equivalent nominal cost alongside real purchasing power of today's fixed sum.",
    ],
    inputsAndOutputs: [
      "Inputs: Today's amount ($), annual inflation %, and year count.",
      "Outputs: Future cost equivalent, eroded real purchasing power, and cumulative inflation %.",
    ],
    limitations: [
      "Applies constant annual CPI compounding rather than variable historical inflation baskets.",
      "Informational macro model only.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "rule-of-72-calculator": {
    slug: "rule-of-72-calculator",
    summary:
      "Compare the mental-math Rule of 72 doubling-time shortcut (72 / rate) against exact logarithmic doubling time (`ln(2) / ln(1 + r)`) for any growth or inflation rate.",
    whenToUse:
      "Handy for quick investment heuristics, classroom compound-interest demonstrations, or checking Rule-of-72 error margins at higher rates.",
    steps: [
      "Enter Annual Growth Rate (%).",
      "Compare Rule of 72 estimate vs exact annual compounding years to 2x (and 4x / 10x horizons).",
    ],
    inputsAndOutputs: [
      "Input: Positive Annual Growth Rate (%).",
      "Outputs: Rule of 72 years, exact compounding years, approximation delta, and 10x horizon.",
    ],
    limitations: [
      "Rule of 72 stays within ~1% accuracy around 6%–10% rates but diverges significantly at very high (>20%) or tiny (<1%) rates.",
      "Assumes annual discrete compounding.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "tip-bill-splitter": {
    slug: "tip-bill-splitter",
    summary:
      "Calculate tip dollars, combined check total, and exact per-person split across any group size cleanly.",
    whenToUse:
      "Fast check-splitting math at group dinners without pulling up ad-filled calculator apps.",
    steps: [
      "Enter Bill Subtotal ($), Tip (%), and Split Between People.",
      "Read Tip Amount, Grand Total, and Per-Person Share (plus rounded-up total option).",
    ],
    inputsAndOutputs: [
      "Inputs: Check subtotal, tip %, and number of diners.",
      "Outputs: Tip amount, total bill, and exact per-person owed amount.",
    ],
    limitations: [
      "Splits evenly by headcount rather than itemizing individual orders; apply Tip % to pre-tax subtotal if local custom excludes tax from tip.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "group-expense-debt-settler": {
    slug: "group-expense-debt-settler",
    summary:
      "Solve the minimum number of bank/Venmo transfers required to settle shared group trip or household expenses evenly.",
    whenToUse:
      "Ideal after group vacations, roommate utility bills, or team offsites when different members paid uneven receipts.",
    steps: [
      "Enter each participant and what they paid as Name: amount lines (include $0 participants too).",
      "Run the settlement solver to see equal share per person, net balances, and minimal peer-to-peer payment instructions.",
    ],
    inputsAndOutputs: [
      "Input: Newline list of Name: amount pairs.",
      "Outputs: Total trip spend, equal per-person split, and minimal debtor->creditor transfer list.",
    ],
    limitations: [
      "Assumes equal split among every listed name; unequal item assignments should be pre-netted before entry.",
      "Floating-point cent rounding leaves at most a 1-cent remainder on indivisible totals.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "fx-bank-spread-calculator": {
    slug: "fx-bank-spread-calculator",
    summary:
      "Expose hidden foreign exchange markups by comparing the mid-market spot FX rate against a bank/card quote plus fixed wire fees.",
    whenToUse:
      "Check before wiring international vendor invoices or accepting dynamic currency conversion (DCC) at foreign ATMs.",
    steps: [
      "Enter Source Amount, true Mid-Market FX Rate, Bank / Wire Offered Rate, and any Fixed Wire Fee.",
      "Inspect effective percentage spread markup, hidden conversion cost, and net converted payout vs mid-market benchmark.",
    ],
    inputsAndOutputs: [
      "Inputs: Source amount, mid-market rate, offered rate, and flat fee.",
      "Outputs: Spread %, total all-in fee cost, and converted recipient amount comparison.",
    ],
    limitations: [
      "Does not fetch live spot FX feeds (browser-offline design)—paste current mid-market rate from your financial feed.",
      "Informational comparison tool only.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "tiered-sales-commission": {
    slug: "tiered-sales-commission",
    summary:
      "Calculate progressive sales rep commission payouts across Tier 1, Tier 2, and Above-Quota Accelerator thresholds plus effective blended commission rate.",
    whenToUse:
      "Verify quarterly AE/SDR variable compensation statements or design progressive quota accelerator plans.",
    steps: [
      "Enter Closed Revenue ($) and configure Tier 1/Tier 2 caps and commission percentages plus Above Tier 2 Accelerator (%).",
      "Inspect payout broken down bracket-by-bracket and blended effective %.",
    ],
    inputsAndOutputs: [
      "Inputs: Closed revenue, bracket caps, and three tier percentage rates.",
      "Outputs: Total commission payout, effective rate %, and bracket breakdown table.",
    ],
    limitations: [
      "Models marginal progressive brackets (each tier rate applies only to dollars inside that bracket) rather than retroactive cliff accelerators.",
      "Excludes draw recoveries, clawbacks, or payroll tax withholdings.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "overtime-pay-calculator": {
    slug: "overtime-pay-calculator",
    summary:
      "Calculate regular gross wages, 1.5x overtime pay, and 2.0x double-time pay accurately from hourly rate and logged hour buckets.",
    whenToUse:
      "Helpful for hourly contractors checking timesheet checks or managers estimating weekend shift labor costs.",
    steps: [
      "Enter Base Hourly Rate ($), Regular Hours, 1.5x Overtime Hours, and 2.0x Double-Time Hours.",
      "Inspect gross pay breakdown by multiplier tier and blended hourly average.",
    ],
    inputsAndOutputs: [
      "Inputs: Hourly rate and hours worked across regular, 1.5x, and 2.0x tiers.",
      "Outputs: Gross wage total, component pay breakdown, and effective hourly rate.",
    ],
    limitations: [
      "Calculates gross pre-tax wages only—jurisdictional daily vs weekly overtime triggers (e.g., California >8 hr/day vs FLSA >40 hr/week) and payroll tax deductions are not modeled; not payroll/legal advice.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "employee-vs-contractor-cost": {
    slug: "employee-vs-contractor-cost",
    summary:
      "Compare true fully burdened annual/hourly W-2 employee cost (salary + employer payroll taxes + benefits/401k) against an independent contractor hourly rate.",
    whenToUse:
      "Clarifies apples-to-apples budget impact for founders and hiring managers deciding between full-time payroll and specialized 1099 contractors.",
    steps: [
      "Enter W-2 Base Salary ($), Employer Payroll Taxes (%), Annual Benefits & 401k ($), and Contractor Rate ($/hr).",
      "Compare total loaded annual W-2 cost (assuming ~2,000 productive hours) against annualized contractor spend.",
    ],
    inputsAndOutputs: [
      "Inputs: Base salary, employer tax %, annual benefits $, and contractor hourly rate.",
      "Outputs: Loaded W-2 annual/hourly cost, contractor annual cost, and break-even equivalent hourly rate.",
    ],
    limitations: [
      "Worker classification (W-2 employee vs 1099 independent contractor) is strictly governed by labor law control tests, not cost preference—consult legal/HR counsel before classifying roles.",
      "Assumes full-time ~2,080 annual baseline hours without recruiting or equipment amortization unless included in benefits/overhead.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "pto-accrual-calculator": {
    slug: "pto-accrual-calculator",
    summary:
      "Project accrued Paid Time Off hours and 8-hour day equivalents across upcoming biweekly pay periods after subtracting planned vacation hours.",
    whenToUse:
      "Check before booking future travel whether your PTO balance will cover planned time off without dipping negative.",
    steps: [
      "Enter Current PTO Balance (hrs), Hours Earned Per Biweekly Period, Pay Periods Until Trip, and Planned Hours to Use.",
      "Inspect projected balance before trip and net remaining PTO hours afterward.",
    ],
    inputsAndOutputs: [
      "Inputs: Starting PTO balance, accrual rate, upcoming periods, and planned usage.",
      "Outputs: Pre-trip balance, post-trip remaining balance (hours & 8-hr days), and surplus/deficit check.",
    ],
    limitations: [
      "Does not model company carryover maximums, annual accrual caps, or probationary waiting periods.",
      "Assumes 8-hour standard workday equivalents.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "meeting-cost-calculator": {
    slug: "meeting-cost-calculator",
    summary:
      "Estimate the direct payroll cost of a single team meeting and its annualized recurring cost from attendee count, blended hourly cost, duration, and yearly frequency.",
    whenToUse:
      "Eye-opening sanity check before scheduling recurring all-hands status syncs that could be handled asynchronously.",
    steps: [
      "Enter Number of Attendees, Blended Hourly Cost ($/hr), Duration (minutes), and Recurrences / Year.",
      "Inspect cost per meeting, person-hours consumed, and annualized spend.",
    ],
    inputsAndOutputs: [
      "Inputs: Headcount, loaded hourly rate, meeting length in minutes, and annual cadence.",
      "Outputs: Single-meeting cost, total person-hours, and annual recurring budget cost.",
    ],
    limitations: [
      "Quantifies direct time cost only—does not deduct value created by key alignment decisions or include preparation time.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "purchase-order-pdf-generator": {
    slug: "purchase-order-pdf-generator",
    summary:
      "Create and download a crisp, formatted PDF Purchase Order (PO) containing PO number, buyer company, vendor details, itemized lines, and subtotal calculation locally.",
    whenToUse:
      "Handy for small businesses and operations teams issuing formal vendor POs without setting up full ERP billing software.",
    steps: [
      "Enter PO Number, Buyer Company, Vendor / Supplier, Line Items (Desc, Qty, Rate one per line), and Delivery Terms.",
      "Review calculated total and download the A4 PDF Purchase Order.",
    ],
    inputsAndOutputs: [
      "Inputs: PO metadata and comma-delimited line items.",
      "Outputs: Order total metrics and downloadable .pdf Purchase Order rendered via pdf-lib.",
    ],
    limitations: [
      "Supports ASCII/WinAnsi text inside pdf-lib Helvetica fonts and flat line subtotals (include tax/shipping as explicit lines if needed).",
      "Assign and track sequential PO numbers internally.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "payment-receipt-pdf-generator": {
    slug: "payment-receipt-pdf-generator",
    summary:
      "Issue and download a clean PDF Payment Receipt confirming paid services, deposits, rent, payment method notes, and itemized totals.",
    whenToUse:
      "Useful for tutors, landlords, freelancers, and studios providing instant written payment confirmation after cash, Zelle, or check settlements.",
    steps: [
      "Fill in Receipt #, Issued By, Received From, Paid Items (Desc, Qty, Amount), and Payment Method Note.",
      "Generate and download the PDF receipt.",
    ],
    inputsAndOutputs: [
      "Inputs: Payer/payee identifiers, line items, and payment method note.",
      "Outputs: Total received metrics and downloadable .pdf receipt.",
    ],
    limitations: [
      "Generates an unauthenticated PDF record without cryptographic digital signatures or payment-processor verification.",
      "WinAnsi Helvetica character set applies.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "credit-note-pdf-generator": {
    slug: "credit-note-pdf-generator",
    summary:
      "Generate a downloadable PDF Credit Note / Refund Memo detailing seller, customer, credited line items, credit reason, and net credit value.",
    whenToUse:
      "Essential in B2B bookkeeping when reversing partial invoice overcharges, returned merchandise, or SLA service credits cleanly without deleting original invoices.",
    steps: [
      "Enter Credit Note #, Seller, Customer, Credited Items (Desc, Qty, Amount), and Credit Reason.",
      "Download the formatted PDF Credit Note.",
    ],
    inputsAndOutputs: [
      "Inputs: Parties, credited line items, and audit reason note.",
      "Outputs: Total credit balance readout and downloadable .pdf Credit Note.",
    ],
    limitations: [
      "Tracks line totals in plain numbers without automatic VAT/GST tax-credit reversals unless itemized separately—confirm local tax-credit memo requirements with your bookkeeper.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "packing-slip-pdf-generator": {
    slug: "packing-slip-pdf-generator",
    summary:
      "Create printable PDF warehouse packing slips listing shipment ID, ship-from/ship-to addresses, item SKUs, and quantities while intentionally hiding prices.",
    whenToUse:
      "Great for fulfilling direct orders, gift shipments, or B2B box drops where warehouse packers need SKU counts without seeing wholesale pricing.",
    steps: [
      "Enter Order / Shipment #, Ship From, Ship To, Items (SKU & Description, Qty), and Carrier Note.",
      "Generate and print the PDF packing slip.",
    ],
    inputsAndOutputs: [
      "Inputs: Addresses, shipment number, SKU/quantity lines, and carrier instructions.",
      "Outputs: Total unit count and printable .pdf packing slip.",
    ],
    limitations: [
      "Generates packing manifests only—does not purchase carrier postage labels or generate scannable shipping barcodes.",
      "ASCII/WinAnsi Helvetica characters supported.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "weekly-timesheet-calculator": {
    slug: "weekly-timesheet-calculator",
    summary:
      "Sum Monday–Sunday daily hours, separate regular vs >40h weekly overtime hours, compute gross weekly billables, and download a formatted timesheet CSV.",
    whenToUse:
      "Quick weekly wrap-up for hourly consultants and contractors billing clients every Friday.",
    steps: [
      "Enter 7 comma-separated Daily Hours (Mon through Sun) and Hourly Rate ($).",
      "Inspect regular vs overtime breakdown and download the weekly CSV timesheet.",
    ],
    inputsAndOutputs: [
      "Inputs: Daily hour values and hourly billing rate.",
      "Outputs: Total hours, weekly overtime split (>40 hrs), gross billable total, and CSV download.",
    ],
    limitations: [
      "Applies standard 40-hour weekly overtime threshold without daily overtime caps or meal-break compliance rules.",
      "Verify overtime billing approval (1.0x vs 1.5x) per client SOW.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "expense-report-builder": {
    slug: "expense-report-builder",
    summary:
      "Parse itemized expense lines (Category, Merchant, Amount), aggregate spending totals per category, and export an accounting-ready CSV file.",
    whenToUse:
      "Saves spreadsheet cleanup after business trips when turning quick receipt notes into categorized reimbursement tables.",
    steps: [
      "Enter lines formatted as Category, Merchant, Amount.",
      "Inspect category subtotals, grand total, and download the CSV expense export.",
    ],
    inputsAndOutputs: [
      "Input: Comma-separated Category, Merchant, Amount expense lines.",
      "Outputs: Grand total, per-category summary table, and downloadable CSV.",
    ],
    limitations: [
      "Does not attach receipt images, convert mixed currencies, or validate tax deductibility rules.",
      "Assumes single-currency amounts.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "mileage-reimbursement-calculator": {
    slug: "mileage-reimbursement-calculator",
    summary:
      "Calculate total business trip reimbursement by multiplying logged trip distance by per-mile or per-km rates and adding parking and tolls.",
    whenToUse:
      "Fast way to compute expense reimbursement claims for client site visits or deliveries.",
    steps: [
      "Enter Trip Distance (miles or km), Reimbursement Rate ($/unit), and Parking & Tolls ($).",
      "Inspect mileage payout, pass-through parking/tolls, and grand total claim.",
    ],
    inputsAndOutputs: [
      "Inputs: Distance traveled, per-unit allowance rate, and direct parking/toll receipts.",
      "Outputs: Mileage sub-total and combined reimbursement total.",
    ],
    limitations: [
      "Requires entering the current statutory rate yourself (e.g., IRS standard business mileage rate varies annually)—not tax advice; retain odometer logs separately.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "rent-vs-buy-home-calculator": {
    slug: "rent-vs-buy-home-calculator",
    summary:
      "Model cumulative net wealth impact of renting (and investing down-payment + monthly savings) versus buying a home factoring mortgage amortization, tax/maintenance drag, and appreciation.",
    whenToUse:
      "Compare multi-year stay horizons objectively before committing closing costs on a home purchase vs renting.",
    steps: [
      "Enter Home Price ($), Down Payment (%), Mortgage Rate (%), Comparable Monthly Rent ($), and expected Stay Horizon (Years).",
      "Inspect net cumulative homeowner cost vs renter net position across your planned horizon.",
    ],
    inputsAndOutputs: [
      "Inputs: Home price, down payment %, mortgage rate, comparable rent, and stay years.",
      "Outputs: Break-even comparison metrics and multi-year cumulative summary table.",
    ],
    limitations: [
      "Uses stylized benchmark assumptions for property tax, maintenance, closing/selling transaction friction, and alternative investment return—real local taxes, HOA fees, and mortgage interest deduction eligibility vary hugely; not financial or real-estate advice.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
};
