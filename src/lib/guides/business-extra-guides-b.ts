import type { ToolGuideMap } from "./types";

const BIZ_PRIVACY =
  "Business metrics, validation inputs, and cash-flow tables run strictly inside your browser without storing or uploading financial records to IJM servers. Hosted deployments load cookie-free analytics and Google Fonts.";

export const BUSINESS_EXTRA_GUIDES_B: ToolGuideMap = {
  "rental-cap-rate-cashflow": {
    slug: "rental-cap-rate-cashflow",
    summary:
      "Evaluate rental real estate Net Operating Income (NOI), Cap Rate %, Debt Service Coverage Ratio (DSCR), and annual Cash-on-Cash return %.",
    whenToUse:
      "Screen prospective duplexes, single-family rentals, or small commercial leases before ordering formal underwriting.",
    steps: [
      "Enter Purchase Price ($), Gross Monthly Rent ($), Annual Operating Costs (Taxes, Insurance, Maintenance $), Total Cash Invested ($), and Annual Mortgage P&I ($).",
      "Inspect NOI, unlevered Cap Rate, DSCR coverage ratio, and levered Cash-on-Cash return.",
    ],
    inputsAndOutputs: [
      "Inputs: Price, gross rent, OpEx, upfront cash invested, and annual debt service.",
      "Outputs: NOI, Cap Rate %, DSCR multiple, annual pre-tax cash flow, and Cash-on-Cash %.",
    ],
    limitations: [
      "Pre-tax operating snapshot that assumes 100% occupancy unless vacancy and capex reserves are added to Annual Taxes/Ins/Maint; not real-estate investment or tax advice.",
      "Does not model depreciation tax shields or appreciation exit proceeds.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "debt-to-income-dti-calculator": {
    slug: "debt-to-income-dti-calculator",
    summary:
      "Calculate Front-End housing Debt-to-Income (DTI %) and Back-End total DTI % against standard 28% / 36% and 43% mortgage underwriting benchmarks.",
    whenToUse:
      "Quick pre-application reality check before speaking with mortgage loan officers about home affordability.",
    steps: [
      "Enter Gross Monthly Household Income ($), Monthly Rent or Proposed PITI Mortgage ($), and total Monthly Auto, Student & Card Minimum Payments ($).",
      "Compare Front-End and Back-End DTI ratios against lending guidelines.",
    ],
    inputsAndOutputs: [
      "Inputs: Gross monthly income, housing payment, and recurring minimum debt obligations.",
      "Outputs: Front-end DTI %, Back-end DTI %, and benchmark status (28/36/43%).",
    ],
    limitations: [
      "Uses gross pre-tax income and your entered recurring minimums—lenders verify actual credit-report tradelines, tax-transcript adjustments, and compensating factors; not lending approval or credit advice.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "emergency-fund-calculator": {
    slug: "emergency-fund-calculator",
    summary:
      "Calculate a 3- to 12-month emergency savings cushion from essential monthly living expenses and see your exact remaining funding gap.",
    whenToUse:
      "Useful when reassessing household liquidity targets after major rent changes, new dependents, or shifts into self-employment.",
    steps: [
      "Enter Essential Monthly Expenses ($) (housing, food, utilities, insurance, minimum debt), Target Months Cushion, and Current Liquid Savings ($).",
      "Inspect target reserve balance, current funded %, and remaining shortfall.",
    ],
    inputsAndOutputs: [
      "Inputs: Monthly survival expenses, target months, and current liquid cash.",
      "Outputs: Target reserve ($), funded percentage, and surplus/gap dollars.",
    ],
    limitations: [
      "Counts only user-declared liquid cash and ignores variable severance or credit availability—personal budgeting helper only, not financial planning advice.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "net-worth-snapshot": {
    slug: "net-worth-snapshot",
    summary:
      "Tally asset lines (cash, brokerage, retirement, real estate) minus liabilities (mortgage, auto, student, credit cards) into a structured personal balance sheet.",
    whenToUse:
      "Quarterly check-in to track debt paydown progress and total net wealth cleanly without linking bank logins anywhere.",
    steps: [
      "Enter Assets as Name: value lines and Liabilities as Name: value lines.",
      "Inspect Total Assets, Total Liabilities, Net Worth, Debt-to-Asset ratio, and balance-sheet table.",
    ],
    inputsAndOutputs: [
      "Inputs: Two multi-line Name: value lists for assets and debts.",
      "Outputs: Assets/Liabilities totals, Net Worth ($), and itemized breakdown.",
    ],
    limitations: [
      "Reflects point-in-time user-entered valuations rather than deducting potential real-estate selling commissions or unrealized tax liabilities on retirement accounts.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "subscription-cost-auditor": {
    slug: "subscription-cost-auditor",
    summary:
      "Normalize mixed monthly (`mo`) and annual (`yr`) SaaS or consumer subscriptions into annualized burn, daily cost, and 5-year opportunity cost.",
    whenToUse:
      "Spot 'subscription creep' quickly by converting dozens of small $9–$29 monthly tools into stark annual spend numbers.",
    steps: [
      "List each service as Name, Amount, mo|yr one per line.",
      "Inspect Total Monthly Equivalent, Annualized Burn, Daily Cost, and ranked expense table.",
    ],
    inputsAndOutputs: [
      "Input: Newline list of Name, amount, billing-cadence entries.",
      "Outputs: Monthly/annual/daily totals, 5-year projection, and sorted share table.",
    ],
    limitations: [
      "Annualization multiplies monthly fees by 12 directly without adjusting for mid-year price hikes or foreign transaction fees.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "ab-test-significance-calculator": {
    slug: "ab-test-significance-calculator",
    summary:
      "Run a two-tailed two-proportion Z-test comparing Control (A) vs Variant (B) conversion rates to output relative lift, Z-score, p-value, and 95% confidence significance.",
    whenToUse:
      "Check whether a landing-page headline or checkout test has cleared statistical significance before declaring a winner.",
    steps: [
      "Enter Visitors and Conversions for both Control (A) and Variant (B).",
      "Review conversion rates, relative lift %, Z-statistic, two-tailed p-value, and 95% confidence verdict.",
    ],
    inputsAndOutputs: [
      "Inputs: Integer visitor and conversion counts for Control A and Variant B.",
      "Outputs: CR %, Lift %, Z-score, p-value, and alpha=0.05 significance status.",
    ],
    limitations: [
      "Fixed-horizon frequentist Z-test—peeking repeatedly every hour inflates false positives unless sample size targets were locked upfront; requires adequate sample counts (e.g., np >= 5).",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "survey-sample-size-calculator": {
    slug: "survey-sample-size-calculator",
    summary:
      "Compute statistically required survey responses using Cochran's finite-population-corrected sample formula for 90%, 95%, or 99% confidence and chosen margin of error.",
    whenToUse:
      "Plan customer research quotas, NPS sampling rounds, or employee pulse surveys accurately before sending invites.",
    steps: [
      "Enter Total Population Size, select Confidence Level (90%, 95%, or 99%), and set Margin of Error (%).",
      "Inspect exact required completed responses (plus response-rate planning guidance).",
    ],
    inputsAndOutputs: [
      "Inputs: Population N, confidence level selector, and margin of error %.",
      "Outputs: Required completed sample count and finite-population adjustment comparison.",
    ],
    limitations: [
      "Assumes conservative worst-case p = 0.5 population variance and simple random sampling without non-response bias.",
      "Calculate invite list sizes upward based on expected completion rate.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "marketing-funnel-roas-planner": {
    slug: "marketing-funnel-roas-planner",
    summary:
      "Model paid acquisition from Ad Budget ($) through CPC clicks, landing-page conversion rate, total orders, revenue, CPA, and resulting ROAS.",
    whenToUse:
      "Stress-test media plans before launching paid search or social campaigns when negotiating CPA targets with clients.",
    steps: [
      "Enter Ad Budget ($), Avg Cost Per Click ($), Site Conversion Rate (%), and Average Order Value ($).",
      "Review projected Clicks, Orders, Gross Revenue, CPA, and Return on Ad Spend (ROAS).",
    ],
    inputsAndOutputs: [
      "Inputs: Budget, CPC, CVR %, and AOV $.",
      "Outputs: Funnel stage volume metrics, CPA, Gross Revenue, and ROAS multiple.",
    ],
    limitations: [
      "Deterministic funnel model assumes fixed CPC and conversion rate across spend scale (ignores diminishing marginal ad auction returns and product COGS).",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "cpm-cpc-cpa-converter": {
    slug: "cpm-cpc-cpa-converter",
    summary:
      "Derive Cost Per Thousand Impressions (CPM), Cost Per Click (CPC), Click-Through Rate (CTR %), Conversion Rate (CVR %), and Cost Per Acquisition (CPA) from raw campaign totals.",
    whenToUse:
      "Standardize mixed ad-platform exports (Meta, LinkedIn, Google, newsletters) onto unified efficiency metrics.",
    steps: [
      "Enter Total Spend ($), Impressions, Clicks, and Conversions.",
      "Inspect computed CPM, CPC, CTR %, CVR %, and CPA simultaneously.",
    ],
    inputsAndOutputs: [
      "Inputs: Spend $, impressions, clicks, and conversions.",
      "Outputs: Unified media efficiency metrics table.",
    ],
    limitations: [
      "Avoids divide-by-zero cleanly when Impressions, Clicks, or Conversions equal 0 by displaying N/A rather than failing.",
      "Uses last-reported raw attribution counts as entered.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "email-subject-preview-checker": {
    slug: "email-subject-preview-checker",
    summary:
      "Audit newsletter subject line character length against mobile inbox (~38 chars) and desktop (~65 chars) cutoffs, preheader pairing, and common promotional trigger words.",
    whenToUse:
      "Prevent crucial offer hooks or brand names from being clipped with ellipses on smartphone lock screens before hitting send.",
    steps: [
      "Paste your Email Subject Line and Preview Text / Preheader.",
      "Check simulated mobile truncation cutoff, total length, and flagged spam-heuristic keywords.",
    ],
    inputsAndOutputs: [
      "Inputs: Subject line string and optional preview text.",
      "Outputs: Character metrics, simulated mobile ~38-char preview, and heuristic warning list.",
    ],
    limitations: [
      "Email client widths vary across iOS Mail, Gmail App, and Outlook desktop depending on screen size and bold unread font weights; ~38 chars is a conservative mobile guideline.",
      "Spam heuristics check common hype terms, not domain SPF/DKIM/DMARC reputation.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "nps-csat-calculator": {
    slug: "nps-csat-calculator",
    summary:
      "Compute Net Promoter Score (NPS from -100 to +100) alongside Promoter %, Passive %, and Detractor % shares from 0–10 survey counts.",
    whenToUse:
      "Quick reporting after quarterly customer feedback waves when spreadsheet pivots are overkill.",
    steps: [
      "Enter respondent counts for Promoters (9–10), Passives (7–8), and Detractors (0–6).",
      "Inspect computed NPS score, total respondents, and percentage breakdown.",
    ],
    inputsAndOutputs: [
      "Inputs: Three integer survey bucket counts.",
      "Outputs: Net Promoter Score (-100..+100), total responses, and segment shares.",
    ],
    limitations: [
      "NPS excludes statistical confidence intervals unless run on large samples; small counts (<30 responses) fluctuate sharply.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "sla-uptime-error-budget": {
    slug: "sla-uptime-error-budget",
    summary:
      "Convert availability SLA percentages (like 99.9%, 99.95%, or 99.99%) into exact allowable downtime budgets per day, week, month, quarter, and year.",
    whenToUse:
      "Essential when negotiating enterprise SaaS uptime SLAs or translating SRE error budgets into release-freeze alerts.",
    steps: [
      "Enter Target Uptime SLA (%) (between 0 and 100, e.g., 99.95).",
      "Review allowed downtime in minutes and seconds across daily, 30-day month, quarterly, and 365-day annual windows.",
    ],
    inputsAndOutputs: [
      "Input: Percentage uptime target (e.g., 99.9).",
      "Output: Table showing allowable downtime per day, week, 30-day month, quarter, and year.",
    ],
    limitations: [
      "Uses fixed 30-day (43,200 min) monthly and 365-day annual standard windows rather than calendar-specific 28/31-day billing cycles.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "business-days-calculator": {
    slug: "business-days-calculator",
    summary:
      "Count Monday–Friday working days between two calendar dates while excluding weekend days and optional custom holiday dates.",
    whenToUse:
      "Verify contractor billing days, payroll working days, or SLA turnaround deadlines accurately.",
    steps: [
      "Enter Start Date and End Date (YYYY-MM-DD).",
      "Optionally list Excluded Holidays (YYYY-MM-DD, comma-separated).",
      "Inspect business days count, weekend days skipped, and holiday exclusions.",
    ],
    inputsAndOutputs: [
      "Inputs: Start date, end date, and optional comma-separated holiday ISO dates.",
      "Outputs: Total calendar days, working business days, weekend count, and holidays excluded.",
    ],
    limitations: [
      "Assumes standard Monday–Friday workweek and requires explicit public holiday dates since regional holidays differ by country/state.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "exact-date-difference": {
    slug: "exact-date-difference",
    summary:
      "Calculate exact elapsed calendar years, months, and days—plus total days, weeks, and hours—between any two dates.",
    whenToUse:
      "Great for computing employee tenure, lease durations, warranty periods, or project timelines cleanly.",
    steps: [
      "Enter Start Date and End Date.",
      "Inspect both Y/M/D calendar breakdown and total days/weeks/hours metrics.",
    ],
    inputsAndOutputs: [
      "Inputs: Two calendar dates (YYYY-MM-DD).",
      "Outputs: Exact years-months-days span alongside total days, total weeks, and total hours.",
    ],
    limitations: [
      "Calendar spans treat dates purely in UTC date steps without daylight-saving 23/25-hour day variations.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "add-subtract-date-calculator": {
    slug: "add-subtract-date-calculator",
    summary:
      "Add or subtract signed days and months from any base date to determine Net-30/Net-60 invoice due dates, trial end dates, or contract renewals.",
    whenToUse:
      "Eliminates manual calendar counting across uneven 28/30/31-day months and leap years.",
    steps: [
      "Pick a Base Date (YYYY-MM-DD).",
      "Enter positive or negative Days (+/-) and Months (+/-).",
      "Read the target resulting date, weekday name, and ISO week.",
    ],
    inputsAndOutputs: [
      "Inputs: Base ISO date plus signed day and month offsets.",
      "Outputs: Target calendar date, day of week, and total elapsed days.",
    ],
    limitations: [
      "Applies months first, then days; adding 1 month to Jan 31 clamps or wraps per standard JS UTC calendar month overflow.",
      "Does not shift weekend due dates automatically to Monday.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "fiscal-quarter-iso-week": {
    slug: "fiscal-quarter-iso-week",
    summary:
      "Look up the ISO-8601 week number (W01–W53), day of year (1–366), calendar quarter, and custom fiscal quarter (Jan, Apr, Jul, or Oct FY start) for any date.",
    whenToUse:
      "Handy for corporate FP&A reporting, weekly sprint tags, and UK/India/US-Federal fiscal quarter mapping.",
    steps: [
      "Enter any Date (YYYY-MM-DD).",
      "Choose your organization's Fiscal Year Start Month (1=Jan, 4=Apr, 7=Jul, 10=Oct).",
      "Inspect ISO week code, calendar quarter, and fiscal quarter/year readout.",
    ],
    inputsAndOutputs: [
      "Inputs: Calendar date and fiscal year starting month.",
      "Outputs: ISO-8601 week label, day of year, calendar Q1–Q4, and fiscal Q1–Q4.",
    ],
    limitations: [
      "Assumes month-aligned 1st-of-month fiscal starts (standard quarters) rather than 4-4-5 retail fiscal calendars.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "contract-renewal-notice-deadline": {
    slug: "contract-renewal-notice-deadline",
    summary:
      "Subtract a required 30-, 60-, or 90-day cancellation notice window from a contract auto-renewal date to identify the last safe opt-out date and recommended reminder.",
    whenToUse: "Prevents costly unintended annual SaaS or commercial lease auto-renewals.",
    steps: [
      "Enter the Contract Renewal Date and Required Notice Window (days).",
      "Inspect the exact statutory notice deadline, day of week, and suggested 14-day early reminder date.",
    ],
    inputsAndOutputs: [
      "Inputs: Auto-renewal ISO date and notice period in days.",
      "Outputs: Last cancellation notice date and recommended buffer reminder date.",
    ],
    limitations: [
      "Calculates raw calendar day subtraction—always verify whether your contract defines 'business days', timezone cutoffs (e.g., UTC vs vendor HQ), or written certified-mail rules; not legal advice.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "global-standup-overlap-finder": {
    slug: "global-standup-overlap-finder",
    summary:
      "Find shared 09:00–17:00 working hours across up to three UTC timezone offsets simultaneously and output every team's local clock slot.",
    whenToUse:
      "Quickly pick humane recurring standup windows across distributed engineering or client teams spanning US, Europe, and APAC.",
    steps: [
      "Enter UTC Offset (hours, including half-hours like 5.5) for Team 1, Team 2, and Team 3.",
      "Review all overlapping UTC slots where every team falls within 09:00–17:00 local time.",
    ],
    inputsAndOutputs: [
      "Inputs: Three numeric UTC offsets.",
      "Outputs: Total overlap hours and hour-by-hour local time matrix.",
    ],
    limitations: [
      "Uses fixed numeric UTC offsets rather than IANA timezone names—adjust offsets manually during seasonal DST switches.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "wifi-qr-poster-generator": {
    slug: "wifi-qr-poster-generator",
    summary:
      "Generate a crisp printable SVG Wi-Fi sign containing a scannable `WIFI:T:WPA;S:...;P:...;;` QR code, network label, and downloadable vector file.",
    whenToUse:
      "Print and frame guest Wi-Fi cards for office lobbies, cafes, Airbnbs, or conference rooms so visitors connect in one camera scan.",
    steps: [
      "Enter Wi-Fi Network Name (SSID), Wi-Fi Password, and optional Title / Venue Label.",
      "Preview the crisp vector poster and download the printable .svg file.",
    ],
    inputsAndOutputs: [
      "Inputs: SSID, password, and display heading.",
      "Output: Vector SVG poster embedding scannable WPA Wi-Fi QR matrix.",
    ],
    limitations: [
      "Formats standard WPA/WPA2 `WIFI:` QR strings—enterprise 802.1X portals or hidden-SSID networks may need manual device sign-in.",
      "Store printed cards responsibly; QR codes encode the plain Wi-Fi passphrase visibly to scanners.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "html-email-signature-generator": {
    slug: "html-email-signature-generator",
    summary:
      "Build an XSS-escaped, table-laid-out HTML email signature block compatible with Gmail, Apple Mail, and Outlook using inline CSS styles.",
    whenToUse:
      "Create clean branded team email footers that won't break layout across desktop and mobile mail clients.",
    steps: [
      "Enter Full Name, Title & Company, Email, Website URL, and Accent Color hex.",
      "Preview the escaped HTML layout and copy or download the snippet to paste into your email client signature settings.",
    ],
    inputsAndOutputs: [
      "Inputs: Contact text fields and brand accent color.",
      "Output: Table-structured inline-CSS HTML signature code.",
    ],
    limitations: [
      "All user fields are escaped safely as text and URLs are sanitized to safe `http:`/`https:` schemes.",
      "Text-only layout without hosted image avatars so corporate firewalls never block logo attachments.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "upc-ean-check-digit-calculator": {
    slug: "upc-ean-check-digit-calculator",
    summary:
      "Compute or validate the GS1 Modulo-10 check digit for UPC-A (12 digits), EAN-13 (13 digits), and GTIN-14 retail product barcodes.",
    whenToUse:
      "Catch typoed SKU barcodes before printing packaging runs or uploading inventory feeds to Amazon, Shopify, or GS1 portals.",
    steps: [
      "Enter 11, 12, or 13 base barcode digits (with or without check digit).",
      "Inspect full valid barcode, calculated GS1 Modulo-10 check digit, and pass/fail validation if full length entered.",
    ],
    inputsAndOutputs: [
      "Input: Numeric barcode prefix or full 12/13/14-digit GTIN string.",
      "Outputs: Calculated check digit, complete code, and validation status.",
    ],
    limitations: [
      "Validates mathematical GS1 Modulo-10 checksum integrity only—does not verify trademark ownership or live GS1 registry assignment.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "isbn-10-13-converter": {
    slug: "isbn-10-13-converter",
    summary:
      "Validate ISBN-10 (weighted mod-11, including trailing X) and ISBN-13 (GS1 978/979 mod-10) check digits and convert between both formats cleanly.",
    whenToUse:
      "Useful for librarians, self-publishers, and e-commerce book catalogers reconciling older 10-digit backlist IDs with modern 13-digit EANs.",
    steps: [
      "Enter an ISBN-10 or ISBN-13 (hyphens optional).",
      "Verify checksum validity and copy the converted ISBN-13 or ISBN-10 equivalent.",
    ],
    inputsAndOutputs: [
      "Input: 10- or 13-character ISBN string.",
      "Outputs: Checksum validation result plus converted ISBN-13 and (when 978-prefixed) ISBN-10.",
    ],
    limitations: [
      "Modern `979-` ISBN-13 prefixes have no ISBN-10 equivalent by standard, so only `978-` books convert backward to ISBN-10.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "luhn-number-validator": {
    slug: "luhn-number-validator",
    summary:
      "Verify any numeric sequence (such as test card numbers, mobile IMEIs, NPIs, or custom IDs) against the ISO/IEC 7812 Luhn Modulo-10 checksum and compute missing check digits.",
    whenToUse:
      "Debug checkout validation forms with synthetic test card sequences or verify device IMEI typos offline.",
    steps: [
      "Paste a numeric Digit Sequence (spaces/hyphens stripped cleanly).",
      "Inspect Luhn sum mod 10, PASS/FAIL verdict, and the trailing digit required to satisfy Luhn.",
    ],
    inputsAndOutputs: [
      "Input: Digit string.",
      "Outputs: Valid/Invalid Luhn verdict, mod-10 remainder, and digit-by-digit weight trace.",
    ],
    limitations: [
      "Luhn detects single-digit typos and most adjacent transpositions—passing Luhn does not confirm a real active bank card or IMEI registration.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "iban-mod97-validator": {
    slug: "iban-mod97-validator",
    summary:
      "Validate International Bank Account Numbers (IBAN) using ISO 13616 Mod-97-10 BigInt arithmetic and inspect Country Code, Check Digits, and BBAN structure.",
    whenToUse:
      "Catch international wire IBAN transcription errors locally before submitting cross-border vendor payouts.",
    steps: [
      "Paste an IBAN string (spaces optional).",
      "Inspect ISO 13616 Mod-97 checksum status (remainder must equal 1), country prefix, and formatted 4-char blocks.",
    ],
    inputsAndOutputs: [
      "Input: Alphanumeric IBAN string.",
      "Outputs: Mod-97 PASS/FAIL status, country code, check digits, and BBAN payload.",
    ],
    limitations: [
      "Checks structural ISO 13616 Mod-97 math rather than checking every national bank's exact country-specific length/branch syntax or verifying live account ownership.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "swift-bic-parser": {
    slug: "swift-bic-parser",
    summary:
      "Validate and decompose 8- or 11-character ISO 9362 SWIFT/BIC codes into Bank Institution code, ISO-2 Country code, Location code, and Branch identifier.",
    whenToUse:
      "Double-check wire instructions from overseas suppliers to verify primary office vs branch code structure cleanly.",
    steps: [
      "Enter an 8- or 11-character SWIFT / BIC Code.",
      "Inspect structural regex validation and decomposed 4+2+2+3 code segments.",
    ],
    inputsAndOutputs: [
      "Input: 8- or 11-character BIC string.",
      "Outputs: Institution, Country ISO-2, Location, Branch code (`XXX` for primary office), and active/test indicator.",
    ],
    limitations: [
      "Validates ISO 9362 syntax structure offline without querying the live SWIFT BIC directory for current bank routing status.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "saas-proration-calculator": {
    slug: "saas-proration-calculator",
    summary:
      "Compute prorated mid-cycle upgrade charges or downgrade credits based on unused remaining days out of total billing cycle days.",
    whenToUse:
      "Verify Stripe-style mid-month plan upgrade invoices or explain exact prorated credit math to SaaS enterprise buyers.",
    steps: [
      "Enter Current Plan Price ($), New Plan Price ($), Days Remaining in Cycle, and Total Days in Cycle.",
      "Inspect Unused Credit from current plan, Remaining Cost of new plan, and Net Immediate Invoice/Credit.",
    ],
    inputsAndOutputs: [
      "Inputs: Old plan price, new plan price, remaining days, and cycle days.",
      "Outputs: Credit amount, new-plan prorated charge, and net immediate balance due.",
    ],
    limitations: [
      "Uses simple day-ratio proration (`remaining / total`); payment providers using second-level Unix timestamp proration or taxes may differ by a few cents.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "promo-code-batch-generator": {
    slug: "promo-code-batch-generator",
    summary:
      "Generate up to 200 unique random coupon codes omitting visually ambiguous characters (`0/O` and `1/I/L`) using Web Crypto randomness, complete with CSV export.",
    whenToUse:
      "Create single-use partner vouchers, conference giveaways, or early-bird discount lists for Shopify/Stripe bulk import.",
    steps: [
      "Set Code Prefix (e.g., WELCOME-), Quantity (1–200), and Random Characters length.",
      "Generate the deduplicated batch and download the CSV code list.",
    ],
    inputsAndOutputs: [
      "Inputs: Prefix string, batch size (1–200), and random suffix length.",
      "Outputs: Unique unambiguous promo code list and downloadable CSV.",
    ],
    limitations: [
      "Guarantees uniqueness within each generated batch; check against previously issued promo batches inside your store before importing.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "multi-rate-gst-splitter": {
    slug: "multi-rate-gst-splitter",
    summary:
      "Compute multi-tier GST or VAT itemized tax breakdowns including net subtotal, total tax, grand total, and 50/50 CGST + SGST intrastate tax splits.",
    whenToUse:
      "Helpful for reconciling mixed-tax-rate retail bills (e.g., 5%, 12%, 18%, 28% GST slabs or dual European VAT tiers).",
    steps: [
      "Enter line items as Name, Net Amount, Tax % (one per line).",
      "Inspect Net Total, Total Tax, CGST/SGST 50/50 components, Grand Total, and line-by-line tax table.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line Item, Net Amount, Tax % entries.",
      "Outputs: Aggregated tax totals, CGST/SGST split, and per-item tax breakdown.",
    ],
    limitations: [
      "Assumes entered prices are tax-exclusive Net amounts and performs pure arithmetic splits—not official GST/VAT compliance or tax filing advice.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "overdue-invoice-late-fee": {
    slug: "overdue-invoice-late-fee",
    summary:
      "Compute daily prorated simple interest (`balance * rate * days / 365`) plus optional flat late administrative fee for past-due invoices.",
    whenToUse:
      "Verify agreed contractual late-fee amounts before sending past-due reminder statements to B2B clients.",
    steps: [
      "Enter Invoice Balance ($), Days Past Due, Annual Late Interest (%), and optional Flat Late Admin Fee ($).",
      "Inspect accrued daily interest, flat penalty, and updated total balance due.",
    ],
    inputsAndOutputs: [
      "Inputs: Principal invoice balance, overdue days, annual % rate, and optional flat fee.",
      "Outputs: Daily interest cost, total interest accrued, admin fee, and revised total due.",
    ],
    limitations: [
      "Late fees and interest rates are strictly limited by contract terms and state/national usury laws—verify legal ceilings with counsel before billing late charges.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "royalty-revenue-split": {
    slug: "royalty-revenue-split",
    summary:
      "Deduct platform/marketplace store fees from gross sales and distribute net proceeds across co-authors, bandmates, or agency partners by equity percentage.",
    whenToUse:
      "Calculate transparent quarterly royalty payouts for co-authored books, indie games, SaaS templates, or affiliate bundles.",
    steps: [
      "Enter Gross Sales ($), Platform / Store Fee (%), and Partner Splits as Name: % lines.",
      "Verify split percentages sum cleanly (warning if != 100%) and inspect each partner's exact payout.",
    ],
    inputsAndOutputs: [
      "Inputs: Gross sales $, platform fee %, and Name: % partner list.",
      "Outputs: Platform fee deducted, net distributable pool, and partner payout table.",
    ],
    limitations: [
      "Splits net post-platform proceeds linearly without modeling recoupable advances, withholding taxes, or payout wire fees.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "price-elasticity-demand": {
    slug: "price-elasticity-demand",
    summary:
      "Calculate arc Price Elasticity of Demand (Midpoint PED), percentage changes in price and volume, revenue impact, and Elastic vs Inelastic classification.",
    whenToUse:
      "Analyze historical pricing experiments to see whether a price increase expands total revenue or loses too many unit sales.",
    steps: [
      "Enter Old Price ($), New Price ($), Old Quantity Sold, and New Quantity Sold.",
      "Inspect Midpoint PED coefficient, Old vs New Revenue, and elasticity regime.",
    ],
    inputsAndOutputs: [
      "Inputs: Baseline and new price + quantity pairs.",
      "Outputs: Arc PED value, revenue delta, and Elastic / Unit Elastic / Inelastic classification.",
    ],
    limitations: [
      "Assumes ceteris paribus (all other demand drivers like seasonality, ad spend, and competitor discounts held constant between periods).",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "ten-year-revenue-forecast": {
    slug: "ten-year-revenue-forecast",
    summary:
      "Generate a 10-year annual and cumulative compounding revenue projection table from starting Year-1 revenue and annual growth rate %.",
    whenToUse:
      "Build quick multi-year TAM/revenue sanity tables for pitch decks and strategic offsites.",
    steps: [
      "Enter Year 1 Revenue ($) and Annual Growth Rate (%).",
      "Inspect Year 10 run-rate, cumulative 10-year revenue, and annual compounding table.",
    ],
    inputsAndOutputs: [
      "Inputs: Year 1 base revenue and annual growth %.",
      "Outputs: Year-10 milestone, 10-year cumulative total, and annual growth schedule.",
    ],
    limitations: [
      "Applies constant geometric growth every year, whereas real company growth rates typically decelerate as scale increases—illustrative scenario model only.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "pay-rate-conversion-matrix": {
    slug: "pay-rate-conversion-matrix",
    summary:
      "Convert an hourly wage into equivalent daily, weekly, biweekly, monthly, and annualized gross pay metrics for any custom weekly hours schedule.",
    whenToUse:
      "Compare part-time vs full-time hourly job offers quickly against salaried compensation packages.",
    steps: [
      "Enter Hourly Rate ($) and Hours / Week (default 40).",
      "Read equivalent Daily, Weekly, Biweekly, Monthly (Annual/12), and 52-Week Annual gross pay.",
    ],
    inputsAndOutputs: [
      "Inputs: Hourly rate ($) and hours per week.",
      "Outputs: Cross-cadence gross wage reference table.",
    ],
    limitations: [
      "Computes gross pre-tax equivalents across 52 full paid weeks without deducting unpaid holidays, sick time, or tax withholdings.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "agency-utilization-capacity": {
    slug: "agency-utilization-capacity",
    summary:
      "Measure team billable utilization %, maximum weekly capacity hours, unbilled bench hours, and weekly/annualized revenue headroom across headcount.",
    whenToUse:
      "Helps service agencies and consulting managers decide whether current backlog warrants hiring or raising billable utilization.",
    steps: [
      "Enter Team Headcount, Paid Hours / Person / Week, Actual Billable Hours Logged / Week, and Avg Billable Rate ($/hr).",
      "Inspect Utilization %, actual vs theoretical max weekly revenue, and bench capacity.",
    ],
    inputsAndOutputs: [
      "Inputs: Staff count, weekly paid hours, logged billable hours, and avg hourly rate.",
      "Outputs: Utilization %, unbilled gap hours, weekly billing, and annualized capacity headroom.",
    ],
    limitations: [
      "Treats all staff at a single blended hourly billable rate and treats 100% utilization as theoretical ceiling (healthy agency targets usually sit around 70%–85% allowing admin/sales/PTO).",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "okr-progress-scorer": {
    slug: "okr-progress-scorer",
    summary:
      "Score multiple Key Results on the classic 0.0–1.0 OKR completion scale and compute the overall Objective attainment score automatically.",
    whenToUse:
      "Quarterly OKR check-ins to roll up individual KR progress numbers cleanly into an executive status readout.",
    steps: [
      "Enter each Key Result as Title, Current, Target (one per line).",
      "Inspect per-KR clamped scores (0.00–1.00), color-coded status, and unweighted Objective average.",
    ],
    inputsAndOutputs: [
      "Input: Newline list of KR title, current value, and target value.",
      "Outputs: Overall Objective score (0.00–1.00) and Key Result grading table.",
    ],
    limitations: [
      "Assumes linear 0->Target progression (non-zero starting baselines should be rebased to delta achieved / delta required) and equal weight per Key Result.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "swot-matrix-builder": {
    slug: "swot-matrix-builder",
    summary:
      "Organize initiative Strengths, Weaknesses, Opportunities, and Threats into a structured Markdown strategic brief ready for team decks or wikis.",
    whenToUse:
      "Fast way to turn quarterly strategy workshop stickies into clean, formatted SWOT documentation.",
    steps: [
      "Enter the Initiative / Product name.",
      "List Strengths, Weaknesses, Opportunities, and Threats one item per line.",
      "Copy or download the structured Markdown SWOT brief.",
    ],
    inputsAndOutputs: [
      "Inputs: Initiative title and four multi-line strategic bullet lists.",
      "Outputs: Factor counts and formatted Markdown SWOT strategic summary.",
    ],
    limitations: [
      "Organizes and formats your own inputs deterministically—prioritization and mitigation action plans remain up to your team.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
  "eisenhower-priority-matrix": {
    slug: "eisenhower-priority-matrix",
    summary:
      "Sort backlog tasks into the four Eisenhower Matrix quadrants—Do First (Urgent+Important), Schedule, Delegate, or Eliminate—from simple comma tags.",
    whenToUse:
      "Quick Monday-morning triage when overloaded to separate genuine high-leverage work from urgent distractions.",
    steps: [
      "List tasks as Task, urgent:y/n, important:y/n (one task per line).",
      "Inspect quadrant counts and grouped action lists.",
    ],
    inputsAndOutputs: [
      "Input: Newline tasks tagged with urgent:y/n and important:y/n flags.",
      "Outputs: Quadrant distribution metrics and clean Markdown action lists.",
    ],
    limitations: [
      "Requires explicit `urgent:y/n` and `important:y/n` flags per line rather than inferring urgency from free-form text.",
    ],
    privacyNote: BIZ_PRIVACY,
  },
};
