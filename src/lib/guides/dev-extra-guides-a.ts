import type { ToolGuideMap } from "./types";

const DEV_PRIVACY =
  "Code snippets, secrets, tokens, keys, and network headers run strictly in browser memory (including Web Crypto SubtleCrypto)—nothing is transmitted to IJM servers. Hosted deployments load cookie-free analytics and Google Fonts.";

export const DEV_EXTRA_GUIDES_A: ToolGuideMap = {
  "html-formatter-beautifier": {
    slug: "html-formatter-beautifier",
    summary:
      "Indent minified or tangled HTML markup into readable 2-space nested blocks cleanly inside browser memory.",
    whenToUse:
      "Inspect email templates, scraped DOM fragments, or server-rendered production HTML quickly without opening an IDE.",
    steps: [
      "Paste compact or uneven HTML into HTML Input.",
      "Run formatting to indent container tags while keeping self-closing void elements balanced.",
      "Copy the indented HTML snippet.",
    ],
    inputsAndOutputs: ["Input: Raw HTML markup string.", "Output: 2-space indented HTML snippet."],
    limitations: [
      "Lightweight tag formatter assumes mostly valid paired tags and may alter whitespace inside <pre> or inline text runs if formatting raw page blocks.",
      "Does not sanitize or execute pasted HTML.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "js-ts-beautifier": {
    slug: "js-ts-beautifier",
    summary:
      "Expand single-line or compressed JavaScript and TypeScript code into clean brace-indented lines locally.",
    whenToUse:
      "Useful for reading short minified snippets, webhook handlers, or inline JSON-like JS config objects quickly.",
    steps: [
      "Paste JavaScript or TypeScript code into JavaScript / TypeScript.",
      "Format to insert line breaks and 2-space brace indentation.",
      "Copy the expanded code.",
    ],
    inputsAndOutputs: [
      "Input: JavaScript or TypeScript source snippet.",
      "Output: Brace-indented code output.",
    ],
    limitations: [
      "Heuristic brace-and-semicolon formatter rather than full AST pretty-printer (like Prettier)—complex template literals or minified bundler bundles may retain minor spacing quirks.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "graphql-formatter": {
    slug: "graphql-formatter",
    summary:
      "Pretty-print minified GraphQL queries, mutations, fragments, and SDL type definitions with consistent 2-space brace indentation.",
    whenToUse:
      "Inspect packed GraphQL network request payloads copied from browser DevTools cleanly.",
    steps: [
      "Paste a GraphQL query or schema block into GraphQL Query.",
      "Run formatting and copy the readable indented query.",
    ],
    inputsAndOutputs: [
      "Input: GraphQL query, mutation, or SDL schema text.",
      "Output: Indented GraphQL block.",
    ],
    limitations: [
      "Formats whitespace and braces cleanly without validating field names against a remote introspection schema.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "sql-json-minifier": {
    slug: "sql-json-minifier",
    summary:
      "Collapse extra whitespace and line breaks in SQL queries (stripping comments) or compact JSON payloads down to minimal single-line bytes.",
    whenToUse:
      "Shrink long SQL statements for environment configs or compress JSON API fixtures before embedding them in tests.",
    steps: [
      "Paste code into SQL or JSON and select Language (SQL or JSON).",
      "Inspect original vs minified byte savings and copy the single-line output.",
    ],
    inputsAndOutputs: [
      "Inputs: SQL or JSON text and Language selector.",
      "Outputs: Byte reduction metrics and compact single-line output.",
    ],
    limitations: [
      "SQL minification strips `--` and `/* */` comments; JSON mode strictly parses via JSON.parse so trailing commas fail cleanly.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "json-escape-unescape": {
    slug: "json-escape-unescape",
    summary:
      "Escape raw multi-line prompts, HTML snippets, or stack traces into safe double-quoted JSON string literals—or unescape JSON strings back to readable text.",
    whenToUse:
      'Saves tedious manual `\\n` and `\\"` escaping when pasting multiline SQL, HTML, or prompts into JSON config files or Postman bodies.',
    steps: [
      "Paste raw multiline text or an escaped JSON string into Input.",
      "Pick Escape or Unescape mode.",
      "Copy the converted string.",
    ],
    inputsAndOutputs: [
      "Inputs: String text and Escape/Unescape mode.",
      "Output: Valid escaped JSON string literal or raw unescaped text.",
    ],
    limitations: [
      "Unescape mode expects a valid JSON-escaped string (with or without outer surrounding quotes).",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "regex-pattern-library": {
    slug: "regex-pattern-library",
    summary:
      "Select curated JavaScript RegExp patterns (Email, URL, UUID, ISO Date, SemVer, IPv4, Hex Color, Strong Password) and test live sample values immediately.",
    whenToUse:
      "Grab proven baseline validation patterns and verify edge cases cleanly before pasting into form schemas.",
    steps: [
      "Pick a Regex Recipe from the dropdown.",
      "Enter a Test Value string.",
      "Inspect Match / No Match status, matched substring, and copy the RegExp literal.",
    ],
    inputsAndOutputs: [
      "Inputs: Pattern recipe choice and live test string.",
      "Outputs: Exact RegExp pattern string, pass/fail match status, and capture info.",
    ],
    limitations: [
      "Email and URL recipes are practical form heuristics rather than exhaustive RFC 5322 / WHATWG full parsers.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "glob-pattern-tester": {
    slug: "glob-pattern-tester",
    summary:
      "Test candidate file paths line-by-line against glob wildcard patterns (`*`, `**`, `?`, `{ts,tsx}`) for `.gitignore`, Vite, ESLint, or CI triggers.",
    whenToUse:
      "Verify whether `src/**/*.test.ts` or `dist/**` matches every intended path before pushing workflow YAML changes.",
    steps: [
      "Enter a Glob Pattern.",
      "Paste Candidate File Paths (one per line).",
      "Inspect MATCH / SKIP results across every candidate path.",
    ],
    inputsAndOutputs: [
      "Inputs: Glob pattern and newline file path list.",
      "Outputs: Match count metrics and per-path boolean status table.",
    ],
    limitations: [
      "Covers common single-pattern `*`, `**`, `?`, and brace `{a,b}` syntax rather than full `.gitignore` negation (`!`) ordering across multiple rules.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "semver-comparator": {
    slug: "semver-comparator",
    summary:
      "Compare two Semantic Versioning strings (MAJOR.MINOR.PATCH with optional prerelease tags) and test caret (`^`) and tilde (`~`) npm upgrade compatibility.",
    whenToUse:
      "Check quickly whether bumping a dependency from `2.4.1` to `2.10.0` falls inside an existing `^2.4.0` range.",
    steps: [
      "Enter Version A and Version B (leading `v` handled cleanly).",
      "Inspect comparison verdict (`<`, `=`, `>`), major/minor/patch breakdown, and caret/tilde compatibility.",
    ],
    inputsAndOutputs: [
      "Inputs: Version A and Version B SemVer strings.",
      "Outputs: Ordering result, component delta, and npm `^`/`~` range compatibility matrix.",
    ],
    limitations: [
      "Follows core SemVer 2.0.0 numeric major.minor.patch ordering; complex multi-hyphen build metadata suffixes are ignored during precedence checks.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "curl-to-fetch-python": {
    slug: "curl-to-fetch-python",
    summary:
      "Translate copied `curl` CLI commands (with `-X` method, `-H` headers, and `-d`/`--data` JSON bodies) into clean TypeScript `fetch()` and Python `requests` snippets.",
    whenToUse:
      "Saves tedious header reformatting when porting API docs examples straight into Node, React, or Python scripts.",
    steps: [
      "Paste a `curl ...` shell snippet into cURL Command.",
      "Run conversion and copy either the TypeScript `fetch()` or Python `requests` block.",
    ],
    inputsAndOutputs: [
      "Input: `curl` shell command string (multi-line backslashes supported).",
      "Outputs: Equivalent JavaScript/TS `fetch()` and Python `requests` snippets.",
    ],
    limitations: [
      "Handles standard `-X`, `-H`, `-d/--data/--data-raw`, and URL flags; exotic flags like `-F` multipart files, mTLS client certs, or cookie jars require manual extension.",
      "Strip real bearer keys before committing generated code.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "http-snippet-generator": {
    slug: "http-snippet-generator",
    summary:
      "Configure HTTP Method, Endpoint URL, and optional Bearer token once to export synchronized cURL, Node `fetch()`, and Go `net/http` client snippets.",
    whenToUse:
      "Handy when documenting quickstart API snippets for internal dev portals across multiple backend stacks.",
    steps: [
      "Select HTTP Method, enter Endpoint URL, and add an optional Bearer Token placeholder.",
      "Copy the ready-to-run cURL, Fetch, or Go client code.",
    ],
    inputsAndOutputs: [
      "Inputs: HTTP verb, URL, and optional auth token.",
      "Output: Multi-language request code block.",
    ],
    limitations: [
      "Generates baseline GET/POST/PUT/PATCH/DELETE scaffolds without custom multi-field request bodies or retry logic.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "security-headers-auditor": {
    slug: "security-headers-auditor",
    summary:
      "Inspect pasted HTTP response headers for `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.",
    whenToUse:
      "Quick deployment sanity check using copied `curl -I` output before production launches.",
    steps: [
      "Paste raw HTTP response headers from DevTools or `curl -I`.",
      "Review present vs missing security headers, score summary, and remediation hints.",
    ],
    inputsAndOutputs: [
      "Input: Multiline `Header: value` response block.",
      "Outputs: Security header checklist table and pass/missing count.",
    ],
    limitations: [
      "Audits static pasted header presence and baseline directives rather than fetching live URLs or testing full runtime CSP bypass vectors.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "csp-policy-builder": {
    slug: "csp-policy-builder",
    summary:
      "Assemble a strict `Content-Security-Policy` header value across `script-src`, `style-src`, `img-src`, `connect-src`, and `frame-ancestors 'none'` directives.",
    whenToUse:
      "Craft cleaner baseline CSP policies for Nginx, Cloudflare, or Express middleware without typos in semicolon syntax.",
    steps: [
      "Adjust sources for `script-src`, `style-src`, `img-src`, `connect-src`, and frame ancestors.",
      "Copy the single-line header string or JSON/Nginx config snippet.",
    ],
    inputsAndOutputs: [
      "Inputs: Directive allowlists and frame-ancestors toggle.",
      "Output: Formatted `Content-Security-Policy` header string plus unsafe-directive warnings.",
    ],
    limitations: [
      "Deploy initially with `Content-Security-Policy-Report-Only` in production to confirm third-party analytics, fonts, or payment embeds aren't blocked.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "cors-header-generator": {
    slug: "cors-header-generator",
    summary:
      "Generate explicit `Access-Control-Allow-*` CORS response headers and copyable Express/Nginx configuration blocks.",
    whenToUse:
      "Set up cross-origin API rules safely while catching the invalid wildcard `*` + `Allow-Credentials: true` browser pitfall.",
    steps: [
      "Enter Allowed Origin, HTTP Methods, Allowed Headers, and toggle Allow Credentials.",
      "Copy generated headers or Express/Nginx middleware snippets.",
    ],
    inputsAndOutputs: [
      "Inputs: Origin URI, methods list, header names, and credentials boolean.",
      "Output: Raw CORS headers plus Express/Nginx config snippets.",
    ],
    limitations: [
      "Flags invalid `*` origin paired with credentials automatically; multi-origin setups require dynamic server origin allowlist reflection rather than comma-separated origins.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "robots-txt-builder-tester": {
    slug: "robots-txt-builder-tester",
    summary:
      "Generate a clean `robots.txt` file with Disallow rules and Sitemap URL, and test locally whether a given URL path is allowed or blocked.",
    whenToUse:
      "Prevent staging admin paths from getting indexed while keeping public pages and XML sitemaps crawlable cleanly.",
    steps: [
      "List Disallow Paths (one per line) and enter your Sitemap URL.",
      "Type a Test Path (e.g., `/admin/login` or `/tools`) to verify Allow/Disallow behavior.",
      "Copy or download `robots.txt`.",
    ],
    inputsAndOutputs: [
      "Inputs: Disallow rules, sitemap URL, and test URL path.",
      "Outputs: Path match test result and downloadable `robots.txt` file.",
    ],
    limitations: [
      "`robots.txt` governs cooperative crawler access only—never use it to hide confidential endpoints that lack real authentication.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "sitemap-xml-generator": {
    slug: "sitemap-xml-generator",
    summary:
      "Build a standards-compliant XML Sitemap (`sitemap.xml`) from a newline list of canonical URLs with `changefreq` and `<priority>` elements.",
    whenToUse:
      "Quickly bootstrap or update static XML sitemaps for documentation hubs, marketing microsites, or portfolio sites.",
    steps: [
      "Paste full canonical URLs (`https://...`) one per line.",
      "Select Change Frequency.",
      "Copy or download the escaped `sitemap.xml` output.",
    ],
    inputsAndOutputs: [
      "Inputs: List of URLs and changefreq selector.",
      "Outputs: URL count metric and valid escaped `sitemap.xml` download.",
    ],
    limitations: [
      "Single sitemap file format—sites exceeding 50,000 URLs or 50 MB require sharded sitemap index files.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "nginx-apache-redirect-rules": {
    slug: "nginx-apache-redirect-rules",
    summary:
      "Convert pairs of `oldPath, newPath` URL migrations into copy-ready permanent HTTP 301 Nginx `rewrite` and Apache `.htaccess` `Redirect 301` rules.",
    whenToUse:
      "Speeds up site-migration redirect mapping without writing repetitive server blocks by hand.",
    steps: [
      "Enter comma-separated `oldPath, newPath` pairs (one per line).",
      "Copy either the Nginx config block or Apache `.htaccess` rules.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line `old, new` path pairs.",
      "Output: Ready-to-paste Nginx and Apache 301 rules.",
    ],
    limitations: [
      "Generates literal path redirects—query-string matching or regex capture groups need custom server rules.",
      "Test on staging before reloading production web servers.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "gitignore-template-generator": {
    slug: "gitignore-template-generator",
    summary:
      "Assemble a tailored `.gitignore` covering Node.js/Vite/TypeScript, Python/venv, macOS/Windows OS junk, and `.env`/private-key secret patterns.",
    whenToUse:
      "Initialize clean repositories on day one so `node_modules`, `.DS_Store`, and `.env` secrets never sneak into early Git commits.",
    steps: [
      "Toggle relevant stack checkboxes (Node/TS, Python, macOS/Windows, Secrets).",
      "Copy or download the merged `.gitignore` file.",
    ],
    inputsAndOutputs: [
      "Inputs: Stack toggle checkboxes.",
      "Output: Deduplicated `.gitignore` file text and download.",
    ],
    limitations: [
      "`.gitignore` only skips untracked files—files already committed to Git must be untracked via `git rm --cached`.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "dockerfile-template-generator": {
    slug: "dockerfile-template-generator",
    summary:
      "Generate hardened multi-stage `Dockerfile` templates for Node.js, Python, or static Vite/Nginx builds complete with clean layer caching and non-root execution.",
    whenToUse:
      "Great starting point when containerizing side projects or microservices with smaller final image footprints.",
    steps: [
      "Select Runtime Stack (Node.js, Python, or Static Site) and Exposed Port.",
      "Copy or download the generated `Dockerfile` and adapt exact build/entry commands to your repo.",
    ],
    inputsAndOutputs: [
      "Inputs: Runtime stack choice and listening port number.",
      "Output: Multi-stage `Dockerfile` starter snippet.",
    ],
    limitations: [
      "Provides generalized template recipes—verify native OS build dependencies, lockfile tool (`npm` vs `pnpm`), and Node/Python base image tags for your app.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "open-source-license-generator": {
    slug: "open-source-license-generator",
    summary:
      "Generate a clean MIT, ISC, or BSD-3-Clause open-source `LICENSE` text pre-filled with your copyright holder name and year.",
    whenToUse:
      "Add standard permissive open-source licensing cleanly when publishing new GitHub repos or npm packages.",
    steps: [
      "Pick License Type (MIT, ISC, or BSD-3-Clause).",
      "Enter Copyright Holder and Year, then download or copy the `LICENSE` text.",
    ],
    inputsAndOutputs: [
      "Inputs: License selection, author/org name, and year.",
      "Output: Standard open-source `LICENSE` text ready to save at repository root.",
    ],
    limitations: [
      "Templates standard permissive OSI-style license texts—selecting the right license for commercial patents or copyleft obligations is not legal advice.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "conventional-commit-builder": {
    slug: "conventional-commit-builder",
    summary:
      "Format Conventional Commits v1.0.0 commit messages (`feat`, `fix`, `refactor`, `docs`, `perf`, `test`) with optional scope and `BREAKING CHANGE` notation.",
    whenToUse:
      "Ensure commit titles follow team semantic-release and automated changelog conventions effortlessly.",
    steps: [
      "Choose Commit Type, optional Scope (e.g., `ui`, `pdf`), Short Imperative Summary, and toggle Breaking Change if applicable.",
      "Copy the formatted header and optional breaking footer.",
    ],
    inputsAndOutputs: [
      "Inputs: Commit metadata fields and breaking toggle.",
      "Output: Conventional Commit message string with character-length check (<=72 chars).",
    ],
    limitations: [
      "Formats message text for manual `git commit` or PR titles without running local Git hooks directly.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "package-json-sorter": {
    slug: "package-json-sorter",
    summary:
      "Alphabetize `dependencies`, `devDependencies`, `peerDependencies`, and optionally `scripts` keys inside any `package.json` cleanly.",
    whenToUse:
      "Keep monorepo manifests tidy and reduce merge conflicts when multiple developers install packages in parallel.",
    steps: [
      "Paste `package.json` content into package.json Content.",
      "Run the sorter and copy the clean 2-space indented JSON.",
    ],
    inputsAndOutputs: [
      "Input: Valid `package.json` text.",
      "Output: Sorted `package.json` preserving all version constraints and top-level metadata.",
    ],
    limitations: ["Valid JSON only; preserves existing dependency semver strings unchanged."],
    privacyNote: DEV_PRIVACY,
  },
  "tailwind-class-sorter-deduper": {
    slug: "tailwind-class-sorter-deduper",
    summary:
      "Strip duplicate Tailwind utility tokens and group remaining classes logically from layout -> spacing -> typography -> colors.",
    whenToUse:
      "Clean up sprawling `className` strings copied from UI prototypes or iterated components.",
    steps: [
      "Paste space-separated Tailwind classes into Class String.",
      "Inspect removed duplicates and copy the organized class string.",
    ],
    inputsAndOutputs: [
      "Input: Utility class string.",
      "Outputs: Duplicate removal count and sorted class string.",
    ],
    limitations: [
      "Uses bucket-based heuristic ordering rather than full `prettier-plugin-tailwindcss` AST/theme config inspection, and preserves arbitrary `[...]` variants.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "code-string-escaper": {
    slug: "code-string-escaper",
    summary:
      "Escape raw multi-line text into properly quoted literals for JavaScript/JSON, Python, Go, SQL single-quoted strings, CSV cells, and POSIX Shell.",
    whenToUse:
      "Paste HTML fixtures, regexes, or SQL templates straight into source code without chasing broken quote escapes.",
    steps: [
      "Paste raw text into Raw Text.",
      "Run escaping to view safe literal output formatted across six target languages simultaneously.",
    ],
    inputsAndOutputs: [
      "Input: Raw multiline text string.",
      "Output: Escaped string literals for JS/JSON, Python, Go, SQL, CSV, and Bash/Shell.",
    ],
    limitations: [
      "Verify Shell single-quoted literals when mixing environment variable expansion, since single quotes intentionally prevent `$VAR` interpolation.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "ascii-unicode-escape-codec": {
    slug: "ascii-unicode-escape-codec",
    summary:
      "Convert non-ASCII characters to JavaScript/JSON `\\uXXXX` / ES6 `\\u{XXXXX}` escapes or decode escaped sequences back into readable UTF-8 glyphs.",
    whenToUse:
      "Debug legacy ASCII-only config parsers, localization bundles, or JSON API payloads containing Unicode escapes.",
    steps: [
      "Paste Unicode text or `\\u...` escaped sequences into Input.",
      "Pick Encode or Decode mode and copy the result.",
    ],
    inputsAndOutputs: [
      "Inputs: String text and Encode/Decode mode.",
      "Output: Escaped ASCII representation or decoded Unicode text.",
    ],
    limitations: [
      "Encodes astral characters (emoji > U+FFFF) using ES6 `\\u{...}` or UTF-16 surrogate pairs depending on downstream target compatibility.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "base32-codec": {
    slug: "base32-codec",
    summary:
      "Encode UTF-8 text into RFC 4648 Base32 (`A–Z`, `2–7`) or decode Base32 authenticator secrets and identifiers back to plain UTF-8 bytes locally.",
    whenToUse:
      "Helpful when preparing manual 2FA/TOTP secrets or debugging case-insensitive binary encodings.",
    steps: [
      "Paste plain text or a Base32 string into Input.",
      "Select Encode or Decode and copy the output.",
    ],
    inputsAndOutputs: [
      "Inputs: Text or Base32 string and Encode/Decode action.",
      "Output: Converted Base32 or decoded UTF-8 string.",
    ],
    limitations: [
      "Decode mode strips optional spaces and `=` padding cleanly, rejecting characters outside the standard RFC 4648 A–Z / 2–7 alphabet.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "base58-codec": {
    slug: "base58-codec",
    summary:
      "Encode UTF-8 payloads using Bitcoin/IPFS Base58 alphabet (omitting `0`, `O`, `I`, and `l` to eliminate visual confusion) or decode Base58 back to text.",
    whenToUse:
      "Inspect human-readable token formats, short IDs, or IPFS/cryptocurrency-style Base58 strings locally.",
    steps: [
      "Paste text or a Base58 string into Input.",
      "Pick Encode or Decode and review the result.",
    ],
    inputsAndOutputs: [
      "Inputs: Input string and Encode/Decode action.",
      "Output: Base58-encoded string or decoded UTF-8 text.",
    ],
    limitations: [
      "Implements raw Base58 byte encoding (preserving leading zero bytes as `1`), not Base58Check double-SHA256 checksum validation.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "punycode-idn-converter": {
    slug: "punycode-idn-converter",
    summary:
      "Convert internationalized Unicode domain names (such as `münchen.de` or accented subdomains) into ASCII-compatible `xn--` Punycode using the browser URL parser.",
    whenToUse:
      "Needed when configuring DNS A/CNAME records, SSL SAN certificates, or checking spoofed lookalike domains.",
    steps: [
      "Enter a Unicode domain name or hostname into Domain Name.",
      "Inspect ASCII `xn--` Punycode host label alongside normalized host details.",
    ],
    inputsAndOutputs: [
      "Input: Domain name string.",
      "Outputs: ASCII Punycode hostname (`xn--...`) and normalized label check.",
    ],
    limitations: [
      "Uses the browser's WHATWG `new URL()` UTS #46 IDNA resolver; decoding `xn--` back to Unicode displays cleanly in URL UIs where supported by the browser.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "hmac-signature-verifier": {
    slug: "hmac-signature-verifier",
    summary:
      "Compute real Web Crypto HMAC-SHA256 signatures from a message payload and shared secret, and compare against an expected hex signature using constant-time checking.",
    whenToUse:
      "Debug webhook authentication headers locally without pasting API signing secrets onto external servers.",
    steps: [
      "Paste Message / Webhook Payload and Shared Secret Key.",
      "Optionally paste an Expected Hex Signature to run an exact verification match.",
      "Inspect Hex and Base64 HMAC-SHA256 digests.",
    ],
    inputsAndOutputs: [
      "Inputs: Message payload, secret key, and optional expected hex signature.",
      "Outputs: Hex & Base64 HMAC-SHA256 outputs plus PASS/MISMATCH verdict.",
    ],
    limitations: [
      "Always verify HMAC signatures server-side in production using constant-time byte comparison (`crypto.timingSafeEqual`).",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "aes-gcm-encrypt-decrypt": {
    slug: "aes-gcm-encrypt-decrypt",
    summary:
      "Encrypt or decrypt text locally with Web Crypto AES-256-GCM authenticated encryption backed by random 16-byte salt, 12-byte IV, and 100,000-iteration PBKDF2-SHA256 key derivation.",
    whenToUse:
      "Protect sensitive backup snippets or private notes locally before storing them in plain-text files or chat drafts.",
    steps: [
      "Paste plaintext (to Encrypt) or an `ijm:v1:...` payload (to Decrypt) along with a strong Passphrase.",
      "Select Encrypt or Decrypt.",
      "Copy the authenticated ciphertext or recovered plaintext.",
    ],
    inputsAndOutputs: [
      "Inputs: Text or `ijm:v1:...` blob, passphrase, and Encrypt/Decrypt mode.",
      "Output: Versioned self-contained AES-256-GCM payload or decrypted plaintext.",
    ],
    limitations: [
      "Custom `ijm:v1:<salt>.<iv>.<ciphertext>` envelope format requires this tool (or matching PBKDF2-SHA256 100k + AES-256-GCM parameters) to decrypt—forgetting your passphrase renders data unrecoverable.",
      "Never reuse weak passwords for high-value secrets.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "pbkdf2-key-deriver": {
    slug: "pbkdf2-key-deriver",
    summary:
      "Derive a deterministic 256-bit cryptographic key from any password, salt string, and iteration count via Web Crypto PBKDF2-HMAC-SHA256.",
    whenToUse:
      "Test deterministic key derivation vectors for security engineering exercises or client-side key-wrapping specs.",
    steps: [
      "Enter Password, Salt String, and Iterations (e.g., 100,000).",
      "Run key derivation to inspect Hex and Base64 256-bit derived key material.",
    ],
    inputsAndOutputs: [
      "Inputs: Password, salt string, and integer iteration count.",
      "Outputs: 256-bit derived key in Hex and Base64 encodings.",
    ],
    limitations: [
      "Very high iteration counts (>1,000,000) pause the UI momentarily during browser execution; production user-password storage should prefer Argon2id or bcrypt server-side.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "ulid-generator-decoder": {
    slug: "ulid-generator-decoder",
    summary:
      "Generate lexicographically sortable 26-character Crockford Base32 ULIDs using Web Crypto randomness, or decode any ULID's first 10 chars into its exact UTC millisecond timestamp.",
    whenToUse:
      "Great for primary database IDs that remain K-sortable by creation time while inspecting event timestamps straight from log IDs.",
    steps: [
      "Choose Generate Count (1–50), or paste an existing 26-char ULID to decode.",
      "Inspect newly generated ULIDs or decoded UTC ISO timestamp and age.",
    ],
    inputsAndOutputs: [
      "Inputs: Batch count or existing ULID string.",
      "Outputs: Generated ULID list or decoded millisecond UTC ISO timestamp.",
    ],
    limitations: [
      "Batch ULIDs created inside the same millisecond use fresh random 80-bit suffixes rather than strict monotonic +1 incrementing.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "nanoid-batch-generator": {
    slug: "nanoid-batch-generator",
    summary:
      "Generate batches of compact URL-safe (`A–Z`, `a–z`, `0–9`, `_`, `-`) NanoID strings with unbiased Web Crypto rejection sampling.",
    whenToUse:
      "Create collision-resistant short link slugs, invite keys, or client-side record IDs cleanly.",
    steps: [
      "Set ID Length (e.g., 21 characters) and batch Count.",
      "Copy the generated URL-safe NanoID list.",
    ],
    inputsAndOutputs: [
      "Inputs: Desired character length and batch count.",
      "Outputs: NanoID strings plus estimated collision entropy bits (~6 bits/char).",
    ],
    limitations: [
      "Shorter IDs (<12 chars) carry drastically higher birthday-paradox collision risk at scale—keep >=21 chars for public global uniqueness.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "uuid-inspector-v7": {
    slug: "uuid-inspector-v7",
    summary:
      "Generate RFC 9562 time-ordered UUID v7 identifiers (48-bit Unix millisecond prefix + Web Crypto random bits) or inspect version, RFC variant, and embedded timestamps of existing UUIDs.",
    whenToUse:
      "Adopted for B-tree database primary keys (PostgreSQL/MySQL) to prevent random UUIDv4 index fragmentation while inspecting embedded timestamps.",
    steps: [
      "Leave the input blank to generate fresh UUID v7s, or paste an existing UUID to inspect.",
      "Read parsed version (v1–v7), RFC 4122 variant, and UTC timestamp (for v7).",
    ],
    inputsAndOutputs: [
      "Input: Optional UUID string.",
      "Outputs: Generated UUID v7 or inspected version, variant, and millisecond timestamp.",
    ],
    limitations: [
      "UUID v1 Gregorian 100-ns timestamps decode differently from v7 Unix ms timestamps—timestamp readout focuses on modern UUID v7.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "crc32-adler32-calculator": {
    slug: "crc32-adler32-calculator",
    summary:
      "Compute standard IEEE 802.3 CRC32 (used by ZIP, PNG, Ethernet) and zlib Adler-32 checksums in hex and unsigned integer formats for any UTF-8 text.",
    whenToUse:
      "Verify lightweight non-cryptographic data corruption checks in file headers or protocol debugging.",
    steps: [
      "Paste text into Input Text.",
      "Inspect CRC32 and Adler-32 hexadecimal and decimal checksums.",
    ],
    inputsAndOutputs: [
      "Input: UTF-8 string.",
      "Outputs: Hexadecimal and unsigned 32-bit decimal values for CRC32 and Adler-32.",
    ],
    limitations: [
      "CRC32 and Adler-32 detect accidental transmission bit errors only—they offer zero cryptographic tamper resistance (use SHA-256 or HMAC for security).",
    ],
    privacyNote: DEV_PRIVACY,
  },
};
