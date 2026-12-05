import type { ToolGuideMap } from "./types";

const DEV_PRIVACY =
  "Security tokens, keys, certificates, OpenAPI schemas, and network payloads are parsed strictly inside browser memory—nothing is logged or uploaded to IJM servers. Hosted deployments load cookie-free analytics and Google Fonts.";

export const DEV_EXTRA_GUIDES_B: ToolGuideMap = {
  "bcrypt-hash-inspector": {
    slug: "bcrypt-hash-inspector",
    summary:
      "Decode `$2a$`, `$2b$`, and `$2y$` bcrypt modular crypt strings to inspect algorithm version, cost factor, work rounds (`2^cost`), 22-char salt, and 31-char checksum.",
    whenToUse:
      "Verify during security audits that production password hashes use modern cost factors (>=10–12) without writing Node scripts.",
    steps: [
      "Paste a 60-character bcrypt hash string into Bcrypt Hash String.",
      "Inspect parsed version prefix, numeric cost factor, total Blowfish rounds, salt segment, and hash digest length.",
    ],
    inputsAndOutputs: [
      "Input: Standard 60-character `$2a$`/`$2b$`/`$2y$` bcrypt hash.",
      "Outputs: Structural validation check, version, cost factor, round count, salt, and checksum.",
    ],
    limitations: [
      "Performs read-only hash structure inspection rather than cracking or verifying plaintext passwords against a hash.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "pem-certificate-inspector": {
    slug: "pem-certificate-inspector",
    summary:
      "Inspect PEM armored headers (`CERTIFICATE`, `PUBLIC KEY`, `PRIVATE KEY`, `CSR`), decode Base64 DER byte length, and compute the exact SHA-256 SPKI/DER fingerprint locally.",
    whenToUse:
      "Compare TLS certificate or public-key SHA-256 thumbprints across load balancers without risking key exposure on third-party sites.",
    steps: [
      "Paste a PEM block beginning with `-----BEGIN ...-----` into PEM Block.",
      "Inspect detected block label, DER byte size, and SHA-256 hex/Base64 fingerprint.",
    ],
    inputsAndOutputs: [
      "Input: PEM-encoded certificate or key text.",
      "Outputs: Block type label, decoded DER byte length, and SHA-256 fingerprint.",
    ],
    limitations: [
      "Inspects binary DER container size and SHA-256 thumbprint without running a full ASN.1 X.509 parser for subject CN, SANs, or expiration dates.",
      "Avoid pasting production private keys onto untrusted public computers.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "ssh-config-builder": {
    slug: "ssh-config-builder",
    summary:
      "Generate hardened OpenSSH `~/.ssh/config` host blocks including Host alias, Hostname/IP, User, Port, IdentityFile, and `IdentitiesOnly yes` defaults.",
    whenToUse:
      "Avoid mistyping multi-account GitHub or bastion `ssh` flags by organizing hosts cleanly in `~/.ssh/config`.",
    steps: [
      "Enter Host Alias, Hostname / IP, SSH User, Port, and IdentityFile path.",
      "Copy the generated config block into `~/.ssh/config` (remember `chmod 600 ~/.ssh/config`).",
    ],
    inputsAndOutputs: [
      "Inputs: Hostname, user, port, and key file path.",
      "Output: Ready-to-append OpenSSH config stanza.",
    ],
    limitations: [
      "Emits client configuration text only—verify matching private key permissions (`0600`) and firewall rules on the remote host.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "totp-2fa-generator": {
    slug: "totp-2fa-generator",
    summary:
      "Compute live RFC 6238 HMAC-SHA1 6-digit Time-Based One-Time Passwords (`30s` time step) directly from a Base32 shared secret via Web Crypto.",
    whenToUse:
      "Useful when testing 2FA QR implementations during local authentication development without scanning codes on your personal phone.",
    steps: [
      "Paste your test Base32 Secret Key (spaces allowed).",
      "Read the current 6-digit TOTP code, remaining seconds in the 30-second window, and next window code.",
    ],
    inputsAndOutputs: [
      "Input: Base32 TOTP secret key.",
      "Outputs: Current 6-digit code, next-step code, and Unix time counter.",
    ],
    limitations: [
      "Assumes standard SHA-1, 6-digit, 30-second RFC 6238 parameters and depends on accurate device system clock time.",
      "Use test secrets only in shared environments; store real account 2FA seeds inside dedicated password managers.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "otpauth-qr-builder": {
    slug: "otpauth-qr-builder",
    summary:
      "Assemble standards-compliant `otpauth://totp/...` provisioning URIs and scannable SVG QR codes for Google Authenticator, 1Password, and Authy.",
    whenToUse:
      "Debug authenticator app onboarding layouts or verify URI encoding of Issuer and Account labels locally.",
    steps: [
      "Enter Issuer (App Name), Account Email, and Base32 Secret.",
      "Inspect the URL-encoded `otpauth://` string and scan the preview SVG QR code.",
    ],
    inputsAndOutputs: [
      "Inputs: App issuer, user email/label, and Base32 secret.",
      "Outputs: Provisioning URI string and vector SVG QR image.",
    ],
    limitations: [
      "Targets standard SHA1 / 6-digit / 30s TOTP (`otpauth://totp`); legacy HOTP counters or custom digits require manual query parameter edits.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "sri-integrity-hash-generator": {
    slug: "sri-integrity-hash-generator",
    summary:
      "Compute Web Crypto `sha384-...` (plus SHA-256 and SHA-512) Base64 integrity hashes and ready-to-paste `<script>` / `<link>` SRI attributes from pasted JS or CSS.",
    whenToUse:
      "Lock third-party CDN stylesheets or vendor scripts against silent supply-chain tampering.",
    steps: [
      "Paste the exact minified JS or CSS asset body into Script or Stylesheet Content.",
      'Copy the generated `integrity="sha384-..." crossorigin="anonymous"` attribute.',
    ],
    inputsAndOutputs: [
      "Input: Exact JS or CSS source text.",
      "Outputs: SHA-256, SHA-384, and SHA-512 SRI integrity strings.",
    ],
    limitations: [
      "Hashes the exact pasted UTF-8 string—even a trailing newline difference on the CDN file breaks SRI matching, so copy exact served bytes.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "basic-bearer-auth-builder": {
    slug: "basic-bearer-auth-builder",
    summary:
      "Encode `username:password` pairs into UTF-8-safe HTTP `Authorization: Basic ...` headers or generate ready `Authorization: Bearer ...` header lines locally.",
    whenToUse:
      "Quickly compose HTTP test headers for Postman, cURL, or staging microservices without third-party encoder sites.",
    steps: [
      "Enter Username and Password / API Secret.",
      "Copy the formatted `Authorization: Basic ...` and `Authorization: Bearer ...` header lines.",
    ],
    inputsAndOutputs: [
      "Inputs: Username and secret/token string.",
      "Output: Ready HTTP `Authorization` header examples.",
    ],
    limitations: [
      "Basic Auth encodes credentials with Base64 (zero encryption)—always transmit exclusively over TLS/HTTPS in real environments.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "jwt-hs256-test-signer": {
    slug: "jwt-hs256-test-signer",
    summary:
      "Sign JSON claims locally with HMAC-SHA256 via Web Crypto SubtleCrypto to generate verifiable HS256 JWT tokens for local API and middleware testing.",
    whenToUse:
      "Mint short-lived local test JWTs when mocking auth middleware in unit/integration environments without spinning up an identity provider.",
    steps: [
      "Edit JWT Claims JSON (e.g., `sub`, `role`, `exp`).",
      "Provide a test HS256 Signing Secret.",
      "Copy the signed `header.payload.signature` JWT.",
    ],
    inputsAndOutputs: [
      "Inputs: JSON claims object and symmetric HS256 secret string.",
      "Output: Base64URL-encoded signed HS256 JWT.",
    ],
    limitations: [
      "Supports symmetric HS256 test tokens only—never hardcode or reuse production signing secrets inside client browsers.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "diceware-passphrase-generator": {
    slug: "diceware-passphrase-generator",
    summary:
      "Assemble memorable multi-word passphrases (4–10 words) selected with unbiased `crypto.getRandomValues()` from an embedded EFF-style wordlist.",
    whenToUse:
      "Create master vault passphrases or Wi-Fi keys that are easy to type accurately while maintaining strong combinatorial entropy.",
    steps: [
      "Choose Word Count (4–10) and Separator character.",
      "Review generated passphrase and copy safely.",
    ],
    inputsAndOutputs: [
      "Inputs: Word count and separator character.",
      "Outputs: Generated multi-word passphrase and approximate wordlist entropy bits.",
    ],
    limitations: [
      "Entropy scales with the embedded wordlist size (~8–11 bits/word)—choose 6+ words for critical master passwords.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "random-hex-key-generator": {
    slug: "random-hex-key-generator",
    summary:
      "Generate 16-byte (128-bit), 32-byte (256-bit), or 64-byte (512-bit) cryptographic keys via `crypto.getRandomValues()`, output simultaneously in Hex, Base64, and Base64URL.",
    whenToUse:
      "Mint strong JWT secrets, webhook signing keys, or `SESSION_SECRET` `.env` values locally without running OpenSSL.",
    steps: [
      "Choose Key Size (bytes): 16, 32, or 64.",
      "Copy whichever encoding format (Hex, Base64, or Base64URL) your runtime config expects.",
    ],
    inputsAndOutputs: [
      "Input: Byte length selector.",
      "Outputs: Identical Web Crypto random bytes formatted as Hex, Base64, and Base64URL.",
    ],
    limitations: [
      "Uses browser CSPRNG (`crypto.getRandomValues`); keys are ephemeral and never saved after closing the tab.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "systemd-cron-converter": {
    slug: "systemd-cron-converter",
    summary:
      "Translate 5-field Linux crontab schedules (`min hour dom mon dow`) into clean systemd timer `OnCalendar=` expressions alongside preset templates.",
    whenToUse:
      "Migrate legacy `/etc/crontab` backup jobs onto modern Linux `systemd.timer` units cleanly.",
    steps: [
      "Enter a 5-field Cron Expression (e.g., `*/15 * * * 1-5`).",
      "Inspect the translated `OnCalendar=` syntax and `.timer` unit snippet.",
    ],
    inputsAndOutputs: [
      "Input: Standard 5-field cron schedule string.",
      "Output: Equivalent systemd `OnCalendar=` rule and timer configuration example.",
    ],
    limitations: [
      "Complex non-standard cron combinations (like `L`, `W`, `#` Quartz extensions or mixed step+list ranges) require checking via `systemd-analyze calendar` on your target host.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "env-secret-entropy-checker": {
    slug: "env-secret-entropy-checker",
    summary:
      "Measure length, character-pool diversity, and Shannon entropy bits on API keys, JWT secrets, or `.env` passwords locally without transmitting secrets.",
    whenToUse:
      "Check whether an auto-generated or human-chosen signing secret has sufficient randomness (>128 total Shannon bits).",
    steps: [
      "Paste a test Token or Secret to Evaluate.",
      "Review total character length, Shannon entropy per character, total bits, and diversity checks.",
    ],
    inputsAndOutputs: [
      "Input: Token or password string.",
      "Outputs: Shannon entropy metrics, character class diversity, and strength rating.",
    ],
    limitations: [
      "Shannon entropy evaluates character distribution inside the string—it cannot detect dictionary words or leaked passwords found in breach corpora.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "url-parser-builder": {
    slug: "url-parser-builder",
    summary:
      "Decompose any `http://` or `https://` URL using the browser WHATWG URL parser into protocol, hostname, port, pathname, hash, and a decoded query parameter table.",
    whenToUse:
      "Debug messy OAuth callbacks, nested redirect URLs, or UTM-packed marketing links quickly.",
    steps: [
      "Paste a Full URL into the input field.",
      "Inspect component breakdown cards and the decoded `key -> value` query parameter table.",
    ],
    inputsAndOutputs: [
      "Input: Full URL string including scheme.",
      "Outputs: Structured URL components and decoded query parameter table.",
    ],
    limitations: [
      "Requires a scheme (like `https://`) for strict WHATWG `new URL()` parsing; relative paths fail cleanly with guidance.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "ipv4-subnet-cidr-calculator": {
    slug: "ipv4-subnet-cidr-calculator",
    summary:
      "Compute network ID, broadcast address, subnet mask, wildcard mask, usable host IP range, and total/usable host counts for any IPv4 CIDR block (`/0`–`/32`).",
    whenToUse:
      "Essential when carving AWS VPC subnets, Kubernetes pod CIDRs, or firewall ACL rules accurately.",
    steps: [
      "Enter an IPv4 CIDR block (e.g., `192.168.1.42/24`).",
      "Review Network, Broadcast, Mask, Wildcard, First/Last Usable IP, and RFC 1918 private-range check.",
    ],
    inputsAndOutputs: [
      "Input: Dotted-quad IPv4 address + `/prefix` (`0–32`).",
      "Outputs: Subnet metrics table and binary/mask breakdown.",
    ],
    limitations: [
      "`/31` point-to-point RFC 3021 links and `/32` single-host routes report 2 and 1 addresses respectively; IPv4 only.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "ipv6-expand-compress": {
    slug: "ipv6-expand-compress",
    summary:
      "Expand shorthand `::` IPv6 addresses into full 8-group 32-hex-nibble notation and compute canonical RFC 5952 compressed form simultaneously.",
    whenToUse:
      "Verify firewall logs, DNS AAAA records, or normalized IPv6 string comparisons in ACL tests.",
    steps: [
      "Enter any valid IPv6 address (abbreviated or expanded).",
      "Inspect full 32-nibble expanded address, canonical RFC 5952 compressed address, and address scope (Loopback, Link-Local, Global, etc.).",
    ],
    inputsAndOutputs: [
      "Input: IPv6 address string.",
      "Outputs: Fully zero-padded IPv6, RFC 5952 canonical short form, and 128-bit integer/scope note.",
    ],
    limitations: [
      "Supports standard colon-hex IPv6 syntax; zone IDs (`%eth0`) or embedded IPv4-mapped dotted suffixes (`::ffff:192.0.2.1`) should be entered cleanly without interface names.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "ip-integer-hex-converter": {
    slug: "ip-integer-hex-converter",
    summary:
      "Convert dotted-decimal IPv4 addresses into unsigned 32-bit integers, `0x` hex words, and dotted binary octets—or convert 32-bit integers back to IPv4.",
    whenToUse:
      "Handy when reading PostgreSQL `inet`/uint32 GeoIP database ranges or kernel `/proc/net/tcp` hex addresses.",
    steps: [
      "Enter either an IPv4 address (e.g., `127.0.0.1`) or an unsigned 32-bit integer (`0`–`4294967295`).",
      "Inspect bidirectional Dotted IPv4, Unsigned 32-bit Integer, Hex, and Binary representations.",
    ],
    inputsAndOutputs: [
      "Input: IPv4 dotted string or 32-bit integer.",
      "Outputs: All four numeric/network formats simultaneously.",
    ],
    limitations: [
      "Follows big-endian network byte order (`(a<<24)|(b<<16)|(c<<8)|d`); `/proc/net/route` on little-endian x86 reverses byte display.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "mac-address-formatter": {
    slug: "mac-address-formatter",
    summary:
      "Normalize any 48-bit MAC hardware address into Colon (`AA:BB:...`), Hyphen (`AA-BB-...`), Cisco Dot (`aabb.ccdd.eeff`), and compact hex while flagging Unicast/Multicast and Universal/Local bits.",
    whenToUse:
      "Clean up switch port ARP tables before feeding MAC allowlists across Cisco, Linux, and Windows DHCP configs.",
    steps: [
      "Paste any 12-hex-digit MAC address regardless of separator punctuation.",
      "Copy the normalized format needed and inspect OUI prefix plus U/L & I/G bit flags.",
    ],
    inputsAndOutputs: [
      "Input: 48-bit MAC address in any common delimiter style.",
      "Outputs: Four normalized formats plus OUI vendor prefix and admin-bit metadata.",
    ],
    limitations: [
      "Validates 48-bit (6-octet) MAC addresses and checks IEEE bit flags locally without performing live OUI vendor-name lookups.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "tcp-udp-port-lookup": {
    slug: "tcp-udp-port-lookup",
    summary:
      "Filter common TCP and UDP service port assignments (HTTP 80/443, SSH 22, DNS 53, PostgreSQL 5432, Redis 6379, RDP 3389, etc.) offline.",
    whenToUse:
      "Quick lookup when auditing Docker Compose port bindings or firewall security-group rules.",
    steps: [
      "Type a port number (e.g., `5432`) or service keyword (e.g., `postgres`, `mail`) into Filter by Port or Service.",
      "Inspect matching port numbers, transport protocol (TCP/UDP), and common service usage.",
    ],
    inputsAndOutputs: [
      "Input: Optional numeric port or service filter string.",
      "Output: Reference table of well-known infrastructure ports.",
    ],
    limitations: [
      "Covers frequently encountered developer/cloud services rather than the entire 65,535-port IANA registry.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "dns-spf-dmarc-builder": {
    slug: "dns-spf-dmarc-builder",
    summary:
      "Compose valid `v=spf1` SPF and `v=DMARC1` DMARC TXT DNS records with authorized mail sender includes, strict/quarantine policy, and aggregate `rua=` reporting email.",
    whenToUse:
      "Configure domain email deliverability properly before turning on Google Workspace, Resend, Postmark, or SES sending.",
    steps: [
      "Enter Authorized SPF Includes (space-separated, e.g., `_spf.google.com`), pick DMARC Policy (`none`, `quarantine`, `reject`), and set Aggregate Report Email.",
      "Copy the TXT record values into your DNS provider.",
    ],
    inputsAndOutputs: [
      "Inputs: Space-separated include domains, DMARC disposition policy, and `mailto:` aggregate reporting address.",
      "Outputs: Formatted `_dmarc` and root `@` TXT record strings plus DNS lookup count check.",
    ],
    limitations: [
      "Monitor `p=none` DMARC aggregate reports before enforcing `p=reject`, and ensure total nested SPF includes remain within the RFC 7208 10-DNS-lookup limit.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "user-agent-parser": {
    slug: "user-agent-parser",
    summary:
      "Decode HTTP `User-Agent` strings locally to identify browser family/version, operating system, rendering engine, and Desktop/Mobile/Bot device class.",
    whenToUse:
      "Inspect odd production access-log requests or browser compatibility bug reports quickly.",
    steps: [
      "Paste any `User-Agent` header string into User-Agent String.",
      "Inspect parsed Browser, OS, Engine, and Device classification cards.",
    ],
    inputsAndOutputs: [
      "Input: Raw HTTP User-Agent string.",
      "Outputs: Detected Browser, OS, Device Class, and token matches.",
    ],
    limitations: [
      "Modern browsers increasingly freeze or reduce User-Agent entropy strings (and bots may spoof Chrome UAs), so treat UA strings as best-effort signals only.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "webhook-hmac-tester": {
    slug: "webhook-hmac-tester",
    summary:
      "Generate realistic `t=<ts>,v1=<hmac>` (Stripe-style) and `sha256=<hmac>` (GitHub-style) webhook signature headers locally via Web Crypto SubtleCrypto.",
    whenToUse:
      "Test local Express/Next.js webhook verification endpoints with `curl` without exposing webhook signing secrets externally.",
    steps: [
      "Paste Raw JSON Body and your local test Webhook Secret.",
      "Copy the timestamped Stripe-style `Stripe-Signature` and GitHub-style `X-Hub-Signature-256` test headers.",
    ],
    inputsAndOutputs: [
      "Inputs: Exact raw JSON payload body and signing secret.",
      "Outputs: Timestamped `t=...,v1=...` and `sha256=...` HMAC-SHA256 signatures.",
    ],
    limitations: [
      "Signature validity depends on signing the exact unmodified raw UTF-8 body bytes—never re-pretty-print JSON after signing.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "openapi-endpoint-inspector": {
    slug: "openapi-endpoint-inspector",
    summary:
      "Parse an OpenAPI 3.x / Swagger JSON specification locally to tabulate every HTTP method, endpoint path, `operationId`, tag, and summary.",
    whenToUse:
      "Get a bird's-eye route inventory from huge OpenAPI JSON exports without installing Swagger UI.",
    steps: [
      "Paste valid OpenAPI 3.x or Swagger 2.0 JSON into OpenAPI JSON.",
      "Inspect path counts, method distribution, and the flattened endpoint directory table.",
    ],
    inputsAndOutputs: [
      "Input: JSON OpenAPI specification.",
      "Outputs: API version/endpoint metrics and flattened route directory table.",
    ],
    limitations: [
      "Supports JSON OpenAPI specs directly (convert YAML specs using JSON <-> YAML Converter first).",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "graphql-variables-extractor": {
    slug: "graphql-variables-extractor",
    summary:
      "Scan any GraphQL query or mutation header to extract declared `$variable: Type` parameters and synthesize a typed starter `variables` JSON payload.",
    whenToUse:
      "Saves manual typing when preparing Postman, Insomnia, or cURL bodies for complex multi-argument GraphQL operations.",
    steps: [
      "Paste a named or anonymous GraphQL Query/Mutation into GraphQL Operation.",
      "Inspect the variable table and copy the generated starter variables JSON skeleton.",
    ],
    inputsAndOutputs: [
      "Input: GraphQL operation source.",
      "Outputs: Extracted `$var` + GraphQL type table and starter JSON object.",
    ],
    limitations: [
      "Populates default placeholder values for GraphQL scalars (`String`, `Int`, `Float`, `Boolean`, `ID`) and leaves custom Input objects `{}` for you to populate.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "json-rpc-request-builder": {
    slug: "json-rpc-request-builder",
    summary:
      'Construct compliant JSON-RPC 2.0 request objects (`jsonrpc: "2.0"`, `method`, parsed `params`, `id`) plus an example `curl` command.',
    whenToUse:
      "Handy when testing Ethereum/Solana nodes, LSP servers, or MCP JSON-RPC endpoints manually.",
    steps: [
      "Enter RPC Method name, Params JSON (object or array), and Request ID.",
      "Copy the validated JSON-RPC 2.0 payload or cURL command.",
    ],
    inputsAndOutputs: [
      "Inputs: Method name, valid JSON params, and request ID.",
      "Output: Validated JSON-RPC 2.0 envelope string.",
    ],
    limitations: [
      "Validates JSON structure of `params` locally without opening network sockets to remote RPC servers.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "sse-stream-parser": {
    slug: "sse-stream-parser",
    summary:
      "Parse raw `text/event-stream` (`event:`, `id:`, `data:`) Server-Sent Events logs into clean structured JSON event objects and concatenated text streams.",
    whenToUse:
      "Inspect streamed AI completions, real-time notifications, or stock ticker SSE chunks copied from browser Network tabs.",
    steps: [
      "Paste raw `data: ...` / `event: ...` SSE chunk logs into Raw SSE Stream.",
      "Inspect parsed event count, event table, and reconstructed JSON array.",
    ],
    inputsAndOutputs: [
      "Input: Raw Server-Sent Events stream text.",
      "Outputs: Structured JSON array of parsed events plus decoded JSON `data:` payloads where valid.",
    ],
    limitations: [
      "Splits events on blank-line boundaries per EventSource spec; incomplete trailing lines without `data:` prefixes are ignored.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "set-cookie-parser-builder": {
    slug: "set-cookie-parser-builder",
    summary:
      "Build standards-compliant HTTP `Set-Cookie` headers enforcing `HttpOnly`, `Secure`, `SameSite`, `Path=/`, and `Max-Age` attributes with security checks.",
    whenToUse:
      "Double-check session cookie flags before shipping auth endpoints so cookies never lack `HttpOnly` or break `SameSite=None` without `Secure`.",
    steps: [
      "Enter Cookie Name, Cookie Value, SameSite mode (`Lax`, `Strict`, `None`), Max-Age (seconds), and `HttpOnly`/`Secure` flags.",
      "Copy the formatted `Set-Cookie:` header and verify security warnings.",
    ],
    inputsAndOutputs: [
      "Inputs: Cookie key/value and security policy attributes.",
      "Output: Full `Set-Cookie` header string plus configuration audit notes.",
    ],
    limitations: [
      "Enforces browser rule reminders (e.g., `SameSite=None` requires `Secure`), and validates cookie name token syntax.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "cache-control-header-builder": {
    slug: "cache-control-header-builder",
    summary:
      "Compose CDN and browser `Cache-Control` response headers tailored for immutable hashed assets, private APIs, no-store sensitive data, or stale-while-revalidate pages.",
    whenToUse:
      "Avoid accidental CDN caching of authenticated JSON or sluggish asset re-downloads on production deployments.",
    steps: [
      "Choose a Cache Strategy preset and set `max-age (seconds)`.",
      "Copy the generated `Cache-Control` header alongside human-readable TTL breakdown.",
    ],
    inputsAndOutputs: [
      "Inputs: Strategy preset and numeric TTL in seconds.",
      "Output: Ready `Cache-Control` HTTP header and human-readable duration summary.",
    ],
    limitations: [
      "Check framework/CDN precedence (like Cloudflare/Vercel `s-maxage` vs `CDN-Cache-Control`) when layering reverse proxies.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "api-rate-limit-calculator": {
    slug: "api-rate-limit-calculator",
    summary:
      "Translate Requests Per Second (RPS) into RPM, RPH, daily traffic, and Little's Law required concurrent worker slots given average response latency (ms).",
    whenToUse:
      "Size database connection pools, serverless concurrency limits, and token-bucket rate limiters ahead of traffic spikes.",
    steps: [
      "Enter Target Requests / Second (RPS) and Avg Response Latency (ms).",
      "Inspect per-minute/hour/day volume alongside steady-state concurrent in-flight connections (`L = RPS * W`).",
    ],
    inputsAndOutputs: [
      "Inputs: Target RPS and average latency in milliseconds.",
      "Outputs: Scaled request rates and Little's Law concurrency requirement.",
    ],
    limitations: [
      "Steady-state average modeling—real bursty P99 traffic spikes typically require 2x–5x headroom above mean concurrency.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "sql-parameter-binder": {
    slug: "sql-parameter-binder",
    summary:
      "Safely substitute `$1, $2` PostgreSQL placeholders or `?` MySQL/SQLite parameters from a JSON parameter array into a readable debugging SQL preview.",
    whenToUse:
      "Inspect parameterized ORM logs (Prisma, Drizzle, pg) as runnable ad-hoc queries inside your local database GUI.",
    steps: [
      'Paste Parameterized SQL (`SELECT ... WHERE id = $1`) and Parameters JSON Array (e.g., `[42, "active"]`).',
      "Copy the preview query with strings safely quoted for local read inspection.",
    ],
    inputsAndOutputs: [
      "Inputs: Parameterized SQL template and JSON array of parameter values.",
      "Output: Bound SQL debugging query string.",
    ],
    limitations: [
      "Strictly a local debugging/readability preview helper—always execute parameterized bound queries in application code rather than interpolated strings to prevent SQL injection.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "mock-json-api-generator": {
    slug: "mock-json-api-generator",
    summary:
      "Generate deterministic paginated REST API JSON envelopes (`{ data: [...], meta: { page, perPage, total } }`) for any resource name and page item count.",
    whenToUse:
      "Bootstrap frontend pagination lists or Storybook mocks in seconds before backend endpoints exist.",
    steps: [
      "Enter Resource Name (e.g., `invoices` or `users`) and Items on Page.",
      "Copy or download the formatted JSON REST payload.",
    ],
    inputsAndOutputs: [
      "Inputs: Resource label and item count.",
      "Output: Valid paginated JSON response fixture.",
    ],
    limitations: [
      "Produces uniform sample fields (`id`, `name`, `status`, `createdAt`) meant for early layout mocking.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "url-route-pattern-tester": {
    slug: "url-route-pattern-tester",
    summary:
      "Test whether a URL path matches Express (`:id`), TanStack Router (`$toolSlug`), or wildcard (`*`) route patterns and inspect extracted route params.",
    whenToUse:
      "Debug ambiguous route ordering or catch unexpected wildcard captures before modifying router config files.",
    steps: [
      "Enter a Route Pattern (such as `/tools/$toolSlug` or `/users/:id/posts`).",
      "Enter a Test Path (e.g., `/tools/tax-calculator`).",
      "Inspect Match / No Match result and extracted parameter table.",
    ],
    inputsAndOutputs: [
      "Inputs: Route template string and candidate pathname.",
      "Outputs: Boolean match verdict and decoded parameter key-value table.",
    ],
    limitations: [
      "Models clean segment matching (`$param`, `:param`, trailing `*`) rather than complex regex route constraints inside every framework.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "cidr-ip-range-membership": {
    slug: "cidr-ip-range-membership",
    summary:
      "Check cleanly via 32-bit unsigned bitwise masking whether a candidate IPv4 address sits inside a target CIDR subnet block.",
    whenToUse:
      "Verify VPC security-group rules, Cloudflare allowlists, or webhook IP source checks quickly.",
    steps: [
      "Enter a CIDR Block (e.g., `10.0.4.0/22`) and Test IPv4 address (e.g., `10.0.5.42`).",
      "Inspect INSIDE / OUTSIDE verdict alongside network range bounds.",
    ],
    inputsAndOutputs: [
      "Inputs: IPv4 CIDR block and candidate IPv4 address.",
      "Outputs: Membership verdict plus subnet min/max address boundaries.",
    ],
    limitations: [
      "IPv4 single-CIDR membership check; IPv6 CIDR checks require 128-bit prefix matching.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "http-accept-language-parser": {
    slug: "http-accept-language-parser",
    summary:
      "Parse HTTP `Accept-Language` request headers (`en-US,en;q=0.9,fr;q=0.8`), sort language tags by quality weight descending, and identify top preferred locale.",
    whenToUse:
      "Debug i18n locale negotiation rules when international visitors receive unexpected fallback languages.",
    steps: [
      "Paste an `Accept-Language` header value.",
      "Inspect ranked locales table with primary language subtags and `q` weights.",
    ],
    inputsAndOutputs: [
      "Input: HTTP `Accept-Language` header string.",
      "Outputs: Top-matched locale metric and quality-sorted preference table.",
    ],
    limitations: [
      "Clamps invalid or out-of-range `q` weights safely between `0.0` and `1.0` defaulting omitted `q` to `1.0` per RFC 9110.",
    ],
    privacyNote: DEV_PRIVACY,
  },
  "websocket-frame-header-decoder": {
    slug: "websocket-frame-header-decoder",
    summary:
      "Decode leading hex bytes of an RFC 6455 WebSocket frame to inspect FIN bit, RSV bits, Opcode (Text/Binary/Close/Ping/Pong), MASK flag, extended payload length, and masking key.",
    whenToUse:
      "Helpful when inspecting raw socket packet captures or implementing custom WebSocket servers cleanly.",
    steps: [
      "Paste at least the first 2 hex bytes of a WebSocket wire frame (spaces optional, e.g., `81 85 37 fa 21 3d`).",
      "Inspect decoded control bits, opcode label, payload byte length, and 4-byte masking key if present.",
    ],
    inputsAndOutputs: [
      "Input: Hexadecimal WebSocket frame header bytes.",
      "Outputs: Table decoding FIN, Opcode, MASK bit, extended length, and masking offset.",
    ],
    limitations: [
      "Decodes frame header metadata from pasted hex bytes rather than unmasking full multi-megabyte wire payloads.",
    ],
    privacyNote: DEV_PRIVACY,
  },
};
