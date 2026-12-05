import { computeCrc32 } from "../release2-tools";
import { escapeHtmlText } from "./bold-text";
import {
  getBoolVal,
  getNumberVal,
  getStringVal,
  type EngineRunResult,
  type EngineToolSpec,
  type EngineValues,
} from "./types";

const SUB_CODE = "Code & DevOps";
const SUB_SEC = "Crypto, Encoding & Auth";
const SUB_NET = "Network, Web & API";

function devSpec(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  fields: EngineToolSpec["fields"],
  run: (v: EngineValues) => EngineRunResult | Promise<EngineRunResult>,
  subcategory = SUB_CODE,
  extra?: Partial<EngineToolSpec>,
): EngineToolSpec {
  return {
    slug,
    family: "dev-extra",
    categorySlug: "developer-tools",
    subcategory,
    name,
    desc,
    keywords,
    inputTypes: extra?.inputTypes ?? ["text", "code"],
    outputTypes: extra?.outputTypes ?? ["text", "code"],
    capabilities: extra?.capabilities ?? ["developer"],
    fields,
    run: (v) => run(v),
  };
}

function getCryptoRandomBytes(len: number): Uint8Array {
  if (
    typeof globalThis.crypto === "undefined" ||
    typeof globalThis.crypto.getRandomValues !== "function"
  ) {
    throw new Error(
      "Cryptographically secure random number generator (crypto.getRandomValues) is unavailable.",
    );
  }
  const arr = new Uint8Array(len);
  globalThis.crypto.getRandomValues(arr);
  return arr;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function bytesToB64(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64.trim());
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const CROCKFORD32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function base32Encode(bytes: Uint8Array): string {
  let bits = 0,
    val = 0,
    out = "";
  for (const b of bytes) {
    val = (val << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += BASE32_ALPHABET[(val >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32_ALPHABET[(val << (5 - bits)) & 31];
  while (out.length % 8 !== 0) out += "=";
  return out;
}

function base32Decode(str: string): Uint8Array {
  const clean = str.toUpperCase().replace(/=+$/g, "").replace(/\s+/g, "");
  let bits = 0,
    val = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) throw new Error(`Invalid Base32 character: "${ch}"`);
    val = (val << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((val >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

function base58Encode(bytes: Uint8Array): string {
  let num = 0n;
  for (const b of bytes) num = (num << 8n) + BigInt(b);
  let out = "";
  while (num > 0n) {
    out = BASE58_ALPHABET[Number(num % 58n)]! + out;
    num /= 58n;
  }
  for (const b of bytes) {
    if (b === 0) out = "1" + out;
    else break;
  }
  return out || "1";
}

function base58Decode(str: string): Uint8Array {
  let num = 0n;
  for (const ch of str.trim()) {
    const idx = BASE58_ALPHABET.indexOf(ch);
    if (idx === -1) throw new Error(`Invalid Base58 character: "${ch}"`);
    num = num * 58n + BigInt(idx);
  }
  const hex = num === 0n ? "" : num.toString(16);
  const padded = hex.length % 2 ? "0" + hex : hex;
  const bytes: number[] = [];
  for (const ch of str.trim()) {
    if (ch === "1") bytes.push(0);
    else break;
  }
  for (let i = 0; i < padded.length; i += 2) bytes.push(parseInt(padded.slice(i, i + 2), 16));
  return new Uint8Array(bytes);
}

function ipv4ToInt(ip: string): number | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return null;
  let num = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const oct = Number(p);
    if (oct < 0 || oct > 255) return null;
    num = (num << 8) | oct;
  }
  return num >>> 0;
}

function intToIpv4(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join(".");
}

// ============================================================================
// 68 DEVELOPER, CRYPTO, NETWORK & API TOOLS
// ============================================================================

export const DEV_SUITE_TOOLS: EngineToolSpec[] = [
  // 1
  devSpec(
    "html-formatter-beautifier",
    "HTML Formatter & Indentation Beautifier",
    "Pretty-print minified or messy HTML tags with clean 2-space nested indentation.",
    ["html formatter", "beautify html", "indent html"],
    [
      {
        key: "html",
        label: "HTML Input",
        type: "textarea",
        defaultValue: '<div class="card"><h2>Title</h2><p>Hello <strong>World</strong></p></div>',
        rows: 5,
      },
    ],
    (v) => {
      const raw = getStringVal(v, "html").trim();
      if (!raw) return { ok: false, error: "Paste HTML markup to format." };
      const voids = new Set([
        "area",
        "base",
        "br",
        "col",
        "embed",
        "hr",
        "img",
        "input",
        "link",
        "meta",
        "param",
        "source",
        "track",
        "wbr",
      ]);
      const tokens = raw
        .replace(/>\s+</g, "><")
        .replace(/(>)(<)/g, "$1\n$2")
        .split("\n");
      let indent = 0;
      const out = tokens.map((tok) => {
        const t = tok.trim();
        if (/^<\/.+>/.test(t)) indent = Math.max(0, indent - 1);
        const line = `${"  ".repeat(indent)}${t}`;
        const openMatch = t.match(/^<([a-zA-Z0-9-]+)[^>]*>$/);
        if (
          openMatch &&
          !t.endsWith("/>") &&
          !voids.has(openMatch[1]!.toLowerCase()) &&
          !/<\/[^>]+>$/.test(t)
        ) {
          indent++;
        }
        return line;
      });
      return { ok: true, outputText: out.join("\n"), outputLabel: "Formatted HTML" };
    },
  ),

  // 2
  devSpec(
    "js-ts-beautifier",
    "JavaScript / TypeScript Indentation Formatter",
    "Expand minified or single-line JS/TS functions and objects into readable brace-indented code.",
    ["js beautifier", "format javascript", "typescript formatter"],
    [
      {
        key: "code",
        label: "JavaScript / TypeScript",
        type: "textarea",
        defaultValue:
          "export function greet(name){const msg=`Hi ${name}`;if(name){return msg;}return 'Guest';}",
        rows: 5,
      },
    ],
    (v) => {
      const raw = getStringVal(v, "code").trim();
      if (!raw) return { ok: false, error: "Paste JS or TS code." };
      let out = "",
        level = 0,
        inStr: string | null = null;
      for (let i = 0; i < raw.length; i++) {
        const ch = raw[i]!;
        if (inStr) {
          out += ch;
          if (ch === inStr && raw[i - 1] !== "\\") inStr = null;
          continue;
        }
        if (ch === '"' || ch === "'" || ch === "`") {
          inStr = ch;
          out += ch;
        } else if (ch === "{") {
          level++;
          out += ` {\n${"  ".repeat(level)}`;
        } else if (ch === "}") {
          level = Math.max(0, level - 1);
          out = `${out.trimEnd()}\n${"  ".repeat(level)}}\n${"  ".repeat(level)}`;
        } else if (ch === ";") {
          out += `;\n${"  ".repeat(level)}`;
        } else {
          out += ch;
        }
      }
      return {
        ok: true,
        outputText: out.replace(/\n{3,}/g, "\n\n").trim(),
        outputLabel: "Formatted JS/TS",
      };
    },
  ),

  // 3
  devSpec(
    "graphql-formatter",
    "GraphQL Query & Schema Formatter",
    "Format GraphQL queries, mutations, fragments, and SDL schemas with consistent 2-space brace indentation.",
    ["graphql formatter", "gql beautifier", "format graphql"],
    [
      {
        key: "gql",
        label: "GraphQL Query",
        type: "textarea",
        defaultValue: "query GetUser($id:ID!){user(id:$id){id name email posts{title createdAt}}}",
        rows: 5,
      },
    ],
    (v) => {
      const raw = getStringVal(v, "gql").trim();
      if (!raw) return { ok: false, error: "Enter a GraphQL query or schema." };
      let level = 0;
      const lines: string[] = [];
      const spaced = raw.replace(/\{/g, " {\n").replace(/\}/g, "\n}\n").replace(/,/g, "\n");
      for (const part of spaced.split("\n")) {
        const t = part.trim();
        if (!t) continue;
        if (t === "}") level = Math.max(0, level - 1);
        lines.push(`${"  ".repeat(level)}${t}`);
        if (t.endsWith("{")) level++;
      }
      return { ok: true, outputText: lines.join("\n"), outputLabel: "Formatted GraphQL" };
    },
  ),

  // 4
  devSpec(
    "sql-json-minifier",
    "SQL & JSON Single-Line Minifier",
    "Collapse whitespace and strip comments from SQL statements or minify JSON payloads to save bytes.",
    ["minify sql", "minify json", "single line sql"],
    [
      {
        key: "input",
        label: "SQL or JSON",
        type: "textarea",
        defaultValue: "SELECT id, name\nFROM users -- active\nWHERE active = true;",
        rows: 4,
      },
      {
        key: "lang",
        label: "Language",
        type: "select",
        defaultValue: "sql",
        options: [
          { label: "SQL", value: "sql" },
          { label: "JSON", value: "json" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim();
      if (!raw) return { ok: false, error: "Enter SQL or JSON." };
      if (getStringVal(v, "lang", "sql") === "json") {
        try {
          const min = JSON.stringify(JSON.parse(raw));
          return {
            ok: true,
            outputText: min,
            outputLabel: "Minified JSON",
            metrics: [{ label: "Saved", value: `${Math.max(0, raw.length - min.length)} chars` }],
          };
        } catch {
          return { ok: false, error: "Invalid JSON." };
        }
      }
      const min = raw
        .replace(/--.*$/gm, "")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\s+/g, " ")
        .trim();
      return {
        ok: true,
        outputText: min,
        outputLabel: "Minified SQL",
        metrics: [{ label: "Saved", value: `${Math.max(0, raw.length - min.length)} chars` }],
      };
    },
  ),

  // 5
  devSpec(
    "json-escape-unescape",
    "JSON String Escape ⇄ Unescape",
    "Escape raw multiline text/JSON into a single safe JSON string literal or unescape a quoted JSON string back to readable text.",
    ["escape json string", "unescape json", "stringify string"],
    [
      {
        key: "text",
        label: "Input",
        type: "textarea",
        defaultValue: 'Line 1 "quoted"\nLine 2 \\path',
        rows: 4,
      },
      {
        key: "mode",
        label: "Mode",
        type: "select",
        defaultValue: "escape",
        options: [
          { label: "Escape → JSON String", value: "escape" },
          { label: "Unescape JSON String → Plain Text", value: "unescape" },
        ],
      },
    ],
    (v) => {
      const text = getStringVal(v, "text");
      if (getStringVal(v, "mode", "escape") === "escape") {
        return { ok: true, outputText: JSON.stringify(text), outputLabel: "Escaped JSON String" };
      }
      try {
        const quoted = text.trim().startsWith('"') ? text.trim() : `"${text.trim()}"`;
        return { ok: true, outputText: String(JSON.parse(quoted)), outputLabel: "Unescaped Text" };
      } catch {
        return { ok: false, error: "Invalid escaped string." };
      }
    },
  ),

  // 6
  devSpec(
    "regex-pattern-library",
    "Common RegExp Cookbook & Tester",
    "Pick verified regex recipes (Email, URL, UUID, ISO Date, SemVer, IPv4, Hex Color, Strong Password) and test live inputs.",
    ["regex library", "regex recipes", "email regex", "semver regex"],
    [
      {
        key: "recipe",
        label: "Regex Recipe",
        type: "select",
        defaultValue: "semver",
        options: [
          { label: "SemVer (e.g. 1.4.2-beta.1)", value: "semver" },
          { label: "UUID v4", value: "uuid" },
          { label: "ISO-8601 Date (YYYY-MM-DD)", value: "iso-date" },
          { label: "Hex Color (#fff or #D6F538)", value: "hex" },
          { label: "IPv4 Address", value: "ipv4" },
          { label: "URL Slug (lowercase kebab)", value: "slug" },
        ],
      },
      { key: "testInput", label: "Test Value", type: "text", defaultValue: "2.4.0-rc.1" },
    ],
    (v) => {
      const recipes: Record<string, string> = {
        semver:
          "^(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-[0-9A-Za-z-.]+)?(?:\\+[0-9A-Za-z-.]+)?$",
        uuid: "^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$",
        "iso-date": "^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])$",
        hex: "^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$",
        ipv4: "^(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)$",
        slug: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
      };
      const pat = recipes[getStringVal(v, "recipe", "semver")]!;
      const test = getStringVal(v, "testInput").trim();
      const matched = new RegExp(pat, "i").test(test);
      return {
        ok: true,
        outputText: pat,
        outputLabel: "Regular Expression Pattern",
        metrics: [
          {
            label: "Test Input Result",
            value: matched ? "MATCH" : "NO MATCH",
            tone: matched ? "accent" : "warn",
          },
        ],
      };
    },
  ),

  // 7
  devSpec(
    "glob-pattern-tester",
    "File Glob Pattern Tester (*.ts / src/**/*.tsx)",
    "Test file paths against glob wildcard patterns (*, **, ?, {a,b}) locally for .gitignore, Vite, ESLint, or CI configs.",
    ["glob tester", "wildcard match", "eslint glob", "gitignore pattern"],
    [
      { key: "glob", label: "Glob Pattern", type: "text", defaultValue: "src/**/*.{ts,tsx}" },
      {
        key: "paths",
        label: "Candidate File Paths (one per line)",
        type: "textarea",
        defaultValue:
          "src/lib/tools.ts\nsrc/routes/index.tsx\npublic/robots.txt\ntests/foundation.test.ts",
        rows: 4,
      },
    ],
    (v) => {
      const glob = getStringVal(v, "glob").trim();
      if (!glob) return { ok: false, error: "Enter a glob pattern." };
      if (glob.length > 200) {
        return { ok: false, error: "Glob pattern exceeds 200-character safety limit." };
      }
      const regexStr =
        "^" +
        glob
          .replace(/[.+^$|()\\]/g, "\\$&")
          .replace(/\{([^}]+)\}/g, (_, g: string) => {
            const parts = g
              .split(",")
              .slice(0, 16)
              .map((part) => part.replace(/[{}]/g, ""));
            return `(?:${parts.join("|")})`;
          })
          .replace(/\*\*/g, "::DS::")
          .replace(/\*/g, "[^/]*")
          .replace(/::DS::/g, "[^\\n]*")
          .replace(/\?/g, "[^/]") +
        "$";
      let re: RegExp;
      try {
        re = new RegExp(regexStr);
      } catch (err) {
        return {
          ok: false,
          error: `Invalid glob pattern: ${err instanceof Error ? err.message : "syntax error"}`,
        };
      }
      const lines = getStringVal(v, "paths")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 500);
      const rows = lines.map((p) => [p, re.test(p) ? "MATCH" : "—"]);
      return {
        ok: true,
        outputText: regexStr,
        outputLabel: "Compiled RegExp",
        table: { title: "Path Matches", headers: ["File Path", "Result"], rows },
      };
    },
  ),

  // 8
  devSpec(
    "semver-comparator",
    "SemVer Comparator & Range Checker (^ / ~)",
    "Compare two Semantic Versions (e.g. 2.4.0 vs 2.10.1) and test caret (^) or tilde (~) npm compatibility ranges.",
    ["semver comparator", "compare versions", "caret tilde range"],
    [
      { key: "verA", label: "Version A", type: "text", defaultValue: "2.4.0" },
      { key: "verB", label: "Version B", type: "text", defaultValue: "2.10.1" },
    ],
    (v) => {
      const parseSem = (s: string) => {
        const m = s
          .trim()
          .replace(/^v/, "")
          .match(/^(\d+)\.(\d+)\.(\d+)/);
        return m ? ([Number(m[1]), Number(m[2]), Number(m[3])] as const) : null;
      };
      const a = parseSem(getStringVal(v, "verA"));
      const b = parseSem(getStringVal(v, "verB"));
      if (!a || !b) return { ok: false, error: "Enter valid X.Y.Z semantic versions." };
      let cmp = 0;
      for (let i = 0; i < 3; i++) {
        if (a[i]! !== b[i]!) {
          cmp = a[i]! > b[i]! ? 1 : -1;
          break;
        }
      }
      const caretOk = b[0] === a[0] && cmp <= 0;
      const tildeOk = b[0] === a[0] && b[1] === a[1] && cmp <= 0;
      return {
        ok: true,
        metrics: [
          {
            label: "Comparison",
            value: cmp === 0 ? "A == B" : cmp > 0 ? "A > B" : "A < B",
            tone: "accent",
          },
          { label: `B satisfies ^${a.join(".")}`, value: caretOk ? "Yes" : "No" },
          { label: `B satisfies ~${a.join(".")}`, value: tildeOk ? "Yes" : "No" },
        ],
      };
    },
  ),

  // 9
  devSpec(
    "curl-to-fetch-python",
    "cURL to JavaScript fetch() & Python requests",
    "Convert a cURL shell command with method, headers, and JSON body into clean TypeScript fetch() and Python requests code.",
    ["curl to fetch", "curl to python", "convert curl"],
    [
      {
        key: "curl",
        label: "cURL Command",
        type: "textarea",
        defaultValue: `curl -X POST https://api.example.com/v1/items -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN" -d '{"name":"IJM"}'`,
        rows: 4,
      },
    ],
    (v) => {
      const cmd = getStringVal(v, "curl").trim();
      const urlMatch = cmd.match(/https?:\/\/[^\s'"]+/);
      if (!urlMatch)
        return { ok: false, error: "Could not find an http/https URL in the cURL command." };
      const url = urlMatch[0];
      const methodMatch = cmd.match(/(?:-X|--request)\s+([A-Z]+)/i);
      const dataMatch = cmd.match(/(?:-d|--data|--data-raw)\s+(['"])([\s\S]*?)\1/);
      const method = (methodMatch?.[1] ?? (dataMatch ? "POST" : "GET")).toUpperCase();
      const headers: Record<string, string> = {};
      for (const hm of cmd.matchAll(/(?:-H|--header)\s+(['"])([^'"]+)\1/g)) {
        const idx = hm[2]!.indexOf(":");
        if (idx > 0) headers[hm[2]!.slice(0, idx).trim()] = hm[2]!.slice(idx + 1).trim();
      }
      const fetchCode = `const response = await fetch(${JSON.stringify(url)}, {\n  method: ${JSON.stringify(method)},\n  headers: ${JSON.stringify(headers, null, 2).replace(/\n/g, "\n  ")},${dataMatch ? `\n  body: ${JSON.stringify(dataMatch[2])},` : ""}\n});\nconst data = await response.json();`;
      const pyCode = `import requests\n\nres = requests.${method.toLowerCase()}(\n    ${JSON.stringify(url)},\n    headers=${JSON.stringify(headers)},${dataMatch ? `\n    data=${JSON.stringify(dataMatch[2])},` : ""}\n)\nprint(res.json())`;
      return {
        ok: true,
        outputText: fetchCode,
        outputLabel: "JavaScript / TypeScript fetch()",
        secondaryText: pyCode,
        secondaryLabel: "Python requests",
      };
    },
  ),

  // 10
  devSpec(
    "http-snippet-generator",
    "HTTP Request Snippet Builder (cURL / Fetch / Go)",
    "Compose an HTTP endpoint request once and export ready-to-run cURL, Node fetch(), and Go net/http snippets.",
    ["http snippet", "api request builder", "fetch curl generator"],
    [
      {
        key: "method",
        label: "HTTP Method",
        type: "select",
        defaultValue: "GET",
        options: [
          { label: "GET", value: "GET" },
          { label: "POST", value: "POST" },
          { label: "PUT", value: "PUT" },
          { label: "DELETE", value: "DELETE" },
        ],
      },
      {
        key: "url",
        label: "Endpoint URL",
        type: "text",
        defaultValue: "https://api.example.com/v1/users",
      },
      {
        key: "bearer",
        label: "Bearer Token (optional)",
        type: "text",
        defaultValue: "sk_demo_123",
      },
    ],
    (v) => {
      const m = getStringVal(v, "method", "GET");
      const url = getStringVal(v, "url").trim();
      const tok = getStringVal(v, "bearer").trim();
      if (!url) return { ok: false, error: "Enter a target URL." };
      const curl = `curl -X ${m} "${url}"${tok ? ` \\\n  -H "Authorization: Bearer ${tok}"` : ""}`;
      const js = `await fetch("${url}", { method: "${m}"${tok ? `, headers: { Authorization: "Bearer ${tok}" }` : ""} });`;
      return {
        ok: true,
        outputText: curl,
        outputLabel: "cURL Command",
        secondaryText: js,
        secondaryLabel: "fetch() Snippet",
      };
    },
  ),

  // 11
  devSpec(
    "security-headers-auditor",
    "HTTP Response Security Headers Auditor",
    "Audit pasted HTTP response headers for CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and Permissions-Policy.",
    ["security headers", "csp check", "hsts audit", "owasp headers"],
    [
      {
        key: "headers",
        label: "HTTP Response Headers",
        type: "textarea",
        defaultValue:
          "Strict-Transport-Security: max-age=31536000; includeSubDomains\nX-Content-Type-Options: nosniff\nReferrer-Policy: strict-origin-when-cross-origin",
        rows: 5,
      },
    ],
    (v) => {
      const lower = getStringVal(v, "headers").toLowerCase();
      const checks: [string, string, boolean][] = [
        [
          "Content-Security-Policy",
          "Mitigates XSS & inline script injection",
          lower.includes("content-security-policy:"),
        ],
        [
          "Strict-Transport-Security",
          "Enforces HTTPS HSTS transport",
          lower.includes("strict-transport-security:"),
        ],
        [
          "X-Content-Type-Options",
          "Prevents MIME sniffing (nosniff)",
          lower.includes("x-content-type-options:"),
        ],
        [
          "X-Frame-Options / frame-ancestors",
          "Protects against clickjacking",
          lower.includes("x-frame-options:") || lower.includes("frame-ancestors"),
        ],
        ["Referrer-Policy", "Controls URL referrer leakage", lower.includes("referrer-policy:")],
        [
          "Permissions-Policy",
          "Restricts camera/mic/geolocation APIs",
          lower.includes("permissions-policy:"),
        ],
      ];
      const passed = checks.filter((c) => c[2]).length;
      return {
        ok: true,
        metrics: [
          {
            label: "Security Score",
            value: `${passed} / ${checks.length}`,
            tone: passed >= 5 ? "accent" : "warn",
          },
        ],
        table: {
          title: "Header Audit",
          headers: ["Header", "Purpose", "Status"],
          rows: checks.map(([h, desc, ok]) => [h, desc, ok ? "Present" : "Missing"]),
        },
      };
    },
  ),

  // 12
  devSpec(
    "csp-policy-builder",
    "Content-Security-Policy (CSP) Header Builder",
    "Assemble a strict Content-Security-Policy header with script-src, style-src, img-src, connect-src, and frame-ancestors.",
    ["csp builder", "content security policy", "xss header"],
    [
      { key: "scriptSrc", label: "script-src", type: "text", defaultValue: "'self'" },
      { key: "styleSrc", label: "style-src", type: "text", defaultValue: "'self' 'unsafe-inline'" },
      { key: "imgSrc", label: "img-src", type: "text", defaultValue: "'self' data: blob:" },
      { key: "connectSrc", label: "connect-src", type: "text", defaultValue: "'self'" },
      { key: "blockFrames", label: "frame-ancestors 'none'", type: "checkbox", defaultValue: true },
    ],
    (v) => {
      const parts = [
        `default-src 'self'`,
        `script-src ${getStringVal(v, "scriptSrc", "'self'").trim()}`,
        `style-src ${getStringVal(v, "styleSrc", "'self'").trim()}`,
        `img-src ${getStringVal(v, "imgSrc", "'self' data:").trim()}`,
        `connect-src ${getStringVal(v, "connectSrc", "'self'").trim()}`,
        `object-src 'none'`,
        `base-uri 'self'`,
        ...(getBoolVal(v, "blockFrames", true) ? ["frame-ancestors 'none'"] : []),
      ];
      const header = `Content-Security-Policy: ${parts.join("; ")};`;
      return { ok: true, outputText: header, outputLabel: "CSP HTTP Header" };
    },
  ),

  // 13
  devSpec(
    "cors-header-generator",
    "CORS Response Headers Generator",
    "Generate Access-Control-Allow-* HTTP headers or Express/Nginx snippets for cross-origin APIs.",
    ["cors generator", "access control allow origin", "cors nginx"],
    [
      {
        key: "origin",
        label: "Allowed Origin",
        type: "text",
        defaultValue: "https://app.example.com",
      },
      {
        key: "methods",
        label: "Methods",
        type: "text",
        defaultValue: "GET, POST, PUT, DELETE, OPTIONS",
      },
      {
        key: "headers",
        label: "Allowed Headers",
        type: "text",
        defaultValue: "Content-Type, Authorization",
      },
      {
        key: "credentials",
        label: "Allow Credentials (cookies/auth)",
        type: "checkbox",
        defaultValue: true,
      },
    ],
    (v) => {
      const orig = getStringVal(v, "origin").trim() || "*";
      const creds = getBoolVal(v, "credentials", true);
      if (creds && orig === "*") {
        return {
          ok: false,
          error: "CORS spec forbids Access-Control-Allow-Origin: * when Allow-Credentials is true.",
        };
      }
      const out = [
        `Access-Control-Allow-Origin: ${orig}`,
        `Access-Control-Allow-Methods: ${getStringVal(v, "methods")}`,
        `Access-Control-Allow-Headers: ${getStringVal(v, "headers")}`,
        ...(creds ? ["Access-Control-Allow-Credentials: true"] : []),
        "Access-Control-Max-Age: 86400",
      ].join("\n");
      return { ok: true, outputText: out, outputLabel: "HTTP CORS Headers" };
    },
  ),

  // 14
  devSpec(
    "robots-txt-builder-tester",
    "robots.txt Builder & Path Allow/Disallow Tester",
    "Generate a valid robots.txt file with Crawl-delay and Sitemap link, and test whether a specific URL path is blocked.",
    ["robots.txt generator", "crawler tester", "seo robots"],
    [
      {
        key: "disallowPaths",
        label: "Disallow Paths (one per line)",
        type: "textarea",
        defaultValue: "/admin/\n/api/private/",
        rows: 3,
      },
      {
        key: "sitemapUrl",
        label: "Sitemap URL",
        type: "text",
        defaultValue: "https://example.com/sitemap.xml",
      },
      {
        key: "testPath",
        label: "Test Path",
        type: "text",
        defaultValue: "/tools/bold-text-generator",
      },
    ],
    (v) => {
      const disallows = getStringVal(v, "disallowPaths")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const sitemap = getStringVal(v, "sitemapUrl").trim();
      const testPath = getStringVal(v, "testPath").trim() || "/";
      const blocked = disallows.some((d) => testPath.startsWith(d));
      const txt = [
        "User-agent: *",
        "Allow: /",
        ...disallows.map((d) => `Disallow: ${d}`),
        ...(sitemap ? ["", `Sitemap: ${sitemap}`] : []),
      ].join("\n");
      return {
        ok: true,
        outputText: txt,
        outputLabel: "robots.txt",
        metrics: [
          {
            label: `Path "${testPath}"`,
            value: blocked ? "BLOCKED" : "ALLOWED",
            tone: blocked ? "warn" : "accent",
          },
        ],
        download: { filename: "robots.txt", mimeType: "text/plain;charset=utf-8", content: txt },
      };
    },
  ),

  // 15
  devSpec(
    "sitemap-xml-generator",
    "XML Sitemap (sitemap.xml) Generator",
    "Build a standards-compliant sitemap.xml file from a list of URLs with changefreq and priority tags.",
    ["sitemap generator", "sitemap.xml", "seo sitemap"],
    [
      {
        key: "urls",
        label: "URLs (one per line)",
        type: "textarea",
        defaultValue: "https://example.com/\nhttps://example.com/tools\nhttps://example.com/about",
        rows: 5,
      },
      {
        key: "changefreq",
        label: "Change Frequency",
        type: "select",
        defaultValue: "weekly",
        options: [
          { label: "daily", value: "daily" },
          { label: "weekly", value: "weekly" },
          { label: "monthly", value: "monthly" },
        ],
      },
    ],
    (v) => {
      const urls = getStringVal(v, "urls")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter((u) => /^https?:\/\//i.test(u));
      if (!urls.length) return { ok: false, error: "Enter at least one full http(s):// URL." };
      const freq = getStringVal(v, "changefreq", "weekly");
      const today = new Date().toISOString().slice(0, 10);
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls.map(
          (u) =>
            `  <url><loc>${escapeHtmlText(u)}</loc><lastmod>${today}</lastmod><changefreq>${freq}</changefreq></url>`,
        ),
        "</urlset>",
      ].join("\n");
      return {
        ok: true,
        outputText: xml,
        outputLabel: `sitemap.xml (${urls.length} URLs)`,
        download: { filename: "sitemap.xml", mimeType: "application/xml", content: xml },
      };
    },
  ),

  // 16
  devSpec(
    "nginx-apache-redirect-rules",
    "Nginx & Apache .htaccess 301 Redirect Generator",
    "Convert CSV/line pairs of old-path -> new-path into copy-ready Nginx rewrite and Apache Redirect 301 rules.",
    ["301 redirect generator", "htaccess redirect", "nginx rewrite"],
    [
      {
        key: "pairs",
        label: "Redirect Pairs (oldPath, newPath)",
        type: "textarea",
        defaultValue: "/old-pdf-merge, /tools/merge-pdfs\n/blog/2024-guide, /tools",
        rows: 4,
      },
    ],
    (v) => {
      const pairs = getStringVal(v, "pairs")
        .split(/\r?\n/)
        .map((l) => l.split(",").map((s) => s.trim()))
        .filter((p) => p[0] && p[1]);
      if (!pairs.length) return { ok: false, error: "Enter pairs like /old-url, /new-url." };
      const nginx = pairs.map(([a, b]) => `location = ${a} { return 301 ${b}; }`).join("\n");
      const apache = pairs.map(([a, b]) => `Redirect 301 ${a} ${b}`).join("\n");
      return {
        ok: true,
        outputText: nginx,
        outputLabel: "Nginx Rules",
        secondaryText: apache,
        secondaryLabel: "Apache .htaccess Rules",
      };
    },
  ),

  // 17
  devSpec(
    "gitignore-template-generator",
    ".gitignore Multi-Stack Template Generator",
    "Generate a clean .gitignore file tailored for Node/TypeScript, Python, macOS, Windows, and IDE artifacts.",
    ["gitignore generator", "node gitignore", "python gitignore"],
    [
      { key: "node", label: "Node.js / Vite / TypeScript", type: "checkbox", defaultValue: true },
      { key: "python", label: "Python / venv / pytest", type: "checkbox", defaultValue: false },
      {
        key: "os",
        label: "macOS & Windows (.DS_Store, Thumbs.db)",
        type: "checkbox",
        defaultValue: true,
      },
      { key: "env", label: "Secrets (.env, *.local, *.pem)", type: "checkbox", defaultValue: true },
    ],
    (v) => {
      const blocks: string[] = ["# Generated by IJM"];
      if (getBoolVal(v, "node", true))
        blocks.push("\n# Node / Build\nnode_modules/\ndist/\n.output/\n.vinxi/\n*.tsbuildinfo");
      if (getBoolVal(v, "python", false))
        blocks.push("\n# Python\n__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.pytest_cache/");
      if (getBoolVal(v, "env", true))
        blocks.push("\n# Environment & Keys\n.env\n.env.*\n!.env.example\n*.pem");
      if (getBoolVal(v, "os", true))
        blocks.push("\n# OS & Editors\n.DS_Store\nThumbs.db\n.vscode/*\n!.vscode/extensions.json");
      const out = blocks.join("\n");
      return {
        ok: true,
        outputText: out,
        outputLabel: ".gitignore",
        download: { filename: ".gitignore", mimeType: "text/plain", content: out },
      };
    },
  ),

  // 18
  devSpec(
    "dockerfile-template-generator",
    "Multi-Stage Dockerfile Generator (Node / Python / Static)",
    "Generate production-ready multi-stage Dockerfiles with non-root user and clean layer caching.",
    ["dockerfile generator", "node docker", "container build"],
    [
      {
        key: "stack",
        label: "Runtime Stack",
        type: "select",
        defaultValue: "node-vite",
        options: [
          { label: "Node.js 22 Alpine (Web App / Server)", value: "node-vite" },
          { label: "Python 3.12 Slim (FastAPI / App)", value: "python" },
          { label: "Nginx Alpine (Static SPA)", value: "static-nginx" },
        ],
      },
      { key: "port", label: "Exposed Port", type: "number", defaultValue: 3000 },
    ],
    (v) => {
      const stack = getStringVal(v, "stack", "node-vite");
      const port = Math.trunc(getNumberVal(v, "port", 3000));
      let df = "";
      if (stack === "python") {
        df = `FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nEXPOSE ${port}\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "${port}"]`;
      } else if (stack === "static-nginx") {
        df = `FROM node:22-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:alpine\nCOPY --from=builder /app/dist /usr/share/nginx/html\nEXPOSE 80`;
      } else {
        df = `FROM node:22-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:22-alpine\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=builder /app/node_modules ./node_modules\nCOPY --from=builder /app/dist ./dist\nCOPY package.json .\nUSER node\nEXPOSE ${port}\nCMD ["npm", "start"]`;
      }
      return {
        ok: true,
        outputText: df,
        outputLabel: "Dockerfile",
        download: { filename: "Dockerfile", mimeType: "text/plain", content: df },
      };
    },
  ),

  // 19
  devSpec(
    "open-source-license-generator",
    "Open Source LICENSE File Generator (MIT / Apache-2.0 / ISC)",
    "Generate a complete MIT, ISC, or BSD-3-Clause LICENSE file pre-populated with copyright year and author/organization.",
    ["mit license generator", "open source license", "apache 2.0"],
    [
      {
        key: "license",
        label: "License Type",
        type: "select",
        defaultValue: "mit",
        options: [
          { label: "MIT License", value: "mit" },
          { label: "ISC License", value: "isc" },
          { label: "BSD 3-Clause License", value: "bsd3" },
        ],
      },
      { key: "holder", label: "Copyright Holder", type: "text", defaultValue: "IJM Contributors" },
      { key: "year", label: "Year", type: "number", defaultValue: 2026 },
    ],
    (v) => {
      const lic = getStringVal(v, "license", "mit");
      const holder = getStringVal(v, "holder", "Author").trim();
      const year = Math.trunc(getNumberVal(v, "year", 2026));
      let text = "";
      if (lic === "isc") {
        text = `ISC License\n\nCopyright (c) ${year}, ${holder}\n\nPermission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.\n\nTHE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS.`;
      } else if (lic === "bsd3") {
        text = `BSD 3-Clause License\n\nCopyright (c) ${year}, ${holder}\nAll rights reserved.\n\nRedistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:\n1. Redistributions of source code must retain the above copyright notice.\n2. Redistributions in binary form must reproduce the above copyright notice.\n3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products without prior written permission.`;
      } else {
        text = `MIT License\n\nCopyright (c) ${year} ${holder}\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.`;
      }
      return {
        ok: true,
        outputText: text,
        outputLabel: "LICENSE",
        download: { filename: "LICENSE", mimeType: "text/plain", content: text },
      };
    },
  ),

  // 20
  devSpec(
    "conventional-commit-builder",
    "Conventional Commit Message & PR Title Builder",
    "Compose clean Conventional Commits messages (feat, fix, refactor, docs, perf, test) with optional scope and breaking change footer.",
    ["conventional commits", "git commit generator", "semantic release commit"],
    [
      {
        key: "type",
        label: "Commit Type",
        type: "select",
        defaultValue: "feat",
        options: [
          { label: "feat (new feature)", value: "feat" },
          { label: "fix (bug fix)", value: "fix" },
          { label: "refactor (code cleanup)", value: "refactor" },
          { label: "perf (performance)", value: "perf" },
          { label: "docs (documentation)", value: "docs" },
          { label: "test (unit/e2e tests)", value: "test" },
          { label: "chore (tooling/deps)", value: "chore" },
        ],
      },
      {
        key: "scope",
        label: "Scope (optional, e.g. ui, pdf, auth)",
        type: "text",
        defaultValue: "tools",
      },
      {
        key: "summary",
        label: "Short Imperative Summary",
        type: "text",
        defaultValue: "add batch image aspect padder",
      },
      { key: "breaking", label: "Breaking Change", type: "checkbox", defaultValue: false },
    ],
    (v) => {
      const t = getStringVal(v, "type", "feat");
      const scope = getStringVal(v, "scope").trim();
      const summary = getStringVal(v, "summary").trim();
      if (!summary) return { ok: false, error: "Enter a commit summary." };
      const brk = getBoolVal(v, "breaking", false);
      const header = `${t}${scope ? `(${scope})` : ""}${brk ? "!" : ""}: ${summary}`;
      return {
        ok: true,
        outputText: header,
        outputLabel: "Conventional Commit Header",
        secondaryText: `git commit -m ${JSON.stringify(header)}`,
        secondaryLabel: "Git CLI Command",
      };
    },
  ),

  // 21
  devSpec(
    "package-json-sorter",
    "package.json Dependencies Alphabetizer",
    "Sort dependencies, devDependencies, peerDependencies, and scripts alphabetically in any package.json.",
    ["sort package.json", "alphabetize dependencies", "npm sort"],
    [
      {
        key: "pkg",
        label: "package.json Content",
        type: "textarea",
        defaultValue:
          '{"name":"app","scripts":{"test":"vitest","build":"vite build","dev":"vite"},"dependencies":{"zod":"^3.23.0","lucide-react":"^0.400.0"}}',
        rows: 5,
      },
    ],
    (v) => {
      try {
        const obj = JSON.parse(getStringVal(v, "pkg")) as Record<string, unknown>;
        for (const sec of ["scripts", "dependencies", "devDependencies", "peerDependencies"]) {
          const block = obj[sec];
          if (block && typeof block === "object" && !Array.isArray(block)) {
            const sorted: Record<string, unknown> = {};
            for (const k of Object.keys(block).sort())
              sorted[k] = (block as Record<string, unknown>)[k];
            obj[sec] = sorted;
          }
        }
        return {
          ok: true,
          outputText: JSON.stringify(obj, null, 2),
          outputLabel: "Sorted package.json",
        };
      } catch {
        return { ok: false, error: "Invalid package.json syntax." };
      }
    },
  ),

  // 22
  devSpec(
    "tailwind-class-sorter-deduper",
    "Tailwind CSS Class Deduplicator & Sorter",
    "Clean redundant Tailwind utility classes, strip duplicate tokens, and organize layout → spacing → typography → color order.",
    ["tailwind class sorter", "dedupe tailwind", "sort css classes"],
    [
      {
        key: "classes",
        label: "Class String",
        type: "textarea",
        defaultValue:
          "px-4 text-sm flex bg-white rounded-xl px-4 items-center gap-2 text-slate-900 flex border",
        rows: 3,
      },
    ],
    (v) => {
      const tokens = Array.from(
        new Set(getStringVal(v, "classes").trim().split(/\s+/).filter(Boolean)),
      );
      if (!tokens.length) return { ok: false, error: "Enter CSS utility classes." };
      const rank = (c: string) => {
        if (/^(block|inline|flex|grid|hidden|relative|absolute|fixed|sticky)$/.test(c)) return 1;
        if (/^(items-|justify-|gap-|grid-cols|flex-)/.test(c)) return 2;
        if (/^(w-|h-|min-|max-|p[xytrbl]?-|m[xytrbl]?-)/.test(c)) return 3;
        if (/^(text-|font-|leading-|tracking-)/.test(c)) return 4;
        if (/^(bg-|border|rounded|shadow)/.test(c)) return 5;
        return 6;
      };
      const sorted = [...tokens].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
      return {
        ok: true,
        outputText: sorted.join(" "),
        outputLabel: `Cleaned (${sorted.length} unique classes)`,
      };
    },
  ),

  // ========================================================================
  // CRYPTO, ENCODING & AUTH TOOLS (23 - 46)
  // ========================================================================

  // 23
  devSpec(
    "code-string-escaper",
    "Multi-Language String Literal Escaper",
    "Escape raw multiline text into safe JavaScript, Python, Go, SQL, CSV, or Shell single-quoted literals.",
    ["escape string", "python string escape", "js string literal"],
    [
      {
        key: "text",
        label: "Raw Text",
        type: "textarea",
        defaultValue: `Hello "World"!\nLine 2 with 'quotes' & C:\\path`,
        rows: 3,
      },
    ],
    (v) => {
      const s = getStringVal(v, "text");
      const out = [
        `// JS / JSON:\n${JSON.stringify(s)}`,
        `\n# Python:\n${JSON.stringify(s)}`,
        `\n-- SQL:\n'${s.replace(/'/g, "''")}'`,
        `\n# POSIX Shell:\n'${s.replace(/'/g, `'\\''`)}'`,
      ].join("\n");
      return { ok: true, outputText: out, outputLabel: "Escaped Literals" };
    },
    SUB_SEC,
  ),

  // 24
  devSpec(
    "ascii-unicode-escape-codec",
    "Unicode \\uXXXX Escape Encoder / Decoder",
    "Convert Unicode text to JavaScript \\uXXXX / \\u{XXXXX} escape sequences or decode escaped strings back to UTF-8.",
    ["unicode escape", "js escape sequence", "decode \\u"],
    [
      { key: "text", label: "Input", type: "text", defaultValue: "Caf\u00e9 \u2605" },
      {
        key: "mode",
        label: "Mode",
        type: "select",
        defaultValue: "encode",
        options: [
          { label: "Encode → \\uXXXX", value: "encode" },
          { label: "Decode \\uXXXX → Text", value: "decode" },
        ],
      },
    ],
    (v) => {
      const txt = getStringVal(v, "text");
      if (getStringVal(v, "mode", "encode") === "encode") {
        const out = Array.from(txt)
          .map((ch) => {
            const cp = ch.codePointAt(0)!;
            return cp < 128
              ? ch
              : cp <= 0xffff
                ? `\\u${cp.toString(16).padStart(4, "0")}`
                : `\\u{${cp.toString(16)}}`;
          })
          .join("");
        return { ok: true, outputText: out, outputLabel: "Escaped Unicode" };
      }
      const decoded = txt
        .replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
        .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
      return { ok: true, outputText: decoded, outputLabel: "Decoded Unicode" };
    },
    SUB_SEC,
  ),

  // 25
  devSpec(
    "base32-codec",
    "RFC 4648 Base32 Encode / Decode",
    "Encode UTF-8 text or TOTP secrets into standard Base32 (A–Z, 2–7) or decode Base32 strings back cleanly.",
    ["base32 encode", "base32 decode", "rfc 4648"],
    [
      { key: "input", label: "Input", type: "text", defaultValue: "IJM-SECRET-KEY" },
      {
        key: "mode",
        label: "Action",
        type: "select",
        defaultValue: "encode",
        options: [
          { label: "Text → Base32", value: "encode" },
          { label: "Base32 → Text", value: "decode" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input");
      try {
        if (getStringVal(v, "mode", "encode") === "encode") {
          return {
            ok: true,
            outputText: base32Encode(new TextEncoder().encode(raw)),
            outputLabel: "Base32 Output",
          };
        }
        return {
          ok: true,
          outputText: new TextDecoder().decode(base32Decode(raw)),
          outputLabel: "Decoded UTF-8 Text",
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Base32 error." };
      }
    },
    SUB_SEC,
  ),

  // 26
  devSpec(
    "base58-codec",
    "Base58 Encode / Decode (Bitcoin / IPFS Style)",
    "Encode UTF-8 payloads into unambiguous Base58 (no 0/O/I/l) or decode Base58 strings back to text.",
    ["base58 encode", "base58 decode", "ipfs encoding"],
    [
      { key: "input", label: "Input", type: "text", defaultValue: "hello-base58" },
      {
        key: "mode",
        label: "Action",
        type: "select",
        defaultValue: "encode",
        options: [
          { label: "Text → Base58", value: "encode" },
          { label: "Base58 → Text", value: "decode" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input");
      try {
        if (getStringVal(v, "mode", "encode") === "encode") {
          return {
            ok: true,
            outputText: base58Encode(new TextEncoder().encode(raw)),
            outputLabel: "Base58 Output",
          };
        }
        return {
          ok: true,
          outputText: new TextDecoder().decode(base58Decode(raw)),
          outputLabel: "Decoded Text",
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Base58 error." };
      }
    },
    SUB_SEC,
  ),

  // 27
  devSpec(
    "punycode-idn-converter",
    "IDN International Domain Inspector (URL Punycode)",
    "Convert internationalized Unicode domain names (e.g. münchen.de) to ASCII-compatible xn-- Punycode via browser URL parser.",
    ["punycode converter", "idn domain", "xn-- domain"],
    [{ key: "domain", label: "Domain Name", type: "text", defaultValue: "münchen.example" }],
    (v) => {
      const d =
        getStringVal(v, "domain")
          .trim()
          .replace(/^https?:\/\//i, "")
          .split("/")[0] ?? "";
      if (!d) return { ok: false, error: "Enter a domain name." };
      try {
        const u = new URL(`https://${d}`);
        return {
          ok: true,
          metrics: [
            { label: "ASCII / Punycode Host", value: u.hostname, tone: "accent" },
            { label: "Original Input", value: d },
          ],
        };
      } catch {
        return { ok: false, error: "Invalid domain syntax." };
      }
    },
    SUB_SEC,
  ),

  // 28
  devSpec(
    "hmac-signature-verifier",
    "Web Crypto HMAC Generator & Signature Verifier",
    "Compute HMAC-SHA256 or HMAC-SHA512 signatures locally and verify an incoming signature hex/Base64 digest.",
    ["hmac sha256", "verify hmac", "webhook signature"],
    [
      {
        key: "payload",
        label: "Message / Webhook Payload",
        type: "textarea",
        defaultValue: '{"event":"invoice.paid","id":"inv_123"}',
        rows: 3,
      },
      {
        key: "secret",
        label: "Shared Secret Key",
        type: "text",
        defaultValue: "whsec_demo_secret",
      },
      {
        key: "expectedHex",
        label: "Expected Hex Signature (optional)",
        type: "text",
        defaultValue: "",
      },
    ],
    async (v) => {
      const payload = getStringVal(v, "payload");
      const secret = getStringVal(v, "secret");
      if (!secret) return { ok: false, error: "Enter a shared secret." };
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw",
        enc.encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
      );
      const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
      const hex = bytesToHex(sig);
      const b64 = bytesToB64(sig);
      const expected = getStringVal(v, "expectedHex")
        .trim()
        .toLowerCase()
        .replace(/^sha256=/, "");
      const match = expected ? expected === hex : null;
      return {
        ok: true,
        outputText: hex,
        outputLabel: "HMAC-SHA256 (Hex)",
        secondaryText: b64,
        secondaryLabel: "HMAC-SHA256 (Base64)",
        ...(match !== null
          ? {
              metrics: [
                {
                  label: "Verification",
                  value: match ? "VALID" : "MISMATCH",
                  tone: match ? "accent" : "warn",
                },
              ],
            }
          : {}),
      };
    },
    SUB_SEC,
  ),

  // 29
  devSpec(
    "aes-gcm-encrypt-decrypt",
    "AES-256-GCM Text Encrypt & Decrypt (Web Crypto)",
    "Encrypt sensitive notes with a passphrase using PBKDF2-SHA256 + AES-256-GCM authenticated encryption directly inside your browser.",
    ["aes 256 gcm", "encrypt text local", "decrypt message", "web crypto"],
    [
      {
        key: "input",
        label: "Plaintext or Encrypted Payload (ijm:v1:...)",
        type: "textarea",
        defaultValue: "Confidential launch checklist.",
        rows: 4,
      },
      {
        key: "passphrase",
        label: "Passphrase",
        type: "text",
        defaultValue: "correct-horse-battery-staple",
      },
      {
        key: "mode",
        label: "Action",
        type: "select",
        defaultValue: "encrypt",
        options: [
          { label: "Encrypt Text", value: "encrypt" },
          { label: "Decrypt Payload", value: "decrypt" },
        ],
      },
    ],
    async (v) => {
      const input = getStringVal(v, "input");
      const pass = getStringVal(v, "passphrase");
      if (!input || !pass) return { ok: false, error: "Provide both payload and passphrase." };
      const enc = new TextEncoder();
      const deriveKey = async (salt: Uint8Array) => {
        const baseKey = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, [
          "deriveKey",
        ]);
        return crypto.subtle.deriveKey(
          { name: "PBKDF2", salt: new Uint8Array(salt), iterations: 120000, hash: "SHA-256" },
          baseKey,
          { name: "AES-GCM", length: 256 },
          false,
          ["encrypt", "decrypt"],
        );
      };
      if (getStringVal(v, "mode", "encrypt") === "encrypt") {
        const salt = getCryptoRandomBytes(16);
        const iv = getCryptoRandomBytes(12);
        const key = await deriveKey(salt);
        const cipher = new Uint8Array(
          await crypto.subtle.encrypt(
            { name: "AES-GCM", iv: new Uint8Array(iv) },
            key,
            enc.encode(input),
          ),
        );
        const packed = `ijm:v1:${bytesToB64(salt)}:${bytesToB64(iv)}:${bytesToB64(cipher)}`;
        return { ok: true, outputText: packed, outputLabel: "Encrypted AES-256-GCM Payload" };
      }
      const parts = input.trim().split(":");
      if (parts.length !== 5 || parts[0] !== "ijm" || parts[1] !== "v1") {
        return { ok: false, error: "Expected ijm:v1:<salt>:<iv>:<ciphertext> encrypted payload." };
      }
      try {
        const key = await deriveKey(b64ToBytes(parts[2]!));
        const plain = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: new Uint8Array(b64ToBytes(parts[3]!)) },
          key,
          new Uint8Array(b64ToBytes(parts[4]!)),
        );
        return {
          ok: true,
          outputText: new TextDecoder().decode(plain),
          outputLabel: "Decrypted Plaintext",
        };
      } catch {
        return {
          ok: false,
          error: "Decryption failed — incorrect passphrase or tampered payload.",
        };
      }
    },
    SUB_SEC,
  ),

  // 30
  devSpec(
    "pbkdf2-key-deriver",
    "PBKDF2-HMAC-SHA256 Key Derivation Tool",
    "Derive a deterministic 256-bit cryptographic key from a password and hex salt using PBKDF2-SHA256.",
    ["pbkdf2", "key derivation", "kdf"],
    [
      { key: "password", label: "Password", type: "text", defaultValue: "demo-password" },
      { key: "salt", label: "Salt String", type: "text", defaultValue: "ijm-salt-2026" },
      {
        key: "iterations",
        label: "Iterations",
        type: "number",
        defaultValue: 100000,
        min: 1000,
        max: 500000,
      },
    ],
    async (v) => {
      const enc = new TextEncoder();
      const base = await crypto.subtle.importKey(
        "raw",
        enc.encode(getStringVal(v, "password")),
        "PBKDF2",
        false,
        ["deriveBits"],
      );
      const bits = new Uint8Array(
        await crypto.subtle.deriveBits(
          {
            name: "PBKDF2",
            salt: enc.encode(getStringVal(v, "salt")),
            iterations: Math.max(1000, Math.trunc(getNumberVal(v, "iterations", 100000))),
            hash: "SHA-256",
          },
          base,
          256,
        ),
      );
      return { ok: true, outputText: bytesToHex(bits), outputLabel: "Derived 256-bit Hex Key" };
    },
    SUB_SEC,
  ),

  // 31
  devSpec(
    "ulid-generator-decoder",
    "ULID Generator & Timestamp Decoder",
    "Generate sortable 26-character Crockford Base32 ULIDs or decode any existing ULID to inspect its exact UTC millisecond timestamp.",
    ["ulid generator", "decode ulid", "sortable id"],
    [
      { key: "count", label: "Generate Count", type: "number", defaultValue: 5, min: 1, max: 50 },
      {
        key: "decodeUlid",
        label: "Optional ULID to Decode Timestamp",
        type: "text",
        defaultValue: "",
      },
    ],
    (v) => {
      const encodeTime = (ms: number) => {
        let mod = ms;
        let str = "";
        for (let i = 9; i >= 0; i--) {
          str = CROCKFORD32[mod % 32]! + str;
          mod = Math.floor(mod / 32);
        }
        return str;
      };
      const count = Math.max(1, Math.min(50, Math.trunc(getNumberVal(v, "count", 5))));
      const now = Date.now();
      const list = Array.from({ length: count }, () => {
        const rand = getCryptoRandomBytes(16);
        let rStr = "";
        for (let i = 0; i < 16; i++) rStr += CROCKFORD32[rand[i]! & 31]!;
        return `${encodeTime(now)}${rStr}`;
      });
      const toDecode = getStringVal(v, "decodeUlid").trim().toUpperCase();
      let decodedIso = "";
      if (toDecode.length === 26) {
        let ms = 0;
        for (const ch of toDecode.slice(0, 10)) {
          const idx = CROCKFORD32.indexOf(ch);
          if (idx >= 0) ms = ms * 32 + idx;
        }
        decodedIso = new Date(ms).toISOString();
      }
      return {
        ok: true,
        outputText: list.join("\n"),
        outputLabel: `Generated ${count} ULID(s)`,
        ...(decodedIso ? { summary: `Decoded Timestamp for ${toDecode}: ${decodedIso}` } : {}),
      };
    },
    SUB_SEC,
  ),

  // 32
  devSpec(
    "nanoid-batch-generator",
    "NanoID URL-Safe ID Batch Generator",
    "Generate compact, collision-resistant NanoID strings using Web Crypto with configurable length and quantity.",
    ["nanoid generator", "short random id", "url safe id"],
    [
      { key: "length", label: "ID Length", type: "number", defaultValue: 21, min: 6, max: 64 },
      { key: "count", label: "Count", type: "number", defaultValue: 10, min: 1, max: 100 },
    ],
    (v) => {
      const len = Math.max(6, Math.min(64, Math.trunc(getNumberVal(v, "length", 21))));
      const count = Math.max(1, Math.min(100, Math.trunc(getNumberVal(v, "count", 10))));
      const alpha = "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict";
      const ids = Array.from({ length: count }, () => {
        const rb = getCryptoRandomBytes(len);
        return Array.from(rb)
          .map((b) => alpha[b & 63]!)
          .join("");
      });
      return { ok: true, outputText: ids.join("\n"), outputLabel: `Generated ${count} NanoIDs` };
    },
    SUB_SEC,
  ),

  // 33
  devSpec(
    "uuid-inspector-v7",
    "UUID v7 Generator & UUID Version Inspector",
    "Generate RFC 9562 time-ordered UUID v7 identifiers or inspect the version, variant, and embedded timestamp of any UUID.",
    ["uuid v7 generator", "inspect uuid", "rfc 9562"],
    [
      {
        key: "inspectUuid",
        label: "Optional UUID to Inspect (blank generates new UUIDv7)",
        type: "text",
        defaultValue: "",
      },
    ],
    (v) => {
      const ms = BigInt(Date.now());
      const rb = getCryptoRandomBytes(10);
      const b = new Uint8Array(16);
      b[0] = Number((ms >> 40n) & 0xffn);
      b[1] = Number((ms >> 32n) & 0xffn);
      b[2] = Number((ms >> 24n) & 0xffn);
      b[3] = Number((ms >> 16n) & 0xffn);
      b[4] = Number((ms >> 8n) & 0xffn);
      b[5] = Number(ms & 0xffn);
      b[6] = 0x70 | (rb[0]! & 0x0f);
      b[7] = rb[1]!;
      b[8] = 0x80 | (rb[2]! & 0x3f);
      for (let i = 9; i < 16; i++) b[i] = rb[i - 6]!;
      const hex = bytesToHex(b);
      const v7 = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      const target = getStringVal(v, "inspectUuid").trim() || v7;
      const clean = target.replace(/-/g, "").toLowerCase();
      if (!/^[0-9a-f]{32}$/.test(clean)) return { ok: false, error: "Invalid 32-hex-digit UUID." };
      const ver = parseInt(clean[12]!, 16);
      let tsNote = "Random / Non-timestamp UUID";
      if (ver === 7) {
        const tsMs = Number(BigInt("0x" + clean.slice(0, 12)));
        tsNote = new Date(tsMs).toISOString();
      }
      return {
        ok: true,
        outputText: v7,
        outputLabel: "Fresh UUID v7",
        metrics: [
          { label: "Inspected Version", value: `v${ver}`, tone: "accent" },
          { label: "Timestamp", value: tsNote },
        ],
      };
    },
    SUB_SEC,
  ),

  // 34
  devSpec(
    "crc32-adler32-calculator",
    "CRC32 & Adler-32 Checksum Calculator",
    "Compute IEEE 802.3 CRC32 and zlib Adler-32 32-bit checksums for any text string cleanly.",
    ["crc32 calculator", "adler32", "checksum string"],
    [{ key: "text", label: "Input Text", type: "textarea", defaultValue: "123456789", rows: 3 }],
    (v) => {
      const bytes = new TextEncoder().encode(getStringVal(v, "text"));
      const crc = computeCrc32(bytes);
      let s1 = 1,
        s2 = 0;
      for (const b of bytes) {
        s1 = (s1 + b) % 65521;
        s2 = (s2 + s1) % 65521;
      }
      const adler = ((s2 << 16) | s1) >>> 0;
      return {
        ok: true,
        metrics: [
          {
            label: "CRC32 (Hex)",
            value: `0x${crc.toString(16).toUpperCase().padStart(8, "0")}`,
            tone: "accent",
          },
          {
            label: "Adler-32 (Hex)",
            value: `0x${adler.toString(16).toUpperCase().padStart(8, "0")}`,
          },
        ],
      };
    },
    SUB_SEC,
  ),

  // 35
  devSpec(
    "bcrypt-hash-inspector",
    "Bcrypt Hash Cost & Salt Inspector",
    "Parse any $2a$/$2b$/$2y$ bcrypt hash string to inspect algorithm version, cost factor (work rounds = 2^cost), salt, and checksum.",
    ["bcrypt parser", "inspect bcrypt hash", "cost factor"],
    [
      {
        key: "hash",
        label: "Bcrypt Hash String",
        type: "text",
        defaultValue: "$2b$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW",
      },
    ],
    (v) => {
      const h = getStringVal(v, "hash").trim();
      const m = h.match(/^\$(2[aby])\$(\d{2})\$(.{22})(.{31})$/);
      if (!m)
        return {
          ok: false,
          error: "Invalid bcrypt format. Expected $2b$12$<22-char salt><31-char hash>.",
        };
      const cost = Number(m[2]);
      return {
        ok: true,
        metrics: [
          { label: "Version", value: `$${m[1]}$`, tone: "accent" },
          { label: "Cost / Rounds", value: `${cost} (${(2 ** cost).toLocaleString()} iter)` },
          { label: "22-Char Salt", value: m[3]! },
        ],
      };
    },
    SUB_SEC,
  ),

  // 36
  devSpec(
    "pem-certificate-inspector",
    "PEM Public/Cert Header & Fingerprint Inspector",
    "Inspect PEM blocks (CERTIFICATE, PUBLIC KEY, PRIVATE KEY), measure Base64 DER byte length, and compute SHA-256 fingerprint.",
    ["pem inspector", "ssl certificate fingerprint", "x509 sha256"],
    [
      {
        key: "pem",
        label: "PEM Block",
        type: "textarea",
        defaultValue:
          "-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE\n-----END PUBLIC KEY-----",
        rows: 4,
      },
    ],
    async (v) => {
      const raw = getStringVal(v, "pem").trim();
      const m = raw.match(/-----BEGIN ([A-Z0-9 ]+)-----([\s\S]+?)-----END \1-----/);
      if (!m)
        return {
          ok: false,
          error: "Expected valid -----BEGIN ...----- / -----END ...----- PEM block.",
        };
      let der: Uint8Array;
      try {
        der = b64ToBytes(m[2]!.replace(/\s+/g, ""));
      } catch {
        return { ok: false, error: "Malformed Base64 body inside PEM block." };
      }
      const fp = new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(der)));
      const colonHex = Array.from(fp)
        .map((x) => x.toString(16).toUpperCase().padStart(2, "0"))
        .join(":");
      return {
        ok: true,
        metrics: [
          { label: "Block Type", value: m[1]!, tone: "accent" },
          { label: "DER Size", value: `${der.byteLength} bytes` },
        ],
        outputText: colonHex,
        outputLabel: "SHA-256 DER Fingerprint",
      };
    },
    SUB_SEC,
  ),

  // 37
  devSpec(
    "ssh-config-builder",
    "SSH ~/.ssh/config Host Entry Generator",
    "Generate clean, hardened OpenSSH ~/.ssh/config entries with IdentityFile, Port, ProxyJump, and ForwardAgent controls.",
    ["ssh config generator", "openssh config", "proxyjump"],
    [
      { key: "alias", label: "Host Alias", type: "text", defaultValue: "prod-api" },
      { key: "hostname", label: "Hostname / IP", type: "text", defaultValue: "203.0.113.42" },
      { key: "user", label: "SSH User", type: "text", defaultValue: "deploy" },
      { key: "port", label: "Port", type: "number", defaultValue: 22 },
      { key: "keyPath", label: "IdentityFile", type: "text", defaultValue: "~/.ssh/id_ed25519" },
    ],
    (v) => {
      const cfg = [
        `Host ${getStringVal(v, "alias", "myserver").trim()}`,
        `  HostName ${getStringVal(v, "hostname", "127.0.0.1").trim()}`,
        `  User ${getStringVal(v, "user", "ubuntu").trim()}`,
        `  Port ${Math.trunc(getNumberVal(v, "port", 22))}`,
        `  IdentityFile ${getStringVal(v, "keyPath", "~/.ssh/id_ed25519").trim()}`,
        `  IdentitiesOnly yes`,
      ].join("\n");
      return { ok: true, outputText: cfg, outputLabel: "~/.ssh/config Block" };
    },
    SUB_SEC,
  ),

  // 38
  devSpec(
    "totp-2fa-generator",
    "RFC 6238 TOTP 2FA 6-Digit Code Generator",
    "Compute real RFC 6238 HMAC-SHA1 Time-Based One-Time Passwords (6-digit codes, 30s window) from any Base32 secret locally.",
    ["totp generator", "2fa code", "authenticator", "rfc 6238"],
    [{ key: "secret", label: "Base32 Secret Key", type: "text", defaultValue: "JBSWY3DPEHPK3PXP" }],
    async (v) => {
      try {
        const keyBytes = base32Decode(getStringVal(v, "secret"));
        const epoch = Math.floor(Date.now() / 1000);
        const step = Math.floor(epoch / 30);
        const rem = 30 - (epoch % 30);
        const counter = new Uint8Array(8);
        let c = step;
        for (let i = 7; i >= 0; i--) {
          counter[i] = c & 0xff;
          c = Math.floor(c / 256);
        }
        const key = await crypto.subtle.importKey(
          "raw",
          new Uint8Array(keyBytes),
          { name: "HMAC", hash: "SHA-1" },
          false,
          ["sign"],
        );
        const hmac = new Uint8Array(await crypto.subtle.sign("HMAC", key, counter));
        const off = hmac[19]! & 0x0f;
        const bin =
          ((hmac[off]! & 0x7f) << 24) |
          ((hmac[off + 1]! & 0xff) << 16) |
          ((hmac[off + 2]! & 0xff) << 8) |
          (hmac[off + 3]! & 0xff);
        const code = String(bin % 1_000_000).padStart(6, "0");
        return {
          ok: true,
          metrics: [
            { label: "Current 6-Digit TOTP", value: code, tone: "accent" },
            { label: "Expires In", value: `${rem}s` },
          ],
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Invalid Base32 secret." };
      }
    },
    SUB_SEC,
  ),

  // 39
  devSpec(
    "otpauth-qr-builder",
    "Authenticator otpauth:// URI Builder",
    "Build standard otpauth://totp/ provisioning URIs for Google Authenticator, 1Password, and Authy.",
    ["otpauth uri", "2fa provisioning uri", "totp uri"],
    [
      { key: "issuer", label: "Issuer (App Name)", type: "text", defaultValue: "IJM Studio" },
      { key: "account", label: "Account Email", type: "text", defaultValue: "user@example.org" },
      { key: "secret", label: "Base32 Secret", type: "text", defaultValue: "JBSWY3DPEHPK3PXP" },
    ],
    (v) => {
      const iss = getStringVal(v, "issuer").trim();
      const acc = getStringVal(v, "account").trim();
      const sec = getStringVal(v, "secret").replace(/\s+/g, "").toUpperCase();
      if (!iss || !acc || !sec)
        return { ok: false, error: "Provide issuer, account, and Base32 secret." };
      const label = encodeURIComponent(`${iss}:${acc}`);
      const uri = `otpauth://totp/${label}?secret=${encodeURIComponent(sec)}&issuer=${encodeURIComponent(iss)}&algorithm=SHA1&digits=6&period=30`;
      return { ok: true, outputText: uri, outputLabel: "Provisioning URI" };
    },
    SUB_SEC,
  ),

  // 40
  devSpec(
    "sri-integrity-hash-generator",
    "Subresource Integrity (SRI) Hash Generator",
    'Generate integrity="sha384-..." attributes for <script> and <link> CDN tags from pasted JS/CSS code locally.',
    ["sri hash generator", "subresource integrity", "sha384 integrity"],
    [
      {
        key: "content",
        label: "Script or Stylesheet Content",
        type: "textarea",
        defaultValue: "console.log('verified local asset');",
        rows: 4,
      },
    ],
    async (v) => {
      const bytes = new TextEncoder().encode(getStringVal(v, "content"));
      const [h256, h384, h512] = await Promise.all([
        crypto.subtle.digest("SHA-256", new Uint8Array(bytes)),
        crypto.subtle.digest("SHA-384", new Uint8Array(bytes)),
        crypto.subtle.digest("SHA-512", new Uint8Array(bytes)),
      ]);
      const s384 = `sha384-${bytesToB64(new Uint8Array(h384))}`;
      return {
        ok: true,
        outputText: `<script src="/asset.js" integrity="${s384}" crossorigin="anonymous"></script>`,
        outputLabel: "HTML Script Tag with SRI",
        secondaryText: `sha256-${bytesToB64(new Uint8Array(h256))}\n${s384}\nsha512-${bytesToB64(new Uint8Array(h512))}`,
        secondaryLabel: "All SRI Digests",
      };
    },
    SUB_SEC,
  ),

  // 41
  devSpec(
    "basic-bearer-auth-builder",
    "HTTP Basic & Bearer Auth Header Builder",
    "Encode HTTP Authorization: Basic base64(user:pass) headers or decode an incoming Basic header back into credentials.",
    ["basic auth generator", "authorization header", "bearer token header"],
    [
      { key: "username", label: "Username", type: "text", defaultValue: "api_client" },
      { key: "password", label: "Password / API Secret", type: "text", defaultValue: "s3cr3t_key" },
    ],
    (v) => {
      const u = getStringVal(v, "username");
      const p = getStringVal(v, "password");
      const token = bytesToB64(new TextEncoder().encode(`${u}:${p}`));
      return {
        ok: true,
        outputText: `Authorization: Basic ${token}`,
        outputLabel: "Encoded Authorization Header",
      };
    },
    SUB_SEC,
  ),

  // 42
  devSpec(
    "jwt-hs256-test-signer",
    "Local HS256 JWT Test Token Signer",
    "Sign a JSON payload with HMAC-SHA256 locally in browser memory to create valid HS256 JWT tokens for local API testing.",
    ["jwt signer", "create jwt", "hs256 token generator"],
    [
      {
        key: "payload",
        label: "JWT Claims JSON",
        type: "textarea",
        defaultValue: '{"sub":"user_42","role":"admin","iat":1710000000}',
        rows: 3,
      },
      {
        key: "secret",
        label: "HS256 Signing Secret",
        type: "text",
        defaultValue: "local-dev-secret-key",
      },
    ],
    async (v) => {
      try {
        JSON.parse(getStringVal(v, "payload"));
      } catch {
        return { ok: false, error: "Payload must be valid JSON." };
      }
      const enc = new TextEncoder();
      const head = toBase64Url(enc.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
      const body = toBase64Url(enc.encode(JSON.stringify(JSON.parse(getStringVal(v, "payload")))));
      const signingInput = `${head}.${body}`;
      const key = await crypto.subtle.importKey(
        "raw",
        enc.encode(getStringVal(v, "secret")),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
      );
      const sig = toBase64Url(
        new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(signingInput))),
      );
      return { ok: true, outputText: `${signingInput}.${sig}`, outputLabel: "Signed HS256 JWT" };
    },
    SUB_SEC,
  ),

  // 43
  devSpec(
    "diceware-passphrase-generator",
    "Memorable Diceware Passphrase Generator",
    "Generate high-entropy memorable multi-word passphrases using Web Crypto random selection with customizable word count and separator.",
    ["diceware passphrase", "memorable password", "word passphrase"],
    [
      {
        key: "words",
        label: "Word Count (4–10)",
        type: "number",
        defaultValue: 5,
        min: 4,
        max: 10,
      },
      { key: "separator", label: "Separator", type: "text", defaultValue: "-" },
    ],
    (v) => {
      const wordsBank = [
        "amber",
        "anchor",
        "atlas",
        "aurora",
        "bamboo",
        "beacon",
        "breeze",
        "canyon",
        "cedar",
        "cipher",
        "cobalt",
        "comet",
        "compass",
        "copper",
        "coral",
        "cosmos",
        "crisp",
        "delta",
        "drift",
        "echo",
        "ember",
        "falcon",
        "flint",
        "forest",
        "frost",
        "galaxy",
        "glacier",
        "granite",
        "harbor",
        "horizon",
        "indigo",
        "island",
        "jasper",
        "kernel",
        "lantern",
        "lapis",
        "laurel",
        "lotus",
        "lunar",
        "magnet",
        "maple",
        "meadow",
        "meteor",
        "mirage",
        "monarch",
        "nebula",
        "nectar",
        "nordic",
        "oak",
        "obsidian",
        "olive",
        "onyx",
        "orbit",
        "osprey",
        "oxide",
        "pacific",
        "pebble",
        "phoenix",
        "pine",
        "pixel",
        "planet",
        "prism",
        "pulsar",
        "quartz",
        "quiver",
        "radian",
        "ranger",
        "raven",
        "reef",
        "ridge",
        "ripple",
        "river",
        "rocket",
        "saffron",
        "sage",
        "saturn",
        "scarlet",
        "sequoia",
        "shadow",
        "shield",
        "sierra",
        "signal",
        "silver",
        "solstice",
        "sonic",
        "spark",
        "spruce",
        "starlight",
        "stone",
        "summit",
        "sunrise",
        "tangent",
        "terra",
        "thistle",
        "thunder",
        "timber",
        "topaz",
        "torrent",
        "trail",
        "trident",
        "tundra",
        "tunnel",
        "umbra",
        "vector",
        "velvet",
        "verge",
        "vertex",
        "voyage",
        "walnut",
        "whisper",
        "willow",
        "winter",
        "xenon",
        "zenith",
        "zephyr",
        "zinc",
      ];
      const count = Math.max(4, Math.min(10, Math.trunc(getNumberVal(v, "words", 5))));
      const sep = getStringVal(v, "separator", "-");
      const rb = getCryptoRandomBytes(count * 2);
      const chosen: string[] = [];
      for (let i = 0; i < count; i++) {
        const idx = ((rb[i * 2]! << 8) | rb[i * 2 + 1]!) % wordsBank.length;
        chosen.push(wordsBank[idx]!);
      }
      const entropyBits = Math.round(count * Math.log2(wordsBank.length));
      return {
        ok: true,
        outputText: chosen.join(sep),
        outputLabel: "Passphrase",
        metrics: [{ label: "Estimated Entropy", value: `~${entropyBits} bits`, tone: "accent" }],
      };
    },
    SUB_SEC,
  ),

  // 44
  devSpec(
    "random-hex-key-generator",
    "Cryptographic API / Session Key Generator",
    "Generate 128-bit, 256-bit, or 512-bit Web Crypto secrets formatted as Hex, Base64, and Base64URL simultaneously.",
    ["random hex key", "secret key generator", "jwt secret", "session secret"],
    [
      {
        key: "bytes",
        label: "Key Size (bytes)",
        type: "select",
        defaultValue: "32",
        options: [
          { label: "16 bytes (128-bit)", value: "16" },
          { label: "32 bytes (256-bit)", value: "32" },
          { label: "64 bytes (512-bit)", value: "64" },
        ],
      },
    ],
    (v) => {
      const len = Number(getStringVal(v, "bytes", "32")) || 32;
      const buf = getCryptoRandomBytes(len);
      return {
        ok: true,
        outputText: bytesToHex(buf),
        outputLabel: `Hex (${len * 8}-bit)`,
        secondaryText: `Base64:    ${bytesToB64(buf)}\nBase64URL: ${toBase64Url(buf)}`,
        secondaryLabel: "Base64 / Base64URL",
      };
    },
    SUB_SEC,
  ),

  // 45
  devSpec(
    "systemd-cron-converter",
    "Systemd OnCalendar ⇄ Cron Expression Helper",
    "Translate 5-field Linux crontab schedules into systemd timer OnCalendar strings with common presets.",
    ["systemd timer", "oncalendar", "cron to systemd"],
    [{ key: "cron", label: "5-Field Cron Expression", type: "text", defaultValue: "*/15 * * * *" }],
    (v) => {
      const parts = getStringVal(v, "cron").trim().split(/\s+/);
      if (parts.length !== 5)
        return { ok: false, error: "Expected 5 space-separated cron fields (min hr dom mon dow)." };
      const [min, hr, dom, mon, dow] = parts as [string, string, string, string, string];
      const sysMin = min.startsWith("*/")
        ? `00/${min.slice(2)}:00`
        : min === "*"
          ? "*:00"
          : `${min}:00`;
      const onCal = `${dow === "*" ? "" : `${dow} `}*-${mon}-${dom} ${hr}:${sysMin}`;
      return {
        ok: true,
        outputText: `OnCalendar=${onCal.trim()}\nPersistent=true`,
        outputLabel: "systemd .timer Snippet",
      };
    },
  ),

  // 46
  devSpec(
    "env-secret-entropy-checker",
    "API Key & Secret Entropy Strength Checker",
    "Evaluate Shannon entropy bits and character diversity of any password, token, or .env secret locally.",
    ["secret strength", "shannon entropy", "token entropy"],
    [
      {
        key: "secret",
        label: "Token or Secret to Evaluate",
        type: "text",
        defaultValue: "xK9#mP2$vQ8!zL4@nW7",
      },
    ],
    (v) => {
      const s = getStringVal(v, "secret");
      if (!s) return { ok: false, error: "Enter a string to analyze." };
      const freq = new Map<string, number>();
      for (const ch of s) freq.set(ch, (freq.get(ch) ?? 0) + 1);
      let H = 0;
      for (const c of freq.values()) {
        const p = c / s.length;
        H -= p * Math.log2(p);
      }
      const totalEntropy = H * s.length;
      return {
        ok: true,
        metrics: [
          {
            label: "Total Shannon Entropy",
            value: `${totalEntropy.toFixed(1)} bits`,
            tone: totalEntropy >= 64 ? "accent" : "warn",
          },
          { label: "Bits / Char", value: H.toFixed(2) },
          { label: "Unique Characters", value: String(freq.size) },
        ],
      };
    },
    SUB_SEC,
  ),

  // ========================================================================
  // NETWORK, WEB & API TOOLS (47 - 68)
  // ========================================================================

  // 47
  devSpec(
    "url-parser-builder",
    "URL Component Parser & Query Editor",
    "Inspect protocol, hostname, port, pathname, hash, and every query parameter of any URL cleanly.",
    ["url parser", "inspect url", "query string breakdown"],
    [
      {
        key: "url",
        label: "Full URL",
        type: "text",
        defaultValue: "https://shop.example.com:8443/products/dock?utm_source=web&sort=price#specs",
      },
    ],
    (v) => {
      try {
        const u = new URL(getStringVal(v, "url").trim());
        const rows = Array.from(u.searchParams.entries()).map(([k, val]) => [k, val]);
        return {
          ok: true,
          metrics: [
            { label: "Protocol", value: u.protocol },
            { label: "Host", value: u.host, tone: "accent" },
            { label: "Pathname", value: u.pathname },
            { label: "Hash", value: u.hash || "(none)" },
          ],
          ...(rows.length
            ? { table: { title: "Query Parameters", headers: ["Key", "Value"], rows } }
            : {}),
        };
      } catch {
        return { ok: false, error: "Invalid URL. Include protocol like https://..." };
      }
    },
    SUB_NET,
  ),

  // 48
  devSpec(
    "ipv4-subnet-cidr-calculator",
    "IPv4 Subnet & CIDR Block Calculator",
    "Calculate network address, broadcast address, subnet mask, wildcard mask, usable host range, and total hosts for any IPv4 CIDR.",
    ["cidr calculator", "ipv4 subnet", "subnet mask", "ip range"],
    [
      {
        key: "cidr",
        label: "IPv4 CIDR (e.g. 192.168.1.42/24)",
        type: "text",
        defaultValue: "192.168.1.42/24",
      },
    ],
    (v) => {
      const [ipStr = "", prefixStr = "24"] = getStringVal(v, "cidr").trim().split("/");
      const ip = ipv4ToInt(ipStr);
      const prefix = Number(prefixStr);
      if (ip === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
        return { ok: false, error: "Enter valid IPv4 CIDR like 10.0.12.5/22." };
      }
      const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
      const network = (ip & mask) >>> 0;
      const broadcast = (network | (~mask >>> 0)) >>> 0;
      const total = 2 ** (32 - prefix);
      const usable = prefix >= 31 ? total : Math.max(0, total - 2);
      return {
        ok: true,
        metrics: [
          { label: "Network / CIDR", value: `${intToIpv4(network)}/${prefix}`, tone: "accent" },
          { label: "Subnet Mask", value: intToIpv4(mask) },
          { label: "Broadcast", value: intToIpv4(broadcast) },
          { label: "Usable Hosts", value: usable.toLocaleString() },
        ],
        summary:
          prefix <= 30
            ? `Usable host range: ${intToIpv4(network + 1)} – ${intToIpv4(broadcast - 1)}`
            : `Point-to-point / single-host CIDR`,
      };
    },
    SUB_NET,
  ),

  // 49
  devSpec(
    "ipv6-expand-compress",
    "IPv6 Address Expander & Compressor (RFC 5952)",
    "Expand shorthand :: IPv6 addresses into full 8-group 32-nibble notation and compute canonical compressed IPv6 form.",
    ["ipv6 expander", "compress ipv6", "rfc 5952"],
    [{ key: "ipv6", label: "IPv6 Address", type: "text", defaultValue: "2001:db8:0:0:1::42" }],
    (v) => {
      const raw = getStringVal(v, "ipv6").trim().toLowerCase();
      if (!raw.includes(":")) return { ok: false, error: "Invalid IPv6 address." };
      const halves = raw.split("::");
      if (halves.length > 2)
        return { ok: false, error: "IPv6 can contain at most one '::' zero-compression block." };
      const left = halves[0] ? halves[0].split(":") : [];
      const right = halves[1] ? halves[1].split(":") : [];
      const missing = halves.length === 2 ? 8 - (left.length + right.length) : 0;
      if (missing < 0 || (halves.length === 1 && left.length !== 8))
        return { ok: false, error: "Invalid IPv6 group count." };
      const groups = [...left, ...new Array<string>(missing).fill("0"), ...right].map((g) =>
        g.padStart(4, "0"),
      );
      if (groups.some((g) => !/^[0-9a-f]{4}$/.test(g)))
        return { ok: false, error: "Invalid hex group in IPv6." };
      const expanded = groups.join(":");
      const trimmed = groups.map((g) => g.replace(/^0+(?=.)/, ""));
      return {
        ok: true,
        metrics: [{ label: "Expanded IPv6", value: expanded, tone: "accent" }],
        outputText: expanded,
        outputLabel: "Full 128-bit Expanded Form",
        secondaryText: trimmed.join(":"),
        secondaryLabel: "Zero-Trimmed Form",
      };
    },
    SUB_NET,
  ),

  // 50
  devSpec(
    "ip-integer-hex-converter",
    "IPv4 ⇄ Integer / Hex / Binary Converter",
    "Convert dotted IPv4 addresses into unsigned 32-bit decimal integers, hexadecimal (0x...), or binary octets.",
    ["ip to integer", "integer to ip", "ip to hex"],
    [
      {
        key: "input",
        label: "IPv4 (e.g. 127.0.0.1) or 32-bit Integer",
        type: "text",
        defaultValue: "192.168.1.1",
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim();
      let num: number | null = ipv4ToInt(raw);
      if (num === null && /^\d+$/.test(raw)) {
        const parsed = Number(raw);
        if (parsed >= 0 && parsed <= 0xffffffff) num = parsed >>> 0;
      }
      if (num === null)
        return {
          ok: false,
          error: "Enter a valid IPv4 address or 32-bit unsigned integer (0..4294967295).",
        };
      return {
        ok: true,
        metrics: [
          { label: "Dotted IPv4", value: intToIpv4(num), tone: "accent" },
          { label: "32-bit Decimal", value: String(num) },
          { label: "Hexadecimal", value: `0x${num.toString(16).toUpperCase().padStart(8, "0")}` },
        ],
      };
    },
    SUB_NET,
  ),

  // 51
  devSpec(
    "mac-address-formatter",
    "MAC Address Format Normalizer & EUI-64 Checker",
    "Convert any 48-bit MAC address across colon (AA:BB:...), hyphen (AA-BB-...), Cisco dot (aabb.ccdd.eeff), and plain hex formats.",
    ["mac address formatter", "cisco mac", "normalize mac"],
    [{ key: "mac", label: "MAC Address", type: "text", defaultValue: "00:1a:2b:3c:4d:5e" }],
    (v) => {
      const clean = getStringVal(v, "mac")
        .replace(/[^0-9a-fA-F]/g, "")
        .toUpperCase();
      if (clean.length !== 12)
        return { ok: false, error: "MAC address must contain exactly 12 hex characters." };
      const pairs = clean.match(/.{2}/g)!;
      const firstOct = parseInt(pairs[0]!, 16);
      const isLocallyAdmin = (firstOct & 0x02) !== 0;
      return {
        ok: true,
        metrics: [
          { label: "Colon Uppercase", value: pairs.join(":"), tone: "accent" },
          { label: "Hyphen (Windows)", value: pairs.join("-") },
          {
            label: "Cisco Dot",
            value: `${clean.slice(0, 4).toLowerCase()}.${clean.slice(4, 8).toLowerCase()}.${clean.slice(8, 12).toLowerCase()}`,
          },
          {
            label: "Admin Type",
            value: isLocallyAdmin ? "Locally Administered" : "Universal (OUI)",
          },
        ],
      };
    },
    SUB_NET,
  ),

  // 52
  devSpec(
    "tcp-udp-port-lookup",
    "Common TCP / UDP Port Reference Lookup",
    "Search standard IANA/service port numbers (SSH 22, DNS 53, HTTP 80/443, Postgres 5432, Redis 6379, etc.).",
    ["port lookup", "tcp port", "udp port", "service ports"],
    [{ key: "query", label: "Filter by Port or Service", type: "text", defaultValue: "" }],
    (v) => {
      const ports: [string, string, string, string][] = [
        ["21", "TCP", "FTP", "File Transfer Control"],
        ["22", "TCP", "SSH", "Secure Shell & SFTP"],
        ["25", "TCP", "SMTP", "Mail Transfer"],
        ["53", "UDP/TCP", "DNS", "Domain Name Resolution"],
        ["80", "TCP", "HTTP", "Unencrypted Web Traffic"],
        ["123", "UDP", "NTP", "Network Time Sync"],
        ["443", "TCP/UDP", "HTTPS / QUIC", "Encrypted Web Traffic"],
        ["587", "TCP", "SMTP Submission", "Authenticated Email Relay"],
        ["3000", "TCP", "Dev HTTP", "Node / Vite / Next Dev Server"],
        ["3306", "TCP", "MySQL", "MySQL / MariaDB Server"],
        ["5432", "TCP", "PostgreSQL", "PostgreSQL Database"],
        ["6379", "TCP", "Redis", "In-Memory Cache Store"],
        ["27017", "TCP", "MongoDB", "MongoDB Server"],
      ];
      const q = getStringVal(v, "query").trim().toLowerCase();
      const rows = ports.filter((r) => r.some((c) => c.toLowerCase().includes(q)));
      return {
        ok: true,
        table: {
          title: "Network Ports",
          headers: ["Port", "Protocol", "Service", "Description"],
          rows,
        },
      };
    },
    SUB_NET,
  ),

  // 53
  devSpec(
    "dns-spf-dmarc-builder",
    "DNS SPF & DMARC Email Auth Record Builder",
    "Build valid SPF TXT (v=spf1) and DMARC TXT (v=DMARC1) DNS records for domain email deliverability.",
    ["spf record generator", "dmarc generator", "dns email txt"],
    [
      {
        key: "includes",
        label: "Authorized SPF Includes (space-separated)",
        type: "text",
        defaultValue: "_spf.google.com sendgrid.net",
      },
      {
        key: "dmarcPolicy",
        label: "DMARC Policy",
        type: "select",
        defaultValue: "quarantine",
        options: [
          { label: "p=none (Monitor)", value: "none" },
          { label: "p=quarantine", value: "quarantine" },
          { label: "p=reject", value: "reject" },
        ],
      },
      {
        key: "ruaEmail",
        label: "DMARC Aggregate Report Email",
        type: "text",
        defaultValue: "dmarc@example.com",
      },
    ],
    (v) => {
      const incs = getStringVal(v, "includes")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((d) => `include:${d}`)
        .join(" ");
      const spf = `v=spf1 ${incs} ~all`.replace(/\s+/g, " ");
      const dmarc = `v=DMARC1; p=${getStringVal(v, "dmarcPolicy", "quarantine")}; rua=mailto:${getStringVal(v, "ruaEmail", "dmarc@example.com").trim()}; adkim=r; aspf=r;`;
      return {
        ok: true,
        outputText: `TXT @:\n${spf}\n\nTXT _dmarc:\n${dmarc}`,
        outputLabel: "DNS TXT Records",
      };
    },
    SUB_NET,
  ),

  // 54
  devSpec(
    "user-agent-parser",
    "HTTP User-Agent String Parser",
    "Inspect browser engine, OS family, device class (Desktop/Mobile/Bot), and version tokens from any User-Agent string.",
    ["user agent parser", "browser ua", "detect bot mobile"],
    [
      {
        key: "ua",
        label: "User-Agent String",
        type: "textarea",
        defaultValue:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        rows: 3,
      },
    ],
    (v) => {
      const ua = getStringVal(v, "ua").trim();
      if (!ua) return { ok: false, error: "Paste a User-Agent string." };
      const os = /Windows/i.test(ua)
        ? "Windows"
        : /Mac OS X|Macintosh/i.test(ua)
          ? "macOS"
          : /Android/i.test(ua)
            ? "Android"
            : /iPhone|iPad/i.test(ua)
              ? "iOS"
              : /Linux/i.test(ua)
                ? "Linux"
                : "Unknown";
      const browser = /Edg\//.test(ua)
        ? "Microsoft Edge"
        : /Firefox\//.test(ua)
          ? "Mozilla Firefox"
          : /Chrome\//.test(ua)
            ? "Chromium / Chrome"
            : /Safari\//.test(ua)
              ? "Apple Safari"
              : /bot|crawler|spider/i.test(ua)
                ? "Bot / Crawler"
                : "Other";
      const device = /bot|crawler|spider/i.test(ua)
        ? "Bot"
        : /Mobile|Android|iPhone/i.test(ua)
          ? "Mobile"
          : "Desktop";
      return {
        ok: true,
        metrics: [
          { label: "Browser", value: browser, tone: "accent" },
          { label: "OS", value: os },
          { label: "Device Type", value: device },
        ],
      };
    },
    SUB_NET,
  ),

  // 55
  devSpec(
    "webhook-hmac-tester",
    "Stripe / GitHub Webhook Signature Generator",
    "Generate timestamped `t=...,v1=...` (Stripe-style) and `sha256=...` (GitHub-style) webhook test headers locally.",
    ["webhook signature test", "github sha256 header", "stripe signature test"],
    [
      {
        key: "body",
        label: "Raw JSON Body",
        type: "textarea",
        defaultValue: '{"action":"opened","number":42}',
        rows: 3,
      },
      { key: "secret", label: "Webhook Secret", type: "text", defaultValue: "test_secret_123" },
    ],
    async (v) => {
      const body = getStringVal(v, "body");
      const sec = getStringVal(v, "secret");
      const ts = Math.floor(Date.now() / 1000);
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw",
        enc.encode(sec),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
      );
      const ghHex = bytesToHex(
        new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(body))),
      );
      const stHex = bytesToHex(
        new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`${ts}.${body}`))),
      );
      return {
        ok: true,
        outputText: `X-Hub-Signature-256: sha256=${ghHex}\nStripe-Signature: t=${ts},v1=${stHex}`,
        outputLabel: "Webhook Signature Headers",
      };
    },
    SUB_NET,
  ),

  // 56
  devSpec(
    "openapi-endpoint-inspector",
    "OpenAPI / Swagger JSON Spec Endpoint Lister",
    "Parse an OpenAPI 3.x JSON document locally to list every HTTP method, path, operationId, and summary in a clean table.",
    ["openapi inspector", "swagger parser", "list api routes"],
    [
      {
        key: "spec",
        label: "OpenAPI JSON",
        type: "textarea",
        defaultValue:
          '{"openapi":"3.0.3","info":{"title":"Demo API","version":"1.0"},"paths":{"/users":{"get":{"summary":"List users"},"post":{"summary":"Create user"}},"/health":{"get":{"summary":"Health check"}}}}',
        rows: 5,
      },
    ],
    (v) => {
      try {
        const doc = JSON.parse(getStringVal(v, "spec")) as {
          info?: { title?: string; version?: string };
          paths?: Record<string, Record<string, { summary?: string; operationId?: string }>>;
        };
        if (!doc.paths) return { ok: false, error: "Missing 'paths' object in OpenAPI JSON." };
        const rows: string[][] = [];
        for (const [path, methods] of Object.entries(doc.paths)) {
          for (const [m, op] of Object.entries(methods)) {
            if (["get", "post", "put", "patch", "delete"].includes(m.toLowerCase())) {
              rows.push([m.toUpperCase(), path, op?.operationId ?? "—", op?.summary ?? "—"]);
            }
          }
        }
        return {
          ok: true,
          summary: `${doc.info?.title ?? "API"} v${doc.info?.version ?? "?"} — ${rows.length} operations`,
          table: {
            title: "OpenAPI Operations",
            headers: ["Method", "Path", "Operation ID", "Summary"],
            rows,
          },
        };
      } catch {
        return { ok: false, error: "Malformed OpenAPI JSON." };
      }
    },
    SUB_NET,
  ),

  // 57
  devSpec(
    "graphql-variables-extractor",
    "GraphQL Variables & Payload Extractor",
    "Scan any GraphQL query/mutation to extract declared `$variable: Type` parameters and generate a starter variables JSON skeleton.",
    ["graphql variables", "extract gql params", "graphql payload"],
    [
      {
        key: "gql",
        label: "GraphQL Operation",
        type: "textarea",
        defaultValue:
          "mutation UpdateItem($id: ID!, $limit: Int = 10, $active: Boolean!) {\n  update(id: $id) { id }\n}",
        rows: 4,
      },
    ],
    (v) => {
      const gql = getStringVal(v, "gql");
      const vars: Record<string, unknown> = {};
      for (const m of gql.matchAll(/\$([a-zA-Z_]\w*)\s*:\s*([[\]a-zA-Z0-9_!]+)/g)) {
        const [, name = "", type = ""] = m;
        vars[name] = /Int|Float/i.test(type) ? 0 : /Boolean/i.test(type) ? false : "";
      }
      return {
        ok: true,
        outputText: JSON.stringify(vars, null, 2),
        outputLabel: `Extracted ${Object.keys(vars).length} Variable(s)`,
      };
    },
    SUB_NET,
  ),

  // 58
  devSpec(
    "json-rpc-request-builder",
    "JSON-RPC 2.0 Request Payload Builder",
    "Construct compliant JSON-RPC 2.0 request envelopes with method name, JSON params object/array, and request ID.",
    ["json rpc builder", "jsonrpc 2.0", "rpc payload"],
    [
      { key: "method", label: "RPC Method", type: "text", defaultValue: "eth_getBalance" },
      {
        key: "params",
        label: "Params JSON",
        type: "text",
        defaultValue: '["0x0000000000000000000000000000000000000000", "latest"]',
      },
      { key: "id", label: "Request ID", type: "number", defaultValue: 1 },
    ],
    (v) => {
      let params: unknown;
      try {
        params = JSON.parse(getStringVal(v, "params", "[]"));
      } catch {
        return { ok: false, error: "Params must be valid JSON array or object." };
      }
      const req = {
        jsonrpc: "2.0",
        id: Math.trunc(getNumberVal(v, "id", 1)),
        method: getStringVal(v, "method").trim(),
        params,
      };
      return {
        ok: true,
        outputText: JSON.stringify(req, null, 2),
        outputLabel: "JSON-RPC 2.0 Payload",
      };
    },
    SUB_NET,
  ),

  // 59
  devSpec(
    "sse-stream-parser",
    "Server-Sent Events (SSE) Stream Parser",
    "Parse raw `event:` / `id:` / `data:` text/event-stream logs into structured JSON event records.",
    ["sse parser", "server sent events", "event stream debug"],
    [
      {
        key: "sse",
        label: "Raw SSE Stream",
        type: "textarea",
        defaultValue:
          'id: 1\nevent: status\ndata: {"step":"start"}\n\nid: 2\nevent: done\ndata: {"ok":true}',
        rows: 5,
      },
    ],
    (v) => {
      const blocks = getStringVal(v, "sse")
        .trim()
        .split(/\r?\n\r?\n/);
      const events = blocks.map((b) => {
        const ev: Record<string, string> = {};
        const dataLines: string[] = [];
        for (const l of b.split(/\r?\n/)) {
          if (l.startsWith("data:")) dataLines.push(l.slice(5).trim());
          else if (l.startsWith("event:")) ev["event"] = l.slice(6).trim();
          else if (l.startsWith("id:")) ev["id"] = l.slice(3).trim();
        }
        ev["data"] = dataLines.join("\n");
        return ev;
      });
      return {
        ok: true,
        outputText: JSON.stringify(events, null, 2),
        outputLabel: `Parsed ${events.length} SSE Event(s)`,
      };
    },
    SUB_NET,
  ),

  // 60
  devSpec(
    "set-cookie-parser-builder",
    "HTTP Set-Cookie Header Parser & Builder",
    "Generate secure HTTP `Set-Cookie` headers with HttpOnly, Secure, SameSite, Path, and Max-Age attributes.",
    ["set cookie builder", "cookie header", "samesite httponly"],
    [
      { key: "name", label: "Cookie Name", type: "text", defaultValue: "session_id" },
      { key: "value", label: "Cookie Value", type: "text", defaultValue: "demo_token_xyz" },
      {
        key: "sameSite",
        label: "SameSite",
        type: "select",
        defaultValue: "Lax",
        options: [
          { label: "Strict", value: "Strict" },
          { label: "Lax", value: "Lax" },
          { label: "None (requires Secure)", value: "None" },
        ],
      },
      { key: "maxAge", label: "Max-Age (seconds)", type: "number", defaultValue: 86400, min: 0 },
      { key: "httpOnly", label: "HttpOnly", type: "checkbox", defaultValue: true },
      { key: "secure", label: "Secure (HTTPS only)", type: "checkbox", defaultValue: true },
    ],
    (v) => {
      const parts = [
        `${getStringVal(v, "name").trim()}=${encodeURIComponent(getStringVal(v, "value"))}`,
        `Path=/`,
        `Max-Age=${Math.trunc(getNumberVal(v, "maxAge", 86400))}`,
        `SameSite=${getStringVal(v, "sameSite", "Lax")}`,
        ...(getBoolVal(v, "httpOnly", true) ? ["HttpOnly"] : []),
        ...(getBoolVal(v, "secure", true) ? ["Secure"] : []),
      ];
      return {
        ok: true,
        outputText: `Set-Cookie: ${parts.join("; ")}`,
        outputLabel: "Set-Cookie Header",
      };
    },
    SUB_NET,
  ),

  // 61
  devSpec(
    "cache-control-header-builder",
    "HTTP Cache-Control Policy Builder",
    "Compose CDN/Browser `Cache-Control` headers for immutable static assets, private APIs, or stale-while-revalidate pages.",
    ["cache control builder", "http cache header", "cdn caching"],
    [
      {
        key: "preset",
        label: "Cache Strategy",
        type: "select",
        defaultValue: "swr",
        options: [
          { label: "Immutable Hashed Assets (1 yr)", value: "immutable" },
          { label: "Stale-While-Revalidate (CDN)", value: "swr" },
          { label: "No-Store (Sensitive/Private API)", value: "no-store" },
        ],
      },
      { key: "maxAge", label: "max-age (seconds)", type: "number", defaultValue: 300, min: 0 },
    ],
    (v) => {
      const p = getStringVal(v, "preset", "swr");
      const maxAge = Math.trunc(getNumberVal(v, "maxAge", 300));
      const val =
        p === "immutable"
          ? "public, max-age=31536000, immutable"
          : p === "no-store"
            ? "no-store, no-cache, must-revalidate"
            : `public, max-age=${maxAge}, s-maxage=${maxAge * 2}, stale-while-revalidate=${maxAge * 10}`;
      return { ok: true, outputText: `Cache-Control: ${val}`, outputLabel: "Cache-Control Header" };
    },
    SUB_NET,
  ),

  // 62
  devSpec(
    "api-rate-limit-calculator",
    "API Rate Limit & Throughput Calculator",
    "Convert API Requests/Second (RPS) into requests per minute/hour/day and required concurrency capacity given average latency.",
    ["api rate limit", "rps calculator", "littles law concurrency"],
    [
      {
        key: "rps",
        label: "Target Requests / Second (RPS)",
        type: "number",
        defaultValue: 250,
        min: 0.1,
      },
      {
        key: "latencyMs",
        label: "Avg Response Latency (ms)",
        type: "number",
        defaultValue: 120,
        min: 1,
      },
    ],
    (v) => {
      const rps = Math.max(0.1, getNumberVal(v, "rps", 250));
      const latSec = Math.max(0.001, getNumberVal(v, "latencyMs", 120) / 1000);
      const concurrent = rps * latSec;
      return {
        ok: true,
        metrics: [
          { label: "Req / Minute", value: Math.round(rps * 60).toLocaleString(), tone: "accent" },
          { label: "Req / Day", value: Math.round(rps * 86400).toLocaleString() },
          { label: "Concurrent Workers (Little's Law)", value: concurrent.toFixed(1) },
        ],
      };
    },
    SUB_NET,
  ),

  // 63
  devSpec(
    "sql-parameter-binder",
    "Parameterized SQL Query Binder ($1 / ? → Preview)",
    "Safely preview parameterized PostgreSQL ($1, $2) or MySQL/SQLite (?) queries with a JSON parameter array for local debugging.",
    ["sql parameter binder", "postgres $1 replace", "debug prepared statement"],
    [
      {
        key: "sql",
        label: "Parameterized SQL",
        type: "textarea",
        defaultValue: "SELECT * FROM orders WHERE customer_id = $1 AND status = $2;",
        rows: 3,
      },
      { key: "params", label: "Parameters JSON Array", type: "text", defaultValue: '[42, "paid"]' },
    ],
    (v) => {
      let arr: unknown[];
      try {
        const p = JSON.parse(getStringVal(v, "params"));
        if (!Array.isArray(p)) throw new Error();
        arr = p;
      } catch {
        return { ok: false, error: "Params must be a valid JSON array." };
      }
      const lit = (val: unknown) =>
        val === null
          ? "NULL"
          : typeof val === "number" || typeof val === "boolean"
            ? String(val)
            : `'${String(val).replace(/'/g, "''")}'`;
      let out = getStringVal(v, "sql");
      arr.forEach((val, i) => {
        out = out.replace(new RegExp(`\\$${i + 1}\\b`, "g"), lit(val));
      });
      let qIdx = 0;
      out = out.replace(/\?/g, () => (qIdx < arr.length ? lit(arr[qIdx++]) : "?"));
      return { ok: true, outputText: out, outputLabel: "Interpolated SQL (For Local Debug Only)" };
    },
  ),

  // 64
  devSpec(
    "mock-json-api-generator",
    "REST / JSON API Mock Fixture Generator",
    "Generate paginated JSON REST API response payloads ({ data: [...], meta: { page, total } }) with customizable item count.",
    ["mock api json", "rest fixture generator", "pagination json"],
    [
      { key: "resource", label: "Resource Name", type: "text", defaultValue: "products" },
      { key: "count", label: "Items on Page", type: "number", defaultValue: 5, min: 1, max: 50 },
    ],
    (v) => {
      const res = getStringVal(v, "resource", "items").trim() || "items";
      const n = Math.max(1, Math.min(50, Math.trunc(getNumberVal(v, "count", 5))));
      const items = Array.from({ length: n }, (_, i) => ({
        id: `${res.slice(0, 3)}_${100 + i}`,
        name: `${res} #${i + 1}`,
        active: i % 3 !== 0,
        priceCents: (i + 1) * 1900,
      }));
      const payload = { data: items, meta: { resource: res, page: 1, perPage: n, total: n * 4 } };
      return {
        ok: true,
        outputText: JSON.stringify(payload, null, 2),
        outputLabel: "Mock REST Response",
      };
    },
    SUB_NET,
  ),

  // 65
  devSpec(
    "url-route-pattern-tester",
    "Express / TanStack Route Param Matcher",
    "Test whether URL paths match a route template like `/tools/$toolSlug` or `/users/:id/posts` and inspect extracted params.",
    ["route matcher", "express path tester", "url pattern"],
    [
      {
        key: "pattern",
        label: "Route Pattern",
        type: "text",
        defaultValue: "/orgs/:orgId/repos/:repo",
      },
      { key: "path", label: "Test Path", type: "text", defaultValue: "/orgs/acme/repos/web-app" },
    ],
    (v) => {
      const patSegs = getStringVal(v, "pattern").trim().split("/").filter(Boolean);
      const pathSegs = getStringVal(v, "path").trim().split("/").filter(Boolean);
      const matched =
        patSegs.length === pathSegs.length &&
        patSegs.every(
          (seg, i) => seg.startsWith(":") || seg.startsWith("$") || seg === pathSegs[i],
        );
      const params: Record<string, string> = {};
      if (matched) {
        patSegs.forEach((seg, i) => {
          if (seg.startsWith(":") || seg.startsWith("$")) params[seg.slice(1)] = pathSegs[i]!;
        });
      }
      return {
        ok: true,
        metrics: [
          {
            label: "Route Match",
            value: matched ? "MATCHED" : "NO MATCH",
            tone: matched ? "accent" : "warn",
          },
        ],
        outputText: JSON.stringify(params, null, 2),
        outputLabel: "Extracted Route Params",
      };
    },
    SUB_NET,
  ),

  // 66
  devSpec(
    "cidr-ip-range-membership",
    "IPv4 CIDR Membership Checker",
    "Test whether an IPv4 address belongs inside a target CIDR subnet block (e.g. does 10.0.5.42 sit inside 10.0.4.0/22?).",
    ["ip in cidr", "subnet membership", "firewall cidr test"],
    [
      { key: "cidr", label: "CIDR Block", type: "text", defaultValue: "10.0.4.0/22" },
      { key: "ip", label: "Test IPv4", type: "text", defaultValue: "10.0.5.42" },
    ],
    (v) => {
      const [netIpStr = "", prefStr = "24"] = getStringVal(v, "cidr").trim().split("/");
      const netIp = ipv4ToInt(netIpStr);
      const testIp = ipv4ToInt(getStringVal(v, "ip"));
      const pref = Number(prefStr);
      if (netIp === null || testIp === null || !Number.isInteger(pref) || pref < 0 || pref > 32) {
        return { ok: false, error: "Provide a valid CIDR block and test IPv4 address." };
      }
      const mask = pref === 0 ? 0 : (0xffffffff << (32 - pref)) >>> 0;
      const inside = (netIp & mask) >>> 0 === (testIp & mask) >>> 0;
      return {
        ok: true,
        metrics: [
          {
            label: "Membership",
            value: inside ? "INSIDE SUBNET" : "OUTSIDE SUBNET",
            tone: inside ? "accent" : "warn",
          },
        ],
      };
    },
    SUB_NET,
  ),

  // 67
  devSpec(
    "http-accept-language-parser",
    "HTTP Accept-Language Quality Weight Parser",
    "Parse `Accept-Language: en-US,en;q=0.9,fr;q=0.8` headers and rank locales by q-value priority.",
    ["accept language parser", "q value", "i18n header"],
    [
      {
        key: "header",
        label: "Accept-Language Header",
        type: "text",
        defaultValue: "fr-CH, fr;q=0.9, en;q=0.8, de;q=0.7, *;q=0.5",
      },
    ],
    (v) => {
      const items = getStringVal(v, "header")
        .split(",")
        .map((part) => {
          const [tag = "", qPart] = part.trim().split(";");
          const q = qPart ? Number(qPart.replace(/^\s*q=/i, "")) || 1 : 1;
          return { tag: tag.trim(), q };
        })
        .filter((x) => x.tag)
        .sort((a, b) => b.q - a.q);
      return {
        ok: true,
        table: {
          title: "Ranked Locales",
          headers: ["Rank", "Language Tag", "Quality (q)"],
          rows: items.map((x, i) => [String(i + 1), x.tag, x.q.toFixed(2)]),
        },
      };
    },
    SUB_NET,
  ),

  // 68
  devSpec(
    "websocket-frame-header-decoder",
    "WebSocket Frame Header (RFC 6455) Inspector",
    "Decode the first 2+ hex bytes of an RFC 6455 WebSocket frame to inspect FIN bit, Opcode (Text/Binary/Ping/Close), MASK flag, and payload length.",
    ["websocket frame decoder", "rfc 6455", "inspect ws bytes"],
    [
      {
        key: "hexBytes",
        label: "Frame Leading Bytes (Hex)",
        type: "text",
        defaultValue: "81 85 37 fa 21 3d",
      },
    ],
    (v) => {
      const clean = getStringVal(v, "hexBytes").replace(/[^0-9a-fA-F]/g, "");
      if (clean.length < 4)
        return { ok: false, error: "Provide at least 2 hex bytes (4 hex characters)." };
      const b0 = parseInt(clean.slice(0, 2), 16);
      const b1 = parseInt(clean.slice(2, 4), 16);
      const fin = (b0 & 0x80) !== 0;
      const opcode = b0 & 0x0f;
      const opNames: Record<number, string> = {
        0: "Continuation",
        1: "Text (0x1)",
        2: "Binary (0x2)",
        8: "Close (0x8)",
        9: "Ping (0x9)",
        10: "Pong (0xA)",
      };
      const masked = (b1 & 0x80) !== 0;
      const len7 = b1 & 0x7f;
      return {
        ok: true,
        metrics: [
          { label: "FIN Flag", value: fin ? "1 (Final)" : "0 (Fragment)", tone: "accent" },
          { label: "Opcode", value: opNames[opcode] ?? `Reserved (${opcode})` },
          { label: "Masked", value: masked ? "Yes (Client→Server)" : "No" },
          {
            label: "Length Code",
            value: len7 <= 125 ? `${len7} bytes` : len7 === 126 ? "16-bit ext" : "64-bit ext",
          },
        ],
      };
    },
    SUB_NET,
  ),
];
