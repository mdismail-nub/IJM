import type { ToolGuideMap } from "./types";

const LOCAL_PRIVACY =
  "Inputs and calculations run inside your browser tab without uploading documents or financial figures to IJM servers. Hosted deployments load cookie-free page-view analytics and Google Fonts.";

export const CORE_BIZ_DEV_STUDENT_GUIDES: ToolGuideMap = {
  "invoice-generator": {
    slug: "invoice-generator",
    summary:
      "Build itemized invoices with custom business headers, client details, multi-currency formatting, percentage or fixed discounts, tax rates, and instant PDF export.",
    whenToUse:
      "Use when billing freelance projects, consulting retainers, or product deliveries and needing a clean A4 PDF without accounting software.",
    steps: [
      "Choose currency (USD, EUR, GBP, BDT, INR, CAD, AUD, JPY) and enter your business profile and client details.",
      "Add line items with descriptions, quantities, and unit prices; optionally apply a discount and tax percentage.",
      "Review live subtotal, discount, tax, and grand total, then export the PDF. Use Save Profile or Reset Profile to manage local browser defaults.",
    ],
    inputsAndOutputs: [
      "Currencies: 8 formatted symbols with JPY zero-decimal rounding and 2-decimal precision for others.",
      "Calculations: Discount applies to subtotal before computing tax on taxableAmount = subtotal - discountAmount.",
      "Output: Multi-section A4 PDF generated via pdf-lib with safe filename sanitization.",
    ],
    limitations: [
      "PDF font embedding uses Standard Helvetica (WinAnsi), so unsupported non-Latin scripts or emojis are stripped from PDF output.",
      "Saved business profiles persist only in your current browser's window.localStorage until you click Reset Profile; currency symbols do not fetch live FX rates.",
    ],
    privacyNote:
      "Invoice line items and client details stay on your device; only your optional saved business header is stored in window.localStorage and can be cleared anytime with Reset Profile.",
  },
  "quotation-generator": {
    slug: "quotation-generator",
    summary:
      "Prepare itemized price proposals and project quotes with validity dates, deposits, discounts, taxes, and downloadable A4 PDFs.",
    whenToUse:
      "Ideal when sending formal estimates to prospective clients before converting approved scope into an invoice.",
    steps: [
      "Enter quote reference number, project title, issue date, and validity expiration date.",
      "List deliverables with quantities and unit pricing, plus deposit or revision terms.",
      "Preview calculated totals and export the finished quotation PDF.",
    ],
    inputsAndOutputs: [
      "Supports percentage or fixed subtotal discounts, custom tax label/rate, and selectable header accent themes.",
      "Output: Clean A4 quotation PDF ready to email.",
    ],
    limitations: [
      "Uses Standard Helvetica WinAnsi encoding in PDF output and does not store quote history across tabs beyond optional saved business profile details.",
    ],
    privacyNote:
      "All quote figures stay in your browser session; saved business headers live solely in window.localStorage with a Reset Profile button.",
  },
  "tax-calculator": {
    slug: "tax-calculator",
    summary:
      "Calculate VAT, GST, or sales tax either forward (adding tax onto a net price) or reverse (extracting net price and tax share from a tax-inclusive gross total).",
    whenToUse:
      "Helpful when pricing retail items tax-inclusively, checking receipts, or separating net revenue from collected sales tax.",
    steps: [
      "Choose calculation mode (Add Tax to Net or Extract Tax from Gross) and display currency.",
      "Enter the monetary amount, tax label, and flat tax rate percentage (0%–100%).",
      "Read net amount, tax amount, effective tax share of gross, and gross total, or copy the breakdown.",
    ],
    inputsAndOutputs: [
      "Forward formula: tax = net × (rate / 100); gross = net + tax.",
      "Reverse formula: net = gross / (1 + rate / 100); tax = gross - net.",
    ],
    example: {
      label: "Extracting 20% VAT from a $120 gross price",
      input: "Mode: Extract Tax from Gross, Amount: $120.00, Rate: 20%",
      output: "Net: $100.00 | Tax (20%): $20.00 (16.67% of gross) | Gross: $120.00",
    },
    limitations: [
      "Performs flat-rate percentage math only—does not model progressive income tax brackets, deductions, or jurisdiction-specific rules, and is not tax or accounting advice.",
      "Currency selector formats symbols and decimals without currency conversion.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "discount-calculator": {
    slug: "discount-calculator",
    summary:
      "Compute final sale prices after a primary percentage or fixed discount, an optional stacked extra discount, and post-discount sales tax, plus quick percentage tools.",
    whenToUse:
      "Use when comparing store promotions like '20% off plus an extra 10% coupon' or computing percent change between two prices.",
    steps: [
      "Enter original price and choose Primary Discount (% Off presets or fixed dollar amount).",
      "Optionally enter an Additional Stacked Discount (%) and Sales Tax (%).",
      "Review total savings, effective combined discount percentage, subtotal after discounts, and final payable amount.",
    ],
    inputsAndOutputs: [
      "Stacked math: Extra % applies sequentially to the price remaining after the primary discount (not summed naively), and tax applies to the discounted subtotal.",
      "Bonus utilities: Includes 'What is X% of Y?' and 'Percentage Change (From A to B)' panels.",
    ],
    example: {
      label: "20% off + extra 10% stacked on $240 with 8.5% tax",
      input: "Original: $240, Primary: 20%, Extra: 10%, Tax: 8.5%",
      output:
        "Discounted Subtotal: $172.80 (28% effective off, $67.20 saved) | Tax: $14.69 | Payable: $187.49",
    },
    limitations: [
      "Tax rules vary by region (some jurisdictions tax pre-coupon price on manufacturer rebates); verify local tax regulations.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "profit-margin-calculator": {
    slug: "profit-margin-calculator",
    summary:
      "Compare gross profit, profit margin percentage (share of selling price), and markup percentage (share over cost), plus solve the selling price required for a target margin.",
    whenToUse:
      "Useful for ecommerce sellers, agencies, and retailers who want to avoid confusing a 50% markup with a 50% profit margin.",
    steps: [
      "Enter unit cost (non-negative) and current selling price / revenue.",
      "Optionally specify a Target Margin (%) between 0% and 99.99%.",
      "Review gross profit, profit margin %, markup %, and target selling price.",
    ],
    inputsAndOutputs: [
      "Margin % = (Revenue - Cost) / Revenue × 100.",
      "Markup % = (Revenue - Cost) / Cost × 100; Target Price = Cost / (1 - TargetMargin / 100).",
    ],
    limitations: [
      "Calculates gross product margin only; payment processing fees, shipping, overhead, and taxes must be included in your Cost input if tracking net margin.",
      "Target margin must be strictly below 100% because 100% margin is mathematically unreachable when cost > 0.",
      "Results are estimates from the figures you enter and are not financial advice.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "loan-emi-calculator": {
    slug: "loan-emi-calculator",
    summary:
      "Calculate fixed monthly loan payments (EMI), total interest paid, interest share, and a month-by-month amortization schedule dividing principal from interest.",
    whenToUse:
      "Helpful for estimating auto loans, personal loans, or fixed-rate mortgages before signing with a lender.",
    steps: [
      "Enter loan principal (> 0), annual interest rate (0%–100%), and tenure in months (1–600).",
      "Inspect monthly EMI, total repayment, total interest cost, and interest percentage share.",
      "Scroll through the generated monthly amortization schedule showing remaining balance.",
    ],
    inputsAndOutputs: [
      "Formula: Standard reducing-balance annuity EMI = P·r·(1+r)^n / ((1+r)^n − 1) with monthly rate r = annualRate / 1200; handles 0% interest cleanly.",
      "Output: Metrics summary plus full month-by-month amortization table.",
    ],
    limitations: [
      "Assumes a fixed interest rate and equal monthly installments with no origination fees, prepayment penalties, escrow taxes, or insurance—for planning only, not financial advice.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "salary-calculator": {
    slug: "salary-calculator",
    summary:
      "Convert any compensation figure (annual, monthly, biweekly, weekly, daily, or hourly) across all six pay periods while estimating tax and retirement deductions.",
    whenToUse:
      "Great for comparing salaried job offers against hourly contract rates using your real hours/week and weeks/year assumptions.",
    steps: [
      "Enter your compensation amount and select its pay period.",
      "Adjust Hours/Week, Days/Week, Weeks/Year, estimated Tax Rate (%), and Retirement Contribution (%).",
      "Review annualized gross, deductions, and net take-home across every pay period.",
    ],
    inputsAndOutputs: [
      "Periods: Annual, Monthly (/12), Biweekly (/26), Weekly (/weeksPerYear), Daily, and Hourly.",
      "Validation: Combined tax + retirement percentage must not exceed 100%.",
    ],
    limitations: [
      "Applies a single flat combined tax percentage rather than progressive brackets, local payroll caps, or employer benefit matches—not formal payroll or tax advice.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "json-formatter": {
    slug: "json-formatter",
    summary:
      "Validate JSON syntax with line-and-column error reporting, format with 2 spaces, 4 spaces, or tabs, minify whitespace, and optionally sort object keys alphabetically.",
    whenToUse:
      "Use when debugging malformed API payloads, comparing JSON configs cleanly, or minifying payloads before transmission.",
    steps: [
      "Paste raw JSON text into the editor.",
      "Pick indentation (2 spaces, 4 spaces, tabs, or Minify) and toggle recursive key sorting if needed.",
      "Inspect byte size, copy formatted output, or review exact syntax error line/column numbers.",
    ],
    inputsAndOutputs: [
      "Input: Standard strict JSON (RFC 8259).",
      "Output: Pretty-printed or minified JSON string with UTF-8 byte count.",
    ],
    limitations: [
      "Requires strict JSON syntax; trailing commas, single quotes, and JavaScript comments (JSON5/JSONC) are flagged as syntax errors.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "base64-codec": {
    slug: "base64-codec",
    summary:
      "Encode UTF-8 text to standard or URL-safe Base64 (without + / = issues) and decode Base64 strings back into validated UTF-8 text.",
    whenToUse:
      "Useful for inspecting HTTP Basic Auth strings, checking Base64-encoded config secrets locally, or preparing URL-safe tokens.",
    steps: [
      "Select Encode or Decode mode.",
      "Paste plain UTF-8 text (or a Base64 string) and optionally toggle URL-Safe Base64 (- and _ without padding).",
      "Copy the encoded or decoded output.",
    ],
    inputsAndOutputs: [
      "Encoding: Handles full multi-byte UTF-8 characters (not just ASCII) before btoa.",
      "Decoding: Normalizes whitespace and URL-safe alphabet (- / _), rejecting invalid length or non-UTF-8 binary sequences.",
    ],
    limitations: [
      "Base64 is an encoding format, not encryption—do not treat Base64 strings as confidential protection.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "url-encoder": {
    slug: "url-encoder",
    summary:
      "Percent-encode or decode text using either strict query-parameter rules (encodeURIComponent) or full-URI preservation (encodeURI).",
    whenToUse:
      "Essential when building query strings containing spaces, ampersands, or international characters, or reading messy analytics redirect URLs.",
    steps: [
      "Choose Encode or Decode and select Component mode (encodes :, /, ?, &, =) or Full URI mode (keeps URL structure intact).",
      "Enter a query value or full URL.",
      "Copy the safely encoded or decoded string.",
    ],
    inputsAndOutputs: [
      "Component mode: Encodes reserved URL delimiters so values stay safe inside query parameters.",
      "Full URI mode: Preserves protocol, host, path slashes, and ?/& separators while encoding spaces and Unicode.",
    ],
    limitations: [
      "Incomplete percent sequences such as a trailing '%' trigger a malformed URI error when decoding.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "timestamp-converter": {
    slug: "timestamp-converter",
    summary:
      "Convert Unix epoch timestamps (seconds or milliseconds, auto-detected) to ISO-8601, UTC, local timezone strings, and relative time, or convert date strings back to Unix time.",
    whenToUse: "Handy when reading server logs, JWT exp claims, or database created_at integers.",
    steps: [
      "Paste a Unix timestamp (e.g., 1730000000) or switch to Date → Unix mode and enter an ISO-like date.",
      "Leave unit detection on Auto or force Seconds / Milliseconds.",
      "Copy ISO-8601, UTC, local timezone, or Unix integer outputs.",
    ],
    inputsAndOutputs: [
      "Auto-detection: Values with magnitude >= 1e11 are treated as milliseconds; smaller values as seconds.",
      "Range: Supports JavaScript Date range (±8.64e15 ms).",
    ],
    limitations: ["Local time display depends on your browser's configured system timezone."],
    privacyNote: LOCAL_PRIVACY,
  },
  "uuid-generator": {
    slug: "uuid-generator",
    summary:
      "Generate 1 to 500 RFC 4122 Version 4 UUIDs using Web Crypto (crypto.randomUUID / crypto.getRandomValues) with formatting toggles for uppercase, hyphens, braces, and quotes.",
    whenToUse:
      "Ideal for database seed fixtures, API request correlation IDs, or unique filenames.",
    steps: [
      "Set quantity (1–500) and toggle Uppercase, Include Hyphens, Curly Braces, or Double Quotes.",
      "Click Generate to produce fresh UUIDs.",
      "Copy all generated lines at once.",
    ],
    inputsAndOutputs: [
      "Version: Strictly RFC 4122 v4 (version bits 0100, variant bits 10xx).",
      "Randomness: Requires Web Crypto CSPRNG and fails closed rather than falling back to Math.random().",
    ],
    limitations: [
      "Generates random v4 UUIDs only—not time-ordered v7 or namespace-hashed v5 UUIDs.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "diff-checker": {
    slug: "diff-checker",
    summary:
      "Compute an exact Longest Common Subsequence (LCS) line diff between original and modified text with unified patch output and ignore-whitespace or ignore-case toggles.",
    whenToUse:
      "Great for comparing two JSON configs, SQL migrations, or prompt revisions right in your browser.",
    steps: [
      "Paste Original text on the left and Modified text on the right.",
      "Optionally toggle Ignore Whitespace or Ignore Case.",
      "Review added, removed, and unchanged line counts, highlighted line view, or copyable unified patch text.",
    ],
    inputsAndOutputs: [
      "Algorithm: Dynamic-programming LCS line diff preserving line numbers for both versions.",
      "Output: Color + symbol (+/-) line view and plain unified patch text.",
    ],
    limitations: [
      "Computes line-level differences; very large files with tens of thousands of lines take proportional O(N×M) browser memory.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "regex-tester": {
    slug: "regex-tester",
    summary:
      "Test JavaScript regular expressions against sample text with g/i/m/s/u flags, match indices, capture groups, and built-in ReDoS safety screening.",
    whenToUse:
      "Use when crafting form validators, log parsers, or search patterns before pasting regexes into production code.",
    steps: [
      "Enter a pattern (up to 400 characters) and toggle flags (g, i, m, s, u).",
      "Paste multi-line test text to inspect highlighted matches and capture groups.",
      "Refine the expression until every expected match aligns.",
    ],
    inputsAndOutputs: [
      "Flags: Global (g), Ignore Case (i), Multiline (m), DotAll (s), Unicode (u).",
      "Safety guard: Rejects nested quantifier patterns (such as (a+)+) before compilation to prevent browser hangs.",
    ],
    limitations: [
      "Uses JavaScript's RegExp engine, which differs slightly from PCRE, Python, or Go RE2 syntax.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "jwt-decoder": {
    slug: "jwt-decoder",
    summary:
      "Decode Base64URL JWT header and payload JSON locally and inspect standard timestamp claims (exp, iat, nbf) without transmitting tokens over the network.",
    whenToUse:
      "Crucial for debugging OAuth/OIDC access tokens or checking token expiration claims safely without pasting live tokens into third-party websites.",
    steps: [
      "Paste a three-part dot-separated JWT (header.payload.signature).",
      "Inspect formatted JSON for Header and Payload, plus expiration status relative to current clock.",
      "Review raw signature bytes segment.",
    ],
    inputsAndOutputs: [
      "Input: Standard JWS 3-segment compact JWT string.",
      "Output: Decoded UTF-8 JSON header, payload, and human-readable exp/iat/nbf timestamps.",
    ],
    limitations: [
      "Inspects and decodes token contents only; does NOT verify cryptographic signatures against public JWKS or shared secrets.",
      "Encrypted JWE (5-part) tokens cannot be decrypted here.",
    ],
    privacyNote: LOCAL_PRIVACY,
    faqs: [
      {
        question: "Is it safe to decode a production JWT here?",
        answer:
          "Because decoding executes purely in local JavaScript without sending the token to a backend, your token string stays in the browser tab—though you should still avoid testing live sensitive credentials on shared machines.",
      },
    ],
  },
  "cron-builder": {
    slug: "cron-builder",
    summary:
      "Compose 5-field Unix cron expressions interactively, read a plain-English explanation of the schedule, and preview upcoming UTC run timestamps.",
    whenToUse:
      "Saves guesswork when scheduling GitHub Actions, Kubernetes CronJobs, or Linux crontab tasks.",
    steps: [
      "Adjust Minute, Hour, Day of Month, Month, and Day of Week fields or enter a raw 5-field cron string.",
      "Read the human-readable schedule summary.",
      "Verify the next scheduled execution timestamps before copying the cron expression.",
    ],
    inputsAndOutputs: [
      "Input: Standard 5-field POSIX cron (min hour dom month dow) or field dropdown selections.",
      "Outputs: Plain-English schedule explanation and upcoming UTC execution timestamps.",
    ],
    limitations: [
      "Uses 5-field POSIX format (does not include a 6th seconds field or Quartz '?' / 'L' extensions); preview times calculate in UTC.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "color-converter": {
    slug: "color-converter",
    summary:
      "Convert any HEX, RGB, or HSL color string across formats and check WCAG contrast ratios against white and dark text.",
    whenToUse:
      "Helpful for front-end engineers verifying button contrast ratios or translating CSS colors between HEX, rgb(), and hsl().",
    steps: [
      "Pick a color or enter a HEX (#D6F538), RGB, or HSL string.",
      "Copy HEX, RGB, or HSL outputs.",
      "Check WCAG AA/AAA contrast ratings against light and dark foregrounds.",
    ],
    inputsAndOutputs: [
      "Parses 3/6-digit HEX, rgb(r, g, b), and hsl(h, s%, l%).",
      "Computes WCAG relative luminance and contrast ratios cleanly.",
    ],
    limitations: [
      "Alpha transparency channels and wide-gamut oklch()/display-p3 inputs belong in the dedicated OKLCH converter tool.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "chmod-calculator": {
    slug: "chmod-calculator",
    summary:
      "Calculate Unix octal (e.g., 755, 644) and symbolic (-rwxr-xr-x) file permissions from Owner, Group, and Public read/write/execute checkboxes.",
    whenToUse: "Handy before running chmod on SSH keys, shell scripts, or deployment directories.",
    steps: [
      "Toggle Read, Write, and Execute permissions for Owner, Group, and Others (or enter an octal code directly).",
      "Inspect the resulting 3-digit octal value and 9-character symbolic string.",
      "Copy the ready-to-run chmod command.",
    ],
    inputsAndOutputs: [
      "Inputs: Owner/Group/Others Read, Write, Execute checkboxes or a 3-digit octal string.",
      "Outputs: 3-digit octal permission (r=4, w=2, x=1), symbolic mode string, and ready chmod command.",
    ],
    limitations: [
      "Covers standard 3-digit rwx permissions (does not include special 4th-digit setuid, setgid, or sticky bits).",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "http-status-lookup": {
    slug: "http-status-lookup",
    summary:
      "Search HTTP status codes (1xx–5xx) by numeric code, name, or category to review standard semantics and common troubleshooting causes.",
    whenToUse:
      "Useful when diagnosing API 401/403/422/429/502/504 responses or picking the right status code for a backend endpoint.",
    steps: [
      "Type a code (like 429) or keyword (like rate limit, redirect, or gateway).",
      "Filter by status class (1xx, 2xx, 3xx, 4xx, 5xx) if browsing.",
      "Read the summary and common real-world usage notes.",
    ],
    inputsAndOutputs: [
      "Inputs: Status code or keyword filter and 1xx–5xx class selector.",
      "Outputs: Standard IANA/RFC HTTP status meanings and common troubleshooting explanations.",
    ],
    limitations: [
      "Vendor-specific non-standard codes (such as Cloudflare 52x) are outside the core RFC reference set.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "password-generator": {
    slug: "password-generator",
    summary:
      "Generate random passwords and multi-word passphrases using Web Crypto rejection sampling with configurable length, character sets, ambiguous-character exclusion, and entropy estimates.",
    whenToUse:
      "Use when creating strong unique credentials for new accounts, API secrets, or database users.",
    steps: [
      "Choose desired length and toggle character classes (uppercase, lowercase, digits, symbols) plus optional exclude-ambiguous (0/O/l/1) filter.",
      "Click Regenerate to sample fresh characters via crypto.getRandomValues().",
      "Check the entropy bit estimate and copy the password.",
    ],
    inputsAndOutputs: [
      "Uses unbiased modulo rejection sampling over crypto.getRandomValues(); fails closed if Web Crypto is unavailable.",
      "Estimates theoretical entropy bits from active character pool size and length.",
    ],
    limitations: [
      "Do not save generated passwords in plain text; store them inside a dedicated password manager.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "sql-formatter": {
    slug: "sql-formatter",
    summary:
      "Beautify messy single-line SQL queries with uppercase keywords, consistent indentation, and clean clause line breaks for SELECT, JOIN, WHERE, GROUP BY, and ORDER BY.",
    whenToUse:
      "Great for making minified ORM logs or database console queries easy to read during code reviews.",
    steps: [
      "Paste raw SQL into the input box.",
      "Adjust keyword casing or indentation width.",
      "Copy the formatted SQL statement.",
    ],
    inputsAndOutputs: [
      "Input: Raw SQL query text.",
      "Output: Formatted SQL preserving quoted string literals and inline comments.",
    ],
    limitations: [
      "Heuristic SQL clause formatter—verify dialect-specific procedural blocks (PL/pgSQL or T-SQL stored procedures) after formatting.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "sql-query-builder": {
    slug: "sql-query-builder",
    summary:
      "Visually assemble SELECT queries with table name, column list, JOIN clause, WHERE conditions, ORDER BY, and LIMIT without syntax typos.",
    whenToUse: "Useful for prototyping reporting queries or teaching SQL clause order.",
    steps: [
      "Enter table name and comma-separated columns (or *).",
      "Optionally add an INNER/LEFT JOIN, WHERE filter conditions, ORDER BY column, and row LIMIT.",
      "Copy the generated SQL statement.",
    ],
    inputsAndOutputs: [
      "Inputs: Table identifier, column list, optional JOIN/WHERE/ORDER/LIMIT clauses.",
      "Output: Standard ANSI-style SELECT SQL string.",
    ],
    limitations: [
      "Generates raw SQL text for reference; always use parameterized queries in application code rather than string concatenation for user values.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "hash-generator": {
    slug: "hash-generator",
    summary:
      "Compute MD5, SHA-1, SHA-256, SHA-384, and SHA-512 cryptographic digests locally in uppercase or lowercase hex using Web Crypto SubtleCrypto (and pure JS MD5).",
    whenToUse:
      "Handy for verifying checksum strings, testing webhook payload signatures, or inspecting fixture digests.",
    steps: [
      "Type or paste text input.",
      "Toggle lowercase or uppercase hexadecimal output.",
      "Copy any generated digest (MD5, SHA-1, SHA-256, SHA-384, or SHA-512).",
    ],
    inputsAndOutputs: [
      "Input: Any UTF-8 text string.",
      "Outputs: Lowercase or uppercase hexadecimal digests for MD5, SHA-1, SHA-256, SHA-384, and SHA-512.",
    ],
    limitations: [
      "MD5 and SHA-1 are collision-weak and should only be used for legacy checksums—use SHA-256+ for security integrity and Argon2/bcrypt for password storage.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "code-minifier": {
    slug: "code-minifier",
    summary:
      "Strip comments and redundant whitespace from HTML, CSS, or JavaScript snippets in the browser and compare byte savings.",
    whenToUse:
      "Quickly compact small inline email HTML, custom CSS widgets, or bookmarklet scripts without running a bundler.",
    steps: [
      "Select HTML, CSS, or JavaScript mode.",
      "Paste source code and run minification.",
      "Compare original vs. minified byte counts and copy the compacted snippet.",
    ],
    inputsAndOutputs: [
      "Inputs: Language mode (HTML, CSS, JS) and source code.",
      "Outputs: Compacted code string plus exact bytes saved and reduction percentage.",
    ],
    limitations: [
      "Performs safe whitespace/comment compaction rather than full AST variable mangling; keep semicolons intact in JavaScript inputs.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "css-formatter": {
    slug: "css-formatter",
    summary:
      "Expand minified CSS back into readable indented rules or compact formatted stylesheets cleanly.",
    whenToUse:
      "Helpful when inspecting minified production stylesheets or cleaning hand-edited CSS blocks.",
    steps: [
      "Paste CSS rules into the input box.",
      "Choose Beautify (expanded) or Compact mode and indent spacing.",
      "Copy the formatted CSS.",
    ],
    inputsAndOutputs: [
      "Inputs: CSS stylesheet snippet and Beautify/Compact toggle.",
      "Output: Normalized selectors, declarations, media queries, and nested blocks.",
    ],
    limitations: [
      "Targets standard CSS syntax; SCSS/Sass mixins or variables may require a preprocessor-aware formatter.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "meta-tag-generator": {
    slug: "meta-tag-generator",
    summary:
      "Generate escaped HTML <title>, meta description, canonical link, Open Graph, and Twitter Card tags with a live search-snippet length preview.",
    whenToUse:
      "Use when launching landing pages or articles and wanting valid social preview metadata with safe HTML attribute escaping.",
    steps: [
      "Fill in Page Title, Description, Canonical URL, Site Name, Social Image URL, and Robots directive.",
      "Check character-length guidance for title and description.",
      "Copy the escaped HTML <head> snippet.",
    ],
    inputsAndOutputs: [
      "Inputs: Page title, description, canonical URL, image URL, and robots directive.",
      "Output: Escaped HTML <head> meta snippet with character-limit guidance.",
    ],
    limitations: [
      "Social platforms still require that your og:image URL be publicly reachable with valid HTTPS headers when crawled.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "slug-generator": {
    slug: "slug-generator",
    summary:
      "Convert titles and headlines into clean lowercase URL slugs with diacritic folding, customizable separators (- or _), stop-word removal, and max-length trimming.",
    whenToUse:
      "Useful for creating readable blog post URLs, product handles, or sanitized asset filenames.",
    steps: [
      "Enter a headline or phrase.",
      "Select separator (- or _), optional stop-word stripping, and maximum character length.",
      "Copy the clean slug.",
    ],
    inputsAndOutputs: [
      "Inputs: Headline string, separator character, stopword toggle, and max length.",
      "Output: Diacritic-folded lowercase URL slug.",
    ],
    limitations: [
      "Non-Latin scripts without Unicode NFD Latin bases are stripped; supply transliterated titles for non-Latin URLs.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "utm-builder": {
    slug: "utm-builder",
    summary:
      "Assemble properly encoded campaign tracking URLs with utm_source, utm_medium, utm_campaign, utm_term, and utm_content parameters.",
    whenToUse:
      "Essential before sharing newsletter, social, or paid links so analytics tools attribute traffic cleanly without broken query strings.",
    steps: [
      "Enter your landing page base URL (https:// added if omitted).",
      "Fill in utm_source, utm_medium, utm_campaign, and optional term/content values.",
      "Copy the properly percent-encoded destination URL.",
    ],
    inputsAndOutputs: [
      "Inputs: Destination URL plus UTM source, medium, campaign, term, and content parameters.",
      "Output: Valid URLSearchParams-encoded campaign URL preserving existing query params and #fragments.",
    ],
    limitations: [
      "Verify lowercase naming conventions across your team (e.g., 'newsletter' vs 'Newsletter') so analytics reports stay unified.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "qr-code-generator": {
    slug: "qr-code-generator",
    summary:
      "Generate crisp QR codes locally for URLs, plain text, email links, or Wi-Fi credentials with custom foreground/background colors, error correction, and PNG or SVG export.",
    whenToUse:
      "Ideal for printing event check-in signs, business cards, or Wi-Fi guest posters without sending URLs to third-party QR trackers.",
    steps: [
      "Select payload type or enter text/URL, choose error correction level (L, M, Q, H), size, and colors.",
      "Inspect the live scannable QR preview (keep high contrast between foreground and background).",
      "Download as crisp vector SVG or raster PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: URL, text, email, or Wi-Fi payload plus size, colors, and Reed-Solomon error correction (L/M/Q/H).",
      "Outputs: Live scannable QR preview and downloadable vector SVG or PNG file.",
    ],
    limitations: [
      "Dark foreground on light background gives the most reliable camera scanning; inverted or low-contrast colors can fail on older phones.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "examsprint-planner": {
    slug: "examsprint-planner",
    summary:
      "Build deterministic, difficulty-weighted exam revision schedules across subjects and topics, mark completed blocks, reschedule missed days, and export to PDF or CSV.",
    whenToUse:
      "Built for finals or certification prep when balancing several subjects with different exam dates and confidence levels.",
    steps: [
      "Add subjects with exam dates, topics, difficulty (1–5), and current confidence (1–5).",
      "Configure study start date, weekday/weekend hours, and session length (30, 45, 60, or 90 minutes).",
      "Generate the schedule, tick off finished sessions, click Reschedule if you fall behind, or export PDF/CSV.",
    ],
    inputsAndOutputs: [
      "Scheduling logic: Deficit Round-Robin weighted by difficulty, confidence gap, and exam proximity, plus automatic Exam-Eve Final Review slots.",
      "Exports: Printable A4 PDF timetable and CSV schedule.",
    ],
    limitations: [
      "Caps planning horizon at 120 days from the start date; saved plans stay only in window.localStorage in your current browser (use Reset to Sample to clear).",
    ],
    privacyNote:
      "Your study subjects and session completions stay on your device in window.localStorage and can be reset anytime with Reset to Sample.",
  },
  "cgpa-calculator": {
    slug: "cgpa-calculator",
    summary:
      "Combine prior cumulative GPA and completed credits with current or projected semester courses to compute your updated Cumulative GPA on 4.0, 5.0, or 10.0 scales.",
    whenToUse:
      "Use before registration or finals to see how current course grades will move your overall transcript CGPA.",
    steps: [
      "Select grading scale (4.0, 5.0, or 10.0) and optionally enter prior CGPA and completed credits.",
      "Add new or planned courses with credit hours and grade points.",
      "Review updated cumulative GPA, total quality points, and credit totals.",
    ],
    inputsAndOutputs: [
      "Inputs: Grading scale (4.0 / 5.0 / 10.0), optional prior CGPA/credits, and course credit + grade entries.",
      "Output: Weighted Cumulative GPA, total credits, and quality points.",
    ],
    limitations: [
      "Repeat-course grade replacement policies vary by university; verify how your registrar handles retaken courses.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "gpa-calculator": {
    slug: "gpa-calculator",
    summary:
      "Calculate single-semester GPA from course names, credit weights, and letter grades (A+ through F) on a 4.0 scale.",
    whenToUse: "Quickly estimate your end-of-term GPA from current syllabus expectations.",
    steps: [
      "Add or edit courses for the term.",
      "Select each course's credit hours and expected letter grade.",
      "Read semester GPA, total credits, and quality points.",
    ],
    inputsAndOutputs: [
      "Inputs: Term course list with credit hours and A+ through F letter grades.",
      "Outputs: Weighted 4.0 semester GPA, total credits, and total quality points.",
    ],
    limitations: [
      "Institutions that treat A+ as 4.3 instead of 4.0 or exclude pass/fail credits may differ slightly from standard 4.0 weights.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "grade-calculator": {
    slug: "grade-calculator",
    summary:
      "Compute your current weighted course percentage from completed assignments and solve the exact score required on remaining coursework to hit your target grade.",
    whenToUse:
      "Essential before final exams when you want to know exactly what percentage you need on the final to earn an A or B.",
    steps: [
      "Enter completed assignments, quizzes, or midterms with their percentage scores and syllabus weights.",
      "Set your target overall course grade percentage.",
      "Review current weighted average, remaining syllabus weight, and required score on remaining work.",
    ],
    inputsAndOutputs: [
      "Inputs: Completed assessment scores (0–150%) and weights summing <= 100%, plus overall course target %.",
      "Outputs: Current weighted average, remaining weight, and exact score needed on remaining work.",
    ],
    limitations: [
      "If required score on remaining weight exceeds 100%, reaching that target mathematically requires extra credit or grade curving.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "exam-countdown": {
    slug: "exam-countdown",
    summary:
      "Track live days, hours, minutes, and seconds remaining until multiple upcoming exams or project deadlines.",
    whenToUse: "Keep on a study dashboard tab to pace revision blocks across upcoming test dates.",
    steps: [
      "Add one or more exam titles with target dates and times.",
      "Watch live per-second countdown cards sorted by urgency.",
      "Remove completed milestones as exams pass.",
    ],
    inputsAndOutputs: [
      "Inputs: Exam labels and target date/time stamps.",
      "Output: Live per-second countdown timers ordered chronologically.",
    ],
    limitations: [
      "Displays local browser time—confirm exam start times if sitting tests across a different timezone.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "pomodoro-timer": {
    slug: "pomodoro-timer",
    summary:
      "Configurable focus and break interval timer (default 25 min focus / 5 min short break / 15 min long break) with completed session counters and optional Web Audio chime.",
    whenToUse:
      "Helps break long study or coding blocks into structured distraction-free intervals.",
    steps: [
      "Adjust focus, short break, and long break durations if desired.",
      "Press Start to run a focus sprint; pause, skip, or reset anytime.",
      "Track completed Pomodoro intervals across your study session.",
    ],
    inputsAndOutputs: [
      "Inputs: Focus, short break, and long break minute settings.",
      "Behavior: Automatic Focus -> Short Break -> Long Break cycles (every 4th sprint) with optional Web Audio chimes.",
    ],
    limitations: [
      "Audio chimes use Web Audio API synthesis and require tab audio permission or unmuted device speakers.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "scientific-calculator": {
    slug: "scientific-calculator",
    summary:
      "Evaluate mathematical expressions safely using a custom shunting-yard parser (no eval) with DEG/RAD trigonometry, logarithms, factorials, powers, and calculation history.",
    whenToUse:
      "Great for STEM homework, engineering checks, and multi-function expressions containing nested parentheses.",
    steps: [
      "Toggle Degrees (DEG) or Radians (RAD) for trigonometric functions.",
      "Type or tap expressions such as sin(30) + sqrt(144) * log10(1000).",
      "Press Evaluate (=) and review result or tap history entries to reuse them.",
    ],
    inputsAndOutputs: [
      "Input: Arithmetic/scientific math expression and DEG/RAD mode.",
      "Supported functions & operators: +, -, *, /, ^, %, !, pi, e, sin, cos, tan, asin, acos, atan, sqrt, cbrt, abs, ln, log10, exp, floor, ceil, round.",
    ],
    limitations: [
      "Evaluates real-valued scalar expressions only (complex numbers and symbolic algebra belong in Equation Solver).",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "equation-solver": {
    slug: "equation-solver",
    summary:
      "Solve linear equations (ax + b = c), quadratic equations (ax² + bx + c = 0 including complex conjugate roots), and 2×2 linear systems with step-by-step derivations.",
    whenToUse:
      "Useful for checking algebra homework steps, finding parabola roots, or solving simultaneous 2-variable equations.",
    steps: [
      "Select equation mode (Linear, Quadratic, or 2×2 System).",
      "Enter numeric coefficients.",
      "Review exact real or complex solutions along with the step-by-step algebraic solution.",
    ],
    inputsAndOutputs: [
      "Quadratic mode calculates discriminant Δ = b² - 4ac to report two real roots, one repeated root, or a ± bi complex roots.",
      "2×2 system uses determinant Cramer's rule to detect unique, parallel (no solution), or coincident (infinite) systems.",
    ],
    limitations: [
      "Solves degree 1–2 single-variable equations and 2×2 systems; cubic or larger matrices belong in the STEM polynomial/linear-system tools.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "habit-tracker": {
    slug: "habit-tracker",
    summary:
      "Log daily habit completions across a 7-day grid, inspect completion rates and active streaks, and copy or reset your tracker anytime.",
    whenToUse:
      "Helpful for building consistent daily study, reading, exercise, or coding routines without downloading an app.",
    steps: [
      "Add custom habits or toggle completions on the preloaded 7-day study grid.",
      "Review live overall completion rate and per-habit streak counts.",
      "Reset or adjust habits as your routine evolves.",
    ],
    inputsAndOutputs: [
      "Inputs: Custom habit names and daily 7-day checkbox toggles.",
      "Outputs: Per-habit current streak, 7-day completion count, and overall weekly completion percentage.",
    ],
    limitations: [
      "Designed as a focused 7-day grid for quick weekly tracking; export or screenshot logs if tracking multi-month history.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "project-timeline-generator": {
    slug: "project-timeline-generator",
    summary:
      "Convert task lists with start dates, durations, and milestones into a visual timeline chart and exportable milestone summary.",
    whenToUse:
      "Ideal for capstone projects, thesis milestones, or sprint roadmaps that need a clean visual schedule quickly.",
    steps: [
      "Add project tasks with task names, start dates, day durations, and optional owners/milestones.",
      "Inspect the rendered horizontal timeline bars and total span summary.",
      "Copy or export the timeline breakdown.",
    ],
    inputsAndOutputs: [
      "Inputs: Task names, start dates, day durations, and optional owners.",
      "Outputs: Earliest start, latest finish date, total calendar span, visual Gantt bars, and text/CSV export.",
    ],
    limitations: [
      "Calculates calendar day spans rather than regional business-holiday exclusions.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
};
