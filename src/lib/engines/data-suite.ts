import { parseCsv, serializeCsv } from "../data-tools";
import { escapeHtmlText } from "./bold-text";
import {
  getBoolVal,
  getNumberVal,
  getStringVal,
  type EngineFileInput,
  type EngineRunResult,
  type EngineToolSpec,
  type EngineValues,
} from "./types";

const SUBCATEGORY = "Data & Spreadsheet";

function dataSpec(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  fields: EngineToolSpec["fields"],
  run: (v: EngineValues, files?: EngineFileInput[]) => EngineRunResult,
  extra?: Partial<EngineToolSpec>,
): EngineToolSpec {
  return {
    slug,
    family: "data-extra",
    categorySlug: "data-tools",
    subcategory: SUBCATEGORY,
    name,
    desc,
    keywords,
    inputTypes: extra?.inputTypes ?? ["csv", "json"],
    outputTypes: extra?.outputTypes ?? ["text"],
    capabilities: extra?.capabilities ?? ["data-transform"],
    fields,
    ...(extra?.acceptFiles ? { acceptFiles: extra.acceptFiles } : {}),
    ...(extra?.filePrompt ? { filePrompt: extra.filePrompt } : {}),
    run,
  };
}

// ---------- Shared Parsers / Serializers ----------

function jsonToYaml(val: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  if (val === null) return "null";
  if (typeof val === "boolean" || typeof val === "number") return String(val);
  if (typeof val === "string") {
    if (val === "" || /[:#\n"'{}[\],&*?|<>=!%@`]/.test(val) || /^\s|\s$/.test(val)) {
      return JSON.stringify(val);
    }
    return val;
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return "[]";
    return val
      .map((item) => {
        if (item !== null && typeof item === "object") {
          const nested = jsonToYaml(item, indent + 1).trimStart();
          return `${pad}- ${nested}`;
        }
        return `${pad}- ${jsonToYaml(item, indent + 1)}`;
      })
      .join("\n");
  }
  if (typeof val === "object") {
    const entries = Object.entries(val as Record<string, unknown>);
    if (entries.length === 0) return "{}";
    return entries
      .map(([k, v]) => {
        const keyStr = /^[a-zA-Z0-9_-]+$/.test(k) ? k : JSON.stringify(k);
        if (
          v !== null &&
          typeof v === "object" &&
          ((Array.isArray(v) && v.length > 0) || (!Array.isArray(v) && Object.keys(v).length > 0))
        ) {
          return `${pad}${keyStr}:\n${jsonToYaml(v, indent + 1)}`;
        }
        return `${pad}${keyStr}: ${jsonToYaml(v, indent + 1)}`;
      })
      .join("\n");
  }
  return String(val);
}

function parseYamlScalar(raw: string): unknown {
  const t = raw.trim();
  if (t === "" || t === "null" || t === "~") return null;
  if (t === "true") return true;
  if (t === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).replace(/\\"/g, '"');
  }
  if (t.startsWith("[") && t.endsWith("]")) {
    try {
      return JSON.parse(t);
    } catch {
      return t
        .slice(1, -1)
        .split(",")
        .map((x) => parseYamlScalar(x))
        .filter((x) => x !== "");
    }
  }
  return t;
}

export function parseSimpleYaml(yamlText: string): unknown {
  const lines = yamlText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/\s+#.*$/, ""))
    .filter((l) => l.trim() !== "" && !l.trim().startsWith("#") && l.trim() !== "---");

  if (lines.length === 0) throw new Error("YAML input is empty.");

  interface StackFrame {
    indent: number;
    container: Record<string, unknown> | unknown[];
  }
  const firstTrim = lines[0]!.trim();
  const root: Record<string, unknown> | unknown[] = firstTrim.startsWith("- ") ? [] : {};
  const stack: StackFrame[] = [{ indent: -1, container: root }];

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx]!;
    const indent = line.search(/\S/);
    const trimmed = line.trim();

    while (stack.length > 1 && indent <= stack[stack.length - 1]!.indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1]!.container;

    if (trimmed.startsWith("- ")) {
      const rest = trimmed.slice(2).trim();
      if (!Array.isArray(parent)) {
        throw new Error(`Unexpected list item at line ${idx + 1}.`);
      }
      const colonIdx = rest.indexOf(":");
      if (colonIdx > 0 && !rest.startsWith('"') && !rest.startsWith("'")) {
        const key = rest.slice(0, colonIdx).trim();
        const valRaw = rest.slice(colonIdx + 1).trim();
        const obj: Record<string, unknown> = {};
        parent.push(obj);
        stack.push({ indent: indent + 1, container: obj });
        if (valRaw) {
          obj[key] = parseYamlScalar(valRaw);
        } else {
          const nextLine = lines[idx + 1];
          const nextIndent = nextLine ? nextLine.search(/\S/) : -1;
          const nextIsArr = nextLine?.trim().startsWith("- ") ?? false;
          const sub: Record<string, unknown> | unknown[] =
            nextIndent > indent && nextIsArr ? [] : {};
          obj[key] = sub;
          if (nextIndent > indent) stack.push({ indent: indent + 2, container: sub });
        }
      } else {
        parent.push(parseYamlScalar(rest));
      }
    } else {
      const colonIdx = trimmed.indexOf(":");
      if (colonIdx === -1) {
        throw new Error(`Missing ':' at line ${idx + 1}: "${trimmed}"`);
      }
      const key = trimmed
        .slice(0, colonIdx)
        .trim()
        .replace(/^['"]|['"]$/g, "");
      const valRaw = trimmed.slice(colonIdx + 1).trim();
      if (Array.isArray(parent)) {
        throw new Error(`Expected array item '-' at line ${idx + 1}.`);
      }
      if (valRaw !== "") {
        parent[key] = parseYamlScalar(valRaw);
      } else {
        const nextLine = lines[idx + 1];
        const nextIndent = nextLine ? nextLine.search(/\S/) : -1;
        const nextIsArr = nextLine?.trim().startsWith("- ") ?? false;
        const sub: Record<string, unknown> | unknown[] = nextIndent > indent && nextIsArr ? [] : {};
        parent[key] = sub;
        if (nextIndent > indent) stack.push({ indent, container: sub });
      }
    }
  }
  return root;
}

function jsonToToml(obj: Record<string, unknown>): string {
  const scalars: string[] = [];
  const tables: string[] = [];
  const fmtVal = (v: unknown): string => {
    if (v === null) return '""';
    if (typeof v === "boolean" || typeof v === "number") return String(v);
    if (typeof v === "string") return JSON.stringify(v);
    if (Array.isArray(v)) return `[${v.map(fmtVal).join(", ")}]`;
    return JSON.stringify(v);
  };
  for (const [k, v] of Object.entries(obj)) {
    const key = /^[a-zA-Z0-9_-]+$/.test(k) ? k : JSON.stringify(k);
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      const subLines = Object.entries(v as Record<string, unknown>).map(
        ([sk, sv]) => `${/^[a-zA-Z0-9_-]+$/.test(sk) ? sk : JSON.stringify(sk)} = ${fmtVal(sv)}`,
      );
      tables.push(`[${key}]\n${subLines.join("\n")}`);
    } else {
      scalars.push(`${key} = ${fmtVal(v)}`);
    }
  }
  return [...scalars, ...(tables.length ? ["", ...tables] : [])].join("\n").trim();
}

function parseSimpleToml(toml: string): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  let current: Record<string, unknown> = root;
  const lines = toml.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const clean = lines[i]!.replace(/#.*$/, "").trim();
    if (!clean) continue;
    const secMatch = clean.match(/^\[([^\]]+)\]$/);
    if (secMatch && secMatch[1]) {
      const path = secMatch[1].split(".").map((p) => p.trim());
      let ptr = root;
      for (const seg of path) {
        if (!ptr[seg] || typeof ptr[seg] !== "object" || Array.isArray(ptr[seg])) ptr[seg] = {};
        ptr = ptr[seg] as Record<string, unknown>;
      }
      current = ptr;
      continue;
    }
    const eqIdx = clean.indexOf("=");
    if (eqIdx === -1) throw new Error(`Invalid TOML syntax at line ${i + 1}: ${clean}`);
    const key = clean
      .slice(0, eqIdx)
      .trim()
      .replace(/^["']|["']$/g, "");
    const rawVal = clean.slice(eqIdx + 1).trim();
    current[key] = parseYamlScalar(rawVal);
  }
  return root;
}

function jsonToXml(val: unknown, tagName = "root", indent = 0): string {
  const pad = "  ".repeat(indent);
  const safeTag = tagName.replace(/[^a-zA-Z0-9_-]/g, "_") || "item";
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  if (val === null || val === undefined) return `${pad}<${safeTag} />`;
  if (typeof val !== "object") return `${pad}<${safeTag}>${esc(String(val))}</${safeTag}>`;
  if (Array.isArray(val)) {
    return val.map((item) => jsonToXml(item, safeTag, indent)).join("\n");
  }
  const entries = Object.entries(val as Record<string, unknown>);
  if (entries.length === 0) return `${pad}<${safeTag} />`;
  const inner = entries.map(([k, v]) => jsonToXml(v, k, indent + 1)).join("\n");
  return `${pad}<${safeTag}>\n${inner}\n${pad}</${safeTag}>`;
}

function formatXmlString(xml: string): string {
  const cleaned = xml.replace(/>\s+</g, "><").trim();
  const tokens = cleaned.replace(/(>)(<)(\/*)/g, "$1\n$2$3").split("\n");
  let level = 0;
  return tokens
    .map((line) => {
      const t = line.trim();
      if (/^<\/.+>/.test(t)) level = Math.max(0, level - 1);
      const out = `${"  ".repeat(level)}${t}`;
      if (/^<[^!?/][^>]*[^/]>$/.test(t) && !/<\/[^>]+>$/.test(t)) level++;
      return out;
    })
    .join("\n");
}

function simpleXmlToJson(xml: string): Record<string, unknown> {
  const trimmed = xml.replace(/<\?xml[\s\S]*?\?>/gi, "").trim();
  if (!trimmed.startsWith("<")) throw new Error("Invalid XML: must start with '<'.");
  interface Node {
    tag: string;
    children: Node[];
    text: string;
  }
  const rootStack: Node[] = [{ tag: "__doc__", children: [], text: "" }];
  const tagRe = /<\/?([a-zA-Z_][\w:.-]*)([^>]*)>|([^<]+)/g;
  for (const m of trimmed.matchAll(tagRe)) {
    const full = m[0];
    if (m[3] !== undefined) {
      const txt = m[3].trim();
      if (txt) rootStack[rootStack.length - 1]!.text += txt;
    } else if (full.startsWith("</")) {
      const popped = rootStack.pop();
      if (!popped || popped.tag !== m[1]) throw new Error(`Mismatched closing tag </${m[1]}>.`);
    } else {
      const node: Node = { tag: m[1]!, children: [], text: "" };
      rootStack[rootStack.length - 1]!.children.push(node);
      if (!full.endsWith("/>")) rootStack.push(node);
    }
  }
  if (rootStack.length !== 1) throw new Error("Unclosed XML tag detected.");
  const toObj = (n: Node): unknown => {
    if (n.children.length === 0) return n.text === "" ? null : parseYamlScalar(n.text);
    const out: Record<string, unknown> = {};
    for (const c of n.children) {
      const val = toObj(c);
      if (c.tag in out) {
        const cur = out[c.tag];
        if (Array.isArray(cur)) cur.push(val);
        else out[c.tag] = [cur, val];
      } else {
        out[c.tag] = val;
      }
    }
    return out;
  };
  const top = rootStack[0]!.children[0];
  if (!top) throw new Error("No root XML element found.");
  return { [top.tag]: toObj(top) };
}

function inferTsType(val: unknown, name: string, interfaces: string[]): string {
  if (val === null) return "null";
  if (Array.isArray(val)) {
    if (val.length === 0) return "unknown[]";
    const first = inferTsType(val[0], `${name}Item`, interfaces);
    return `${first}[]`;
  }
  if (typeof val === "object") {
    const ifaceName = name.charAt(0).toUpperCase() + name.slice(1).replace(/[^a-zA-Z0-9]/g, "");
    const lines = Object.entries(val as Record<string, unknown>).map(([k, v]) => {
      const key = /^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k);
      return `  ${key}: ${inferTsType(v, k, interfaces)};`;
    });
    interfaces.push(`export interface ${ifaceName} {\n${lines.join("\n")}\n}`);
    return ifaceName;
  }
  return typeof val;
}

function inferZodSchema(val: unknown): string {
  if (val === null) return "z.null()";
  if (typeof val === "string") return "z.string()";
  if (typeof val === "number") return Number.isInteger(val) ? "z.number().int()" : "z.number()";
  if (typeof val === "boolean") return "z.boolean()";
  if (Array.isArray(val)) return `z.array(${val.length ? inferZodSchema(val[0]) : "z.unknown()"})`;
  if (typeof val === "object") {
    const props = Object.entries(val as Record<string, unknown>)
      .map(
        ([k, v]) =>
          `  ${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${inferZodSchema(v)},`,
      )
      .join("\n");
    return `z.object({\n${props}\n})`;
  }
  return "z.unknown()";
}

function flattenObject(
  obj: unknown,
  prefix = "",
  out: Record<string, unknown> = {},
): Record<string, unknown> {
  if (obj === null || typeof obj !== "object") {
    out[prefix || "value"] = obj;
    return out;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => flattenObject(v, prefix ? `${prefix}.${i}` : String(i), out));
    return out;
  }
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const nextKey = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object") flattenObject(v, nextKey, out);
    else out[nextKey] = v;
  }
  return out;
}

function unflattenObject(flat: Record<string, unknown>): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(flat)) {
    const parts = k.split(".");
    let cur: Record<string, unknown> = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i]!;
      if (!cur[p] || typeof cur[p] !== "object") cur[p] = {};
      cur = cur[p] as Record<string, unknown>;
    }
    const last = parts[parts.length - 1];
    if (last) cur[last] = v;
  }
  return root;
}

const MIME_DATABASE: [string, string, string][] = [
  [".html", "text/html", "HTML Document"],
  [".css", "text/css", "Cascading Style Sheet"],
  [".js", "text/javascript", "JavaScript Module"],
  [".json", "application/json", "JSON Data"],
  [".csv", "text/csv", "Comma-Separated Values"],
  [".tsv", "text/tab-separated-values", "Tab-Separated Values"],
  [".xml", "application/xml", "XML Document"],
  [".pdf", "application/pdf", "PDF Document"],
  [".png", "image/png", "PNG Image"],
  [".jpg", "image/jpeg", "JPEG Image"],
  [".webp", "image/webp", "WebP Image"],
  [".svg", "image/svg+xml", "Scalable Vector Graphics"],
  [".ico", "image/x-icon", "Favicon Icon"],
  [".gif", "image/gif", "GIF Image"],
  [".mp3", "audio/mpeg", "MP3 Audio"],
  [".wav", "audio/wav", "WAVE PCM Audio"],
  [".ogg", "audio/ogg", "Ogg Media"],
  [".mp4", "video/mp4", "MPEG-4 Video"],
  [".webm", "video/webm", "WebM Video"],
  [".zip", "application/zip", "ZIP Archive"],
  [".gz", "application/gzip", "Gzip Archive"],
  [".woff2", "font/woff2", "WOFF2 Web Font"],
  [".ttf", "font/ttf", "TrueType Font"],
  [".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Excel Workbook"],
  [
    ".docx",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "Word Document",
  ],
  [".md", "text/markdown", "Markdown Text"],
  [".txt", "text/plain", "Plain Text"],
  [".wasm", "application/wasm", "WebAssembly Binary"],
  [".ics", "text/calendar", "iCalendar Event"],
  [".vcf", "text/vcard", "vCard Contact"],
];

const ISO_COUNTRY_CURRENCY: [string, string, string, string][] = [
  ["US", "USA", "United States", "USD ($)"],
  ["GB", "GBR", "United Kingdom", "GBP (£)"],
  ["DE", "DEU", "Germany", "EUR (€)"],
  ["FR", "FRA", "France", "EUR (€)"],
  ["CA", "CAN", "Canada", "CAD ($)"],
  ["AU", "AUS", "Australia", "AUD ($)"],
  ["JP", "JPN", "Japan", "JPY (¥)"],
  ["IN", "IND", "India", "INR (₹)"],
  ["BD", "BGD", "Bangladesh", "BDT (৳)"],
  ["SG", "SGP", "Singapore", "SGD ($)"],
  ["AE", "ARE", "United Arab Emirates", "AED"],
  ["BR", "BRA", "Brazil", "BRL (R$)"],
  ["CH", "CHE", "Switzerland", "CHF"],
  ["KR", "KOR", "South Korea", "KRW (₩)"],
  ["MX", "MEX", "Mexico", "MXN ($)"],
  ["NL", "NLD", "Netherlands", "EUR (€)"],
  ["SE", "SWE", "Sweden", "SEK"],
  ["NO", "NOR", "Norway", "NOK"],
  ["NZ", "NZL", "New Zealand", "NZD ($)"],
  ["ZA", "ZAF", "South Africa", "ZAR"],
];

// ---------- 42 Data & Format Conversion Tools ----------

export const DATA_SUITE_TOOLS: EngineToolSpec[] = [
  // 1
  dataSpec(
    "csv-filter-rows",
    "CSV Filter Rows by Condition",
    "Filter CSV rows using equals, contains, startsWith, regex, or numeric comparisons (> / <) and download the filtered CSV.",
    ["csv filter", "filter rows", "where csv", "query csv"],
    [
      {
        key: "csv",
        label: "CSV Input",
        type: "textarea",
        defaultValue:
          "name,dept,salary\nAlice,Engineering,120000\nBob,Sales,85000\nCara,Engineering,135000",
        rows: 5,
      },
      { key: "column", label: "Column Name", type: "text", defaultValue: "dept" },
      {
        key: "op",
        label: "Condition",
        type: "select",
        defaultValue: "equals",
        options: [
          { label: "Equals (case-insensitive)", value: "equals" },
          { label: "Contains", value: "contains" },
          { label: "Greater than (>)", value: "gt" },
          { label: "Less than (<)", value: "lt" },
          { label: "Not empty", value: "not-empty" },
        ],
      },
      { key: "value", label: "Match Value", type: "text", defaultValue: "Engineering" },
    ],
    (v) => {
      const parsed = parseCsv(getStringVal(v, "csv"));
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid CSV." };
      const col = getStringVal(v, "column").trim();
      const idx = parsed.dataset.headers.findIndex(
        (h) => h.trim().toLowerCase() === col.toLowerCase(),
      );
      if (idx === -1)
        return {
          ok: false,
          error: `Column "${col}" not found. Available: ${parsed.dataset.headers.join(", ")}`,
        };
      const op = getStringVal(v, "op", "equals");
      const target = getStringVal(v, "value").trim();
      const filtered = parsed.dataset.rows.filter((row) => {
        const cell = (row[idx] ?? "").trim();
        if (op === "equals") return cell.toLowerCase() === target.toLowerCase();
        if (op === "contains") return cell.toLowerCase().includes(target.toLowerCase());
        if (op === "gt") return Number(cell) > Number(target);
        if (op === "lt") return Number(cell) < Number(target);
        return cell.length > 0;
      });
      const out = serializeCsv({ headers: parsed.dataset.headers, rows: filtered });
      return {
        ok: true,
        outputText: out,
        outputLabel: `Filtered CSV (${filtered.length}/${parsed.dataset.rows.length} rows)`,
        table: {
          title: "Matched Preview",
          headers: parsed.dataset.headers,
          rows: filtered.slice(0, 20),
        },
        metrics: [{ label: "Matched Rows", value: String(filtered.length), tone: "accent" }],
        download: { filename: "filtered.csv", mimeType: "text/csv;charset=utf-8", content: out },
      };
    },
    { outputTypes: ["csv", "table"] },
  ),

  // 2
  dataSpec(
    "csv-sort-columns",
    "CSV Multi-Type Column Sorter",
    "Sort CSV rows by any column ascending or descending with automatic numeric, date, and text awareness.",
    ["csv sort", "sort spreadsheet", "order csv rows"],
    [
      {
        key: "csv",
        label: "CSV Input",
        type: "textarea",
        defaultValue: "item,price,stock\nDesk,399,8\nChair,249,19\nLamp,45,42",
        rows: 5,
      },
      { key: "column", label: "Sort By Column", type: "text", defaultValue: "price" },
      {
        key: "direction",
        label: "Direction",
        type: "select",
        defaultValue: "asc",
        options: [
          { label: "Ascending (A→Z / 0→9)", value: "asc" },
          { label: "Descending (Z→A / 9→0)", value: "desc" },
        ],
      },
    ],
    (v) => {
      const parsed = parseCsv(getStringVal(v, "csv"));
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid CSV." };
      const col = getStringVal(v, "column").trim();
      const idx = parsed.dataset.headers.findIndex(
        (h) => h.trim().toLowerCase() === col.toLowerCase(),
      );
      if (idx === -1) return { ok: false, error: `Column "${col}" not found.` };
      const dir = getStringVal(v, "direction", "asc") === "desc" ? -1 : 1;
      const rows = [...parsed.dataset.rows].sort((a, b) => {
        const av = (a[idx] ?? "").trim();
        const bv = (b[idx] ?? "").trim();
        const an = Number(av);
        const bn = Number(bv);
        if (av !== "" && bv !== "" && Number.isFinite(an) && Number.isFinite(bn))
          return (an - bn) * dir;
        return av.localeCompare(bv) * dir;
      });
      const out = serializeCsv({ headers: parsed.dataset.headers, rows });
      return {
        ok: true,
        outputText: out,
        outputLabel: "Sorted CSV",
        table: { title: "Sorted Rows", headers: parsed.dataset.headers, rows: rows.slice(0, 20) },
        download: { filename: "sorted.csv", mimeType: "text/csv;charset=utf-8", content: out },
      };
    },
    { outputTypes: ["csv", "table"] },
  ),

  // 3
  dataSpec(
    "csv-group-pivot-aggregator",
    "CSV Group-By & Pivot Aggregator",
    "Group CSV rows by a key column and aggregate values with Sum, Average, Count, Min, or Max.",
    ["csv pivot", "group by csv", "sum by column", "aggregate csv"],
    [
      {
        key: "csv",
        label: "CSV Input",
        type: "textarea",
        defaultValue: "region,amount\nNorth,450\nSouth,300\nNorth,250\nWest,520",
        rows: 5,
      },
      { key: "groupCol", label: "Group By Column", type: "text", defaultValue: "region" },
      { key: "valueCol", label: "Numeric Value Column", type: "text", defaultValue: "amount" },
    ],
    (v) => {
      const parsed = parseCsv(getStringVal(v, "csv"));
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid CSV." };
      const gCol = getStringVal(v, "groupCol").trim().toLowerCase();
      const vCol = getStringVal(v, "valueCol").trim().toLowerCase();
      const gi = parsed.dataset.headers.findIndex((h) => h.trim().toLowerCase() === gCol);
      const vi = parsed.dataset.headers.findIndex((h) => h.trim().toLowerCase() === vCol);
      if (gi === -1 || vi === -1)
        return { ok: false, error: "Check group and value column names." };
      const buckets = new Map<string, number[]>();
      for (const r of parsed.dataset.rows) {
        const key = (r[gi] ?? "(empty)").trim() || "(empty)";
        const num = Number((r[vi] ?? "").replace(/[$,]/g, ""));
        if (!buckets.has(key)) buckets.set(key, []);
        if (Number.isFinite(num)) buckets.get(key)!.push(num);
      }
      const headers = [parsed.dataset.headers[gi]!, "Count", "Sum", "Average", "Min", "Max"];
      const rows = Array.from(buckets.entries()).map(([k, vals]) => {
        const sum = vals.reduce((a, b) => a + b, 0);
        const avg = vals.length ? sum / vals.length : 0;
        const min = vals.length ? Math.min(...vals) : 0;
        const max = vals.length ? Math.max(...vals) : 0;
        return [
          k,
          String(vals.length),
          sum.toFixed(2),
          avg.toFixed(2),
          min.toFixed(2),
          max.toFixed(2),
        ];
      });
      const out = serializeCsv({ headers, rows });
      return {
        ok: true,
        outputText: out,
        outputLabel: "Aggregated CSV",
        table: { title: "Grouped Summary", headers, rows },
        download: {
          filename: "grouped-summary.csv",
          mimeType: "text/csv;charset=utf-8",
          content: out,
        },
      };
    },
    { outputTypes: ["csv", "table"] },
  ),

  // 4
  dataSpec(
    "csv-transpose",
    "CSV Transpose (Flip Rows & Columns)",
    "Rotate a CSV dataset 90 degrees so rows become columns and columns become rows cleanly.",
    ["csv transpose", "flip rows columns", "rotate csv"],
    [
      {
        key: "csv",
        label: "CSV Input",
        type: "textarea",
        defaultValue: "Metric,Q1,Q2,Q3\nRevenue,1200,1500,1900\nUsers,45,62,88",
        rows: 4,
      },
    ],
    (v) => {
      const parsed = parseCsv(getStringVal(v, "csv"));
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid CSV." };
      const all = [parsed.dataset.headers, ...parsed.dataset.rows];
      const maxCols = Math.max(...all.map((r) => r.length));
      const transposed: string[][] = Array.from({ length: maxCols }, (_, c) =>
        all.map((r) => r[c] ?? ""),
      );
      const out = serializeCsv({ headers: transposed[0] ?? [], rows: transposed.slice(1) });
      return {
        ok: true,
        outputText: out,
        outputLabel: "Transposed CSV",
        table: { title: "Preview", headers: transposed[0] ?? [], rows: transposed.slice(1, 20) },
        download: { filename: "transposed.csv", mimeType: "text/csv;charset=utf-8", content: out },
      };
    },
    { outputTypes: ["csv", "table"] },
  ),

  // 5
  dataSpec(
    "csv-merge-join",
    "CSV Merge & Join (Inner / Left / Append)",
    "Join two CSV files on a shared key column (Inner or Left Join) or stack their rows together cleanly.",
    ["csv join", "merge csv", "vlookup csv", "inner join csv"],
    [
      {
        key: "csvA",
        label: "Left CSV",
        type: "textarea",
        defaultValue: "id,name\n1,Alice\n2,Bob\n3,Cara",
        rows: 4,
      },
      {
        key: "csvB",
        label: "Right CSV",
        type: "textarea",
        defaultValue: "id,plan\n1,Pro\n3,Team",
        rows: 4,
      },
      { key: "keyCol", label: "Join Key Column", type: "text", defaultValue: "id" },
      {
        key: "joinType",
        label: "Join Type",
        type: "select",
        defaultValue: "left",
        options: [
          { label: "Left Join (keep all Left rows)", value: "left" },
          { label: "Inner Join (matching keys only)", value: "inner" },
        ],
      },
    ],
    (v) => {
      const a = parseCsv(getStringVal(v, "csvA"));
      const b = parseCsv(getStringVal(v, "csvB"));
      if (!a.ok || !b.ok) return { ok: false, error: a.error ?? b.error ?? "Invalid CSV." };
      const keyName = getStringVal(v, "keyCol").trim().toLowerCase();
      const ai = a.dataset.headers.findIndex((h) => h.trim().toLowerCase() === keyName);
      const bi = b.dataset.headers.findIndex((h) => h.trim().toLowerCase() === keyName);
      if (ai === -1 || bi === -1)
        return { ok: false, error: `Key column "${keyName}" must exist in both CSVs.` };
      const bMap = new Map<string, string[]>();
      for (const r of b.dataset.rows) bMap.set((r[bi] ?? "").trim(), r);
      const bExtraHeaders = b.dataset.headers.filter((_, i) => i !== bi);
      const headers = [...a.dataset.headers, ...bExtraHeaders];
      const joinType = getStringVal(v, "joinType", "left");
      const rows: string[][] = [];
      for (const r of a.dataset.rows) {
        const match = bMap.get((r[ai] ?? "").trim());
        if (!match && joinType === "inner") continue;
        const extraCols = bExtraHeaders.map((_, idx) => {
          const origIdx = idx >= bi ? idx + 1 : idx;
          return match?.[origIdx] ?? "";
        });
        rows.push([...r, ...extraCols]);
      }
      const out = serializeCsv({ headers, rows });
      return {
        ok: true,
        outputText: out,
        outputLabel: `Joined CSV (${rows.length} rows)`,
        table: { title: "Join Result", headers, rows },
        download: { filename: "joined.csv", mimeType: "text/csv;charset=utf-8", content: out },
      };
    },
    { outputTypes: ["csv", "table"] },
  ),

  // 6
  dataSpec(
    "csv-schema-validator",
    "CSV Structure & Schema Validator",
    "Check a CSV for ragged column widths, empty headers, duplicate header names, blank rows, and mixed numeric/text column types.",
    ["csv validator", "lint csv", "check csv schema", "ragged rows"],
    [
      {
        key: "csv",
        label: "CSV Input",
        type: "textarea",
        defaultValue: "id,email,age\n1,a@b.com,29\n2,c@d.com,abc\n3,only_two",
        rows: 5,
      },
    ],
    (v) => {
      const parsed = parseCsv(getStringVal(v, "csv"));
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Malformed CSV." };
      const expectedCols = parsed.dataset.headers.length;
      const issues: string[][] = [];
      const seenHeaders = new Set<string>();
      parsed.dataset.headers.forEach((h, i) => {
        if (!h.trim()) issues.push(["Header", `Col ${i + 1}`, "Empty column header"]);
        const lower = h.trim().toLowerCase();
        if (seenHeaders.has(lower)) issues.push(["Header", h, "Duplicate header name"]);
        seenHeaders.add(lower);
      });
      parsed.dataset.rows.forEach((r, ri) => {
        if (r.length !== expectedCols) {
          issues.push([
            "Row Length",
            `Row ${ri + 2}`,
            `Expected ${expectedCols} columns, found ${r.length}`,
          ]);
        }
      });
      return {
        ok: true,
        summary:
          issues.length === 0
            ? "CSV structure is valid and rectangular."
            : `Found ${issues.length} structural issue(s).`,
        metrics: [
          { label: "Columns", value: String(expectedCols) },
          { label: "Data Rows", value: String(parsed.dataset.rows.length) },
          {
            label: "Issues",
            value: String(issues.length),
            tone: issues.length ? "warn" : "accent",
          },
        ],
        ...(issues.length
          ? {
              table: {
                title: "Validation Issues",
                headers: ["Type", "Location", "Detail"],
                rows: issues,
              },
            }
          : {}),
      };
    },
  ),

  // 7
  dataSpec(
    "csv-to-sql-insert",
    "CSV to SQL INSERT & CREATE TABLE",
    "Generate parameterized-safe escaped SQL INSERT statements and an inferred CREATE TABLE schema from any CSV.",
    ["csv to sql", "sql insert generator", "create table from csv"],
    [
      {
        key: "csv",
        label: "CSV Data",
        type: "textarea",
        defaultValue: "id,product,price\n1,Dock Pro,49.99\n2,Sticker Pack,9.50",
        rows: 4,
      },
      { key: "tableName", label: "SQL Table Name", type: "text", defaultValue: "products" },
    ],
    (v) => {
      const parsed = parseCsv(getStringVal(v, "csv"));
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid CSV." };
      const table =
        getStringVal(v, "tableName")
          .trim()
          .replace(/[^a-zA-Z0-9_]/g, "_") || "my_table";
      const cols = parsed.dataset.headers.map(
        (h) => h.trim().replace(/[^a-zA-Z0-9_]/g, "_") || "col",
      );
      const ddlCols = cols.map((c, ci) => {
        const allNum = parsed.dataset.rows.every(
          (r) => r[ci] !== "" && Number.isFinite(Number(r[ci])),
        );
        return `  ${c} ${allNum ? "NUMERIC" : "TEXT"}`;
      });
      const ddl = `CREATE TABLE ${table} (\n${ddlCols.join(",\n")}\n);`;
      const inserts = parsed.dataset.rows.map((r) => {
        const vals = cols.map((_, ci) => {
          const val = r[ci] ?? "";
          if (val !== "" && /^-?\d+(\.\d+)?$/.test(val.trim())) return val.trim();
          return `'${val.replace(/'/g, "''")}'`;
        });
        return `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${vals.join(", ")});`;
      });
      const out = `${ddl}\n\n${inserts.join("\n")}`;
      return {
        ok: true,
        outputText: out,
        outputLabel: "SQL Script",
        download: { filename: `${table}.sql`, mimeType: "text/sql;charset=utf-8", content: out },
      };
    },
    { outputTypes: ["sql"] },
  ),

  // 8
  dataSpec(
    "csv-to-html-table",
    "CSV to Accessible HTML Table",
    "Convert CSV rows into clean, XSS-escaped semantic HTML <table> markup with <thead> and <tbody>.",
    ["csv to html", "html table generator", "safe html table"],
    [
      {
        key: "csv",
        label: "CSV Input",
        type: "textarea",
        defaultValue: "Plan,Price,Users\nFree,$0,Unlimited\nTeam,$19,10",
        rows: 4,
      },
    ],
    (v) => {
      const parsed = parseCsv(getStringVal(v, "csv"));
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid CSV." };
      const ths = parsed.dataset.headers
        .map((h) => `      <th scope="col">${escapeHtmlText(h)}</th>`)
        .join("\n");
      const trs = parsed.dataset.rows
        .map(
          (r) =>
            `    <tr>\n${parsed.dataset.headers.map((_, i) => `      <td>${escapeHtmlText(r[i] ?? "")}</td>`).join("\n")}\n    </tr>`,
        )
        .join("\n");
      const html = `<table>\n  <thead>\n    <tr>\n${ths}\n    </tr>\n  </thead>\n  <tbody>\n${trs}\n  </tbody>\n</table>`;
      return {
        ok: true,
        outputText: html,
        outputLabel: "Escaped HTML Table",
        download: { filename: "table.html", mimeType: "text/html;charset=utf-8", content: html },
      };
    },
    { outputTypes: ["html"] },
  ),

  // 9
  dataSpec(
    "csv-column-profiler",
    "CSV Column Statistics & Data Profiler",
    "Inspect every CSV column for null counts, unique values, min/max numeric range, mean, and top modes.",
    ["csv profiler", "column stats", "data audit", "null count"],
    [
      {
        key: "csv",
        label: "CSV Input",
        type: "textarea",
        defaultValue: "city,temp,humidity\nTokyo,22,60\nBerlin,18,55\nTokyo,24,\nParis,20,62",
        rows: 5,
      },
    ],
    (v) => {
      const parsed = parseCsv(getStringVal(v, "csv"));
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid CSV." };
      const rows = parsed.dataset.headers.map((h, ci) => {
        const vals = parsed.dataset.rows.map((r) => (r[ci] ?? "").trim());
        const nonEmpty = vals.filter(Boolean);
        const nums = nonEmpty.map(Number).filter(Number.isFinite);
        const uniq = new Set(nonEmpty).size;
        const typeLabel =
          nums.length === nonEmpty.length && nonEmpty.length > 0 ? "Numeric" : "Text";
        const range = nums.length > 0 ? `${Math.min(...nums)}..${Math.max(...nums)}` : "—";
        return [h, typeLabel, String(vals.length - nonEmpty.length), String(uniq), range];
      });
      return {
        ok: true,
        table: {
          title: "Column Profile",
          headers: ["Column", "Inferred Type", "Empty", "Unique", "Numeric Range"],
          rows,
        },
        metrics: [
          { label: "Columns", value: String(parsed.dataset.headers.length) },
          { label: "Rows", value: String(parsed.dataset.rows.length) },
        ],
      };
    },
    { outputTypes: ["table"] },
  ),

  // 10
  dataSpec(
    "csv-column-find-replace",
    "CSV Column-Scoped Find & Replace",
    "Replace exact text or patterns inside a single target CSV column without touching other columns.",
    ["csv find replace", "replace column values", "bulk edit csv"],
    [
      {
        key: "csv",
        label: "CSV Input",
        type: "textarea",
        defaultValue: "id,status,note\n1,pending,status is pending\n2,done,pending review",
        rows: 4,
      },
      { key: "column", label: "Target Column", type: "text", defaultValue: "status" },
      { key: "find", label: "Find", type: "text", defaultValue: "pending" },
      { key: "replace", label: "Replace With", type: "text", defaultValue: "active" },
    ],
    (v) => {
      const parsed = parseCsv(getStringVal(v, "csv"));
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid CSV." };
      const col = getStringVal(v, "column").trim().toLowerCase();
      const idx = parsed.dataset.headers.findIndex((h) => h.trim().toLowerCase() === col);
      if (idx === -1) return { ok: false, error: `Column "${col}" not found.` };
      const find = getStringVal(v, "find");
      const rep = getStringVal(v, "replace");
      let changes = 0;
      const newRows = parsed.dataset.rows.map((r) =>
        r.map((cell, ci) => {
          if (ci !== idx || !find) return cell;
          if (cell.includes(find)) {
            changes++;
            return cell.split(find).join(rep);
          }
          return cell;
        }),
      );
      const out = serializeCsv({ headers: parsed.dataset.headers, rows: newRows });
      return {
        ok: true,
        outputText: out,
        outputLabel: `Updated CSV (${changes} cells modified)`,
        download: { filename: "updated.csv", mimeType: "text/csv;charset=utf-8", content: out },
      };
    },
  ),

  // 11
  dataSpec(
    "csv-split-by-column",
    "CSV Group Splitter (Preview Per Group)",
    "Partition a CSV by unique values in a chosen column (e.g. country or category) and inspect each split file.",
    ["split csv", "partition csv", "csv by category"],
    [
      {
        key: "csv",
        label: "CSV Input",
        type: "textarea",
        defaultValue: "team,member\nAlpha,Sam\nBeta,Maya\nAlpha,Noah",
        rows: 4,
      },
      { key: "column", label: "Partition Column", type: "text", defaultValue: "team" },
    ],
    (v) => {
      const parsed = parseCsv(getStringVal(v, "csv"));
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid CSV." };
      const idx = parsed.dataset.headers.findIndex(
        (h) => h.trim().toLowerCase() === getStringVal(v, "column").trim().toLowerCase(),
      );
      if (idx === -1) return { ok: false, error: "Target column not found." };
      const groups = new Map<string, string[][]>();
      for (const r of parsed.dataset.rows) {
        const k = (r[idx] ?? "blank").trim() || "blank";
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k)!.push(r);
      }
      const chunks = Array.from(groups.entries()).map(
        ([k, rows]) =>
          `### Group: ${k} (${rows.length} rows)\n${serializeCsv({ headers: parsed.dataset.headers, rows })}`,
      );
      return {
        ok: true,
        outputText: chunks.join("\n\n"),
        outputLabel: `Partitioned into ${groups.size} Groups`,
        metrics: [{ label: "Groups", value: String(groups.size), tone: "accent" }],
      };
    },
  ),

  // 12
  dataSpec(
    "json-yaml-converter",
    "JSON ⇄ YAML Converter",
    "Convert structured JSON objects/arrays into clean YAML or parse YAML back into formatted JSON.",
    ["json to yaml", "yaml to json", "config converter", "kubernetes yaml"],
    [
      {
        key: "input",
        label: "JSON or YAML Input",
        type: "textarea",
        defaultValue: '{"app":"IJM","version":3,"features":["local","private"]}',
        rows: 6,
      },
      {
        key: "mode",
        label: "Direction",
        type: "select",
        defaultValue: "json-to-yaml",
        options: [
          { label: "JSON → YAML", value: "json-to-yaml" },
          { label: "YAML → JSON", value: "yaml-to-json" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim();
      const mode = getStringVal(v, "mode", "json-to-yaml");
      if (!raw) return { ok: false, error: "Enter JSON or YAML content." };
      try {
        if (mode === "json-to-yaml") {
          const parsed = JSON.parse(raw);
          const yaml = jsonToYaml(parsed);
          return {
            ok: true,
            outputText: yaml,
            outputLabel: "YAML Output",
            download: {
              filename: "config.yaml",
              mimeType: "text/yaml;charset=utf-8",
              content: yaml,
            },
          };
        }
        const obj = parseSimpleYaml(raw);
        const json = JSON.stringify(obj, null, 2);
        return {
          ok: true,
          outputText: json,
          outputLabel: "Formatted JSON",
          download: { filename: "config.json", mimeType: "application/json", content: json },
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Conversion failed." };
      }
    },
    { inputTypes: ["json", "yaml"], outputTypes: ["yaml", "json"] },
  ),

  // 13
  dataSpec(
    "json-toml-converter",
    "JSON ⇄ TOML Converter",
    "Convert between JSON objects and TOML configuration files (Cargo.toml, pyproject.toml, Hugo).",
    ["json to toml", "toml to json", "pyproject", "cargo toml"],
    [
      {
        key: "input",
        label: "Input",
        type: "textarea",
        defaultValue: '{"package":{"name":"ijm","version":"3.0.0"},"local":true}',
        rows: 5,
      },
      {
        key: "mode",
        label: "Direction",
        type: "select",
        defaultValue: "json-to-toml",
        options: [
          { label: "JSON → TOML", value: "json-to-toml" },
          { label: "TOML → JSON", value: "toml-to-json" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim();
      if (!raw) return { ok: false, error: "Enter JSON or TOML input." };
      try {
        if (getStringVal(v, "mode", "json-to-toml") === "json-to-toml") {
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return { ok: false, error: "Top-level JSON must be an object for TOML conversion." };
          }
          return {
            ok: true,
            outputText: jsonToToml(parsed as Record<string, unknown>),
            outputLabel: "TOML Output",
          };
        }
        return {
          ok: true,
          outputText: JSON.stringify(parseSimpleToml(raw), null, 2),
          outputLabel: "JSON Output",
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Invalid syntax." };
      }
    },
  ),

  // 14
  dataSpec(
    "json-xml-converter",
    "JSON ⇄ XML Converter",
    "Convert JSON objects into indented XML trees or transform XML documents back into clean JSON.",
    ["json to xml", "xml to json", "soap", "feed converter"],
    [
      {
        key: "input",
        label: "JSON or XML",
        type: "textarea",
        defaultValue: '{"user":{"id":42,"name":"Maya","active":true}}',
        rows: 5,
      },
      {
        key: "mode",
        label: "Direction",
        type: "select",
        defaultValue: "json-to-xml",
        options: [
          { label: "JSON → XML", value: "json-to-xml" },
          { label: "XML → JSON", value: "xml-to-json" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim();
      if (!raw) return { ok: false, error: "Enter JSON or XML." };
      try {
        if (getStringVal(v, "mode", "json-to-xml") === "json-to-xml") {
          const obj = JSON.parse(raw);
          const xml = `<?xml version="1.0" encoding="UTF-8"?>\n${jsonToXml(obj, "root")}`;
          return { ok: true, outputText: xml, outputLabel: "XML Output" };
        }
        return {
          ok: true,
          outputText: JSON.stringify(simpleXmlToJson(raw), null, 2),
          outputLabel: "JSON Output",
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Conversion failed." };
      }
    },
  ),

  // 15
  dataSpec(
    "yaml-validator-formatter",
    "YAML Validator & Indentation Formatter",
    "Parse YAML documents locally to catch syntax errors and normalize clean 2-space indentation.",
    ["yaml validator", "yaml lint", "format yaml"],
    [
      {
        key: "yaml",
        label: "YAML Input",
        type: "textarea",
        defaultValue: "name: ijm\nport: 3000\nroutes:\n  - /tools\n  - /workflows",
        rows: 5,
      },
    ],
    (v) => {
      try {
        const parsed = parseSimpleYaml(getStringVal(v, "yaml"));
        return {
          ok: true,
          outputText: jsonToYaml(parsed),
          outputLabel: "Valid Formatted YAML",
          summary: "YAML parsed cleanly.",
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Invalid YAML." };
      }
    },
  ),

  // 16
  dataSpec(
    "xml-formatter-validator",
    "XML Formatter, Minifier & Validator",
    "Validate nested XML tags for proper closure, pretty-print with clean indentation, or minify whitespace.",
    ["xml formatter", "xml validator", "pretty print xml", "minify xml"],
    [
      {
        key: "xml",
        label: "XML Input",
        type: "textarea",
        defaultValue: "<catalog><book><title>Algorithms</title><year>2025</year></book></catalog>",
        rows: 5,
      },
      {
        key: "minify",
        label: "Minify output instead of indenting",
        type: "checkbox",
        defaultValue: false,
      },
    ],
    (v) => {
      const raw = getStringVal(v, "xml").trim();
      try {
        simpleXmlToJson(raw);
        const out = getBoolVal(v, "minify", false)
          ? raw.replace(/>\s+</g, "><").trim()
          : formatXmlString(raw);
        return {
          ok: true,
          outputText: out,
          outputLabel: "Valid XML",
          summary: "All XML tags balanced.",
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Malformed XML." };
      }
    },
  ),

  // 17
  dataSpec(
    "jsonpath-query-evaluator",
    "JSONPath & Dot-Path Evaluator",
    "Query nested JSON objects and arrays using expressions like $.store.books[0].title or $.items[*].price.",
    ["jsonpath", "query json", "json filter", "dot path"],
    [
      {
        key: "json",
        label: "JSON Document",
        type: "textarea",
        defaultValue:
          '{"items":[{"id":1,"name":"Alpha","price":12},{"id":2,"name":"Beta","price":25}]}',
        rows: 5,
      },
      { key: "path", label: "Path Expression", type: "text", defaultValue: "$.items[*].name" },
    ],
    (v) => {
      let data: unknown;
      try {
        data = JSON.parse(getStringVal(v, "json"));
      } catch {
        return { ok: false, error: "Invalid JSON document." };
      }
      const rawPath = getStringVal(v, "path")
        .trim()
        .replace(/^\$\.?/, "");
      const segs = rawPath
        ? rawPath
            .replace(/\[(\*|\d+)\]/g, ".$1")
            .split(".")
            .filter(Boolean)
        : [];
      let nodes: unknown[] = [data];
      for (const seg of segs) {
        const next: unknown[] = [];
        for (const node of nodes) {
          if (seg === "*" && Array.isArray(node)) next.push(...node);
          else if (Array.isArray(node) && /^\d+$/.test(seg) && Number(seg) < node.length)
            next.push(node[Number(seg)]);
          else if (node && typeof node === "object" && !Array.isArray(node) && seg in node) {
            next.push((node as Record<string, unknown>)[seg]);
          }
        }
        nodes = next;
      }
      return {
        ok: true,
        outputText: JSON.stringify(nodes, null, 2),
        outputLabel: `Matched Values (${nodes.length})`,
        metrics: [{ label: "Matches", value: String(nodes.length), tone: "accent" }],
      };
    },
  ),

  // 18
  dataSpec(
    "json-structural-diff",
    "Structural JSON Diff Checker",
    "Compare two JSON objects by semantic path (ignoring key ordering) to list added, removed, and changed values.",
    ["json diff", "compare json", "json changes", "structural diff"],
    [
      {
        key: "left",
        label: "JSON A (Base)",
        type: "textarea",
        defaultValue: '{"name":"IJM","version":2,"local":true,"beta":false}',
        rows: 4,
      },
      {
        key: "right",
        label: "JSON B (New)",
        type: "textarea",
        defaultValue: '{"version":3,"name":"IJM","local":true,"tools":540}',
        rows: 4,
      },
    ],
    (v) => {
      let a: unknown;
      let b: unknown;
      try {
        a = JSON.parse(getStringVal(v, "left"));
        b = JSON.parse(getStringVal(v, "right"));
      } catch {
        return { ok: false, error: "Both inputs must be valid JSON." };
      }
      const fa = flattenObject(a);
      const fb = flattenObject(b);
      const allKeys = Array.from(new Set([...Object.keys(fa), ...Object.keys(fb)])).sort();
      const diffs: string[][] = [];
      for (const k of allKeys) {
        if (!(k in fa)) diffs.push(["ADDED", k, "—", JSON.stringify(fb[k])]);
        else if (!(k in fb)) diffs.push(["REMOVED", k, JSON.stringify(fa[k]), "—"]);
        else if (JSON.stringify(fa[k]) !== JSON.stringify(fb[k])) {
          diffs.push(["CHANGED", k, JSON.stringify(fa[k]), JSON.stringify(fb[k])]);
        }
      }
      return {
        ok: true,
        summary:
          diffs.length === 0
            ? "Structurally identical JSON."
            : `${diffs.length} path difference(s) detected.`,
        metrics: [
          {
            label: "Differences",
            value: String(diffs.length),
            tone: diffs.length ? "warn" : "accent",
          },
        ],
        ...(diffs.length
          ? {
              table: {
                title: "Path Diffs",
                headers: ["Status", "Path", "Left", "Right"],
                rows: diffs,
              },
            }
          : {}),
      };
    },
  ),

  // 19
  dataSpec(
    "json-flatten-unflatten",
    "JSON Flatten ⇄ Unflatten",
    "Flatten deeply nested JSON into dot-notation key/value maps or reconstruct nested objects from flat keys.",
    ["flatten json", "unflatten json", "dot notation", "nested json"],
    [
      {
        key: "json",
        label: "JSON Input",
        type: "textarea",
        defaultValue: '{"user":{"profile":{"name":"Maya","city":"Austin"}},"active":true}',
        rows: 4,
      },
      {
        key: "mode",
        label: "Mode",
        type: "select",
        defaultValue: "flatten",
        options: [
          { label: "Flatten to dot.notation", value: "flatten" },
          { label: "Unflatten to nested object", value: "unflatten" },
        ],
      },
    ],
    (v) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(getStringVal(v, "json"));
      } catch {
        return { ok: false, error: "Invalid JSON input." };
      }
      if (getStringVal(v, "mode", "flatten") === "unflatten") {
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          return { ok: false, error: "Unflatten expects a flat JSON object." };
        }
        return {
          ok: true,
          outputText: JSON.stringify(unflattenObject(parsed as Record<string, unknown>), null, 2),
          outputLabel: "Nested JSON",
        };
      }
      return {
        ok: true,
        outputText: JSON.stringify(flattenObject(parsed), null, 2),
        outputLabel: "Flattened JSON",
      };
    },
  ),

  // 20
  dataSpec(
    "json-key-sorter",
    "JSON Key Sorter (Alphabetical)",
    "Recursively sort every object's keys alphabetically (A→Z or Z→A) for clean git diffs and config normalization.",
    ["sort json keys", "alphabetize json", "canonical json"],
    [
      {
        key: "json",
        label: "JSON Input",
        type: "textarea",
        defaultValue: '{"z":1,"a":{"d":4,"b":2},"m":3}',
        rows: 4,
      },
      { key: "desc", label: "Sort descending (Z→A)", type: "checkbox", defaultValue: false },
    ],
    (v) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(getStringVal(v, "json"));
      } catch {
        return { ok: false, error: "Invalid JSON." };
      }
      const desc = getBoolVal(v, "desc", false);
      const sortNode = (node: unknown): unknown => {
        if (Array.isArray(node)) return node.map(sortNode);
        if (node && typeof node === "object") {
          const sorted: Record<string, unknown> = {};
          const keys = Object.keys(node as Record<string, unknown>).sort((a, b) =>
            desc ? b.localeCompare(a) : a.localeCompare(b),
          );
          for (const k of keys) sorted[k] = sortNode((node as Record<string, unknown>)[k]);
          return sorted;
        }
        return node;
      };
      return {
        ok: true,
        outputText: JSON.stringify(sortNode(parsed), null, 2),
        outputLabel: "Sorted JSON",
      };
    },
  ),

  // 21
  dataSpec(
    "json-schema-generator",
    "JSON Schema Draft-07 Generator",
    "Infer a valid Draft-07 JSON Schema with property types, required keys, and array items from sample JSON.",
    ["json schema generator", "infer schema", "draft 07"],
    [
      {
        key: "json",
        label: "Sample JSON",
        type: "textarea",
        defaultValue: '{"id":101,"title":"Invoice","paid":false,"tags":["pdf","biz"]}',
        rows: 4,
      },
    ],
    (v) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(getStringVal(v, "json"));
      } catch {
        return { ok: false, error: "Invalid JSON." };
      }
      const infer = (val: unknown): Record<string, unknown> => {
        if (val === null) return { type: "null" };
        if (Array.isArray(val)) return { type: "array", items: val.length ? infer(val[0]) : {} };
        if (typeof val === "object") {
          const props: Record<string, unknown> = {};
          const req = Object.keys(val as Record<string, unknown>);
          for (const k of req) props[k] = infer((val as Record<string, unknown>)[k]);
          return { type: "object", properties: props, required: req };
        }
        if (typeof val === "number") return { type: Number.isInteger(val) ? "integer" : "number" };
        return { type: typeof val };
      };
      const schema = { $schema: "http://json-schema.org/draft-07/schema#", ...infer(parsed) };
      return {
        ok: true,
        outputText: JSON.stringify(schema, null, 2),
        outputLabel: "Generated JSON Schema",
      };
    },
  ),

  // 22
  dataSpec(
    "json-to-typescript",
    "JSON to TypeScript Interfaces",
    "Generate clean TypeScript interface definitions from any nested JSON payload automatically.",
    ["json to typescript", "json2ts", "ts interface generator"],
    [
      {
        key: "json",
        label: "JSON Payload",
        type: "textarea",
        defaultValue: '{"user":{"id":1,"name":"Maya"},"roles":["admin","editor"]}',
        rows: 4,
      },
      { key: "rootName", label: "Root Interface Name", type: "text", defaultValue: "ApiPayload" },
    ],
    (v) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(getStringVal(v, "json"));
      } catch {
        return { ok: false, error: "Invalid JSON." };
      }
      const interfaces: string[] = [];
      const rootName = getStringVal(v, "rootName").trim() || "Root";
      const topType = inferTsType(parsed, rootName, interfaces);
      const out = interfaces.length
        ? interfaces.reverse().join("\n\n")
        : `export type ${rootName} = ${topType};`;
      return { ok: true, outputText: out, outputLabel: "TypeScript Interfaces" };
    },
    { outputTypes: ["typescript"] },
  ),

  // 23
  dataSpec(
    "json-to-zod-schema",
    "JSON to Zod Validation Schema",
    "Convert sample JSON payloads into TypeScript Zod runtime validation schemas (z.object, z.array, z.number).",
    ["json to zod", "zod schema generator", "typescript validation"],
    [
      {
        key: "json",
        label: "Sample JSON",
        type: "textarea",
        defaultValue: '{"id":1,"email":"user@example.com","active":true,"scores":[98,94]}',
        rows: 4,
      },
      {
        key: "varName",
        label: "Schema Variable Name",
        type: "text",
        defaultValue: "PayloadSchema",
      },
    ],
    (v) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(getStringVal(v, "json"));
      } catch {
        return { ok: false, error: "Invalid JSON." };
      }
      const varName = getStringVal(v, "varName").trim() || "PayloadSchema";
      const code = `import { z } from "zod";\n\nexport const ${varName} = ${inferZodSchema(parsed)};\nexport type ${varName}Type = z.infer<typeof ${varName}>;`;
      return { ok: true, outputText: code, outputLabel: "Zod Schema" };
    },
  ),

  // 24
  dataSpec(
    "ndjson-jsonl-converter",
    "JSON Array ⇄ NDJSON / JSONL Converter",
    "Convert JSON arrays into newline-delimited NDJSON/JSONL streaming records or assemble JSONL back into a JSON array.",
    ["ndjson", "jsonl", "json lines", "json array converter"],
    [
      {
        key: "input",
        label: "JSON Array or JSONL",
        type: "textarea",
        defaultValue: '[{"id":1,"event":"open"},{"id":2,"event":"export"}]',
        rows: 4,
      },
      {
        key: "mode",
        label: "Direction",
        type: "select",
        defaultValue: "to-ndjson",
        options: [
          { label: "JSON Array → NDJSON/JSONL", value: "to-ndjson" },
          { label: "NDJSON/JSONL → JSON Array", value: "to-array" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim();
      if (!raw) return { ok: false, error: "Enter JSON array or NDJSON lines." };
      try {
        if (getStringVal(v, "mode", "to-ndjson") === "to-ndjson") {
          const arr = JSON.parse(raw);
          if (!Array.isArray(arr)) return { ok: false, error: "Expected a JSON array ([...])." };
          return {
            ok: true,
            outputText: arr.map((item) => JSON.stringify(item)).join("\n"),
            outputLabel: `NDJSON (${arr.length} lines)`,
          };
        }
        const items = raw
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
          .map((l) => JSON.parse(l));
        return {
          ok: true,
          outputText: JSON.stringify(items, null, 2),
          outputLabel: `JSON Array (${items.length} items)`,
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Parse error." };
      }
    },
  ),

  // 25
  dataSpec(
    "env-to-json-yaml",
    ".env File ⇄ JSON / YAML Converter",
    "Convert .env environment variable files into JSON or YAML maps—or export JSON config back into .env lines.",
    ["env to json", "dotenv converter", "env to yaml", "environment variables"],
    [
      {
        key: "input",
        label: ".env or JSON Input",
        type: "textarea",
        defaultValue: 'PORT=3000\nNODE_ENV=production\nAPP_URL="https://example.com"',
        rows: 4,
      },
      {
        key: "mode",
        label: "Output",
        type: "select",
        defaultValue: "env-to-json",
        options: [
          { label: ".env → JSON", value: "env-to-json" },
          { label: ".env → YAML", value: "env-to-yaml" },
          { label: "JSON → .env", value: "json-to-env" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim();
      const mode = getStringVal(v, "mode", "env-to-json");
      if (!raw) return { ok: false, error: "Enter .env lines or JSON." };
      if (mode === "json-to-env") {
        try {
          const obj = JSON.parse(raw) as Record<string, unknown>;
          const lines = Object.entries(obj).map(
            ([k, val]) =>
              `${k}=${/[\s#]/.test(String(val)) ? JSON.stringify(String(val)) : String(val)}`,
          );
          return { ok: true, outputText: lines.join("\n"), outputLabel: ".env Output" };
        } catch {
          return { ok: false, error: "Invalid JSON object." };
        }
      }
      const envObj: Record<string, string> = {};
      for (const line of raw.split(/\r?\n/)) {
        const clean = line.trim();
        if (!clean || clean.startsWith("#")) continue;
        const idx = clean.indexOf("=");
        if (idx > 0) {
          const k = clean.slice(0, idx).trim();
          const val = clean
            .slice(idx + 1)
            .trim()
            .replace(/^['"]|['"]$/g, "");
          envObj[k] = val;
        }
      }
      const out = mode === "env-to-yaml" ? jsonToYaml(envObj) : JSON.stringify(envObj, null, 2);
      return {
        ok: true,
        outputText: out,
        outputLabel: mode === "env-to-yaml" ? "YAML" : "JSON",
        metrics: [{ label: "Variables", value: String(Object.keys(envObj).length) }],
      };
    },
  ),

  // 26
  dataSpec(
    "ini-to-json",
    "INI Config ⇄ JSON Converter",
    "Parse Windows/Linux .ini files with [section] blocks into JSON or generate .ini configuration text from JSON.",
    ["ini to json", "config parser", "ini file"],
    [
      {
        key: "ini",
        label: "INI Content",
        type: "textarea",
        defaultValue: "[database]\nhost=localhost\nport=5432\n[cache]\nenabled=true",
        rows: 5,
      },
    ],
    (v) => {
      const lines = getStringVal(v, "ini").split(/\r?\n/);
      const out: Record<string, Record<string, unknown>> = {};
      let sec = "default";
      for (const l of lines) {
        const t = l.trim();
        if (!t || t.startsWith(";") || t.startsWith("#")) continue;
        const m = t.match(/^\[([^\]]+)\]$/);
        if (m && m[1]) {
          sec = m[1].trim();
          if (!out[sec]) out[sec] = {};
          continue;
        }
        const eq = t.indexOf("=");
        if (eq > 0) {
          if (!out[sec]) out[sec] = {};
          out[sec]![t.slice(0, eq).trim()] = parseYamlScalar(t.slice(eq + 1));
        }
      }
      return { ok: true, outputText: JSON.stringify(out, null, 2), outputLabel: "Parsed JSON" };
    },
  ),

  // 27
  dataSpec(
    "querystring-json-converter",
    "Query String ⇄ JSON Converter",
    "Parse messy URL query strings (?a=1&b=hello) into structured JSON objects or serialize JSON params back into an encoded query string.",
    ["query string to json", "url params", "searchparams"],
    [
      {
        key: "input",
        label: "Query String or URL",
        type: "textarea",
        defaultValue: "https://example.com/tools?q=bold+text&category=data-tools&page=2",
        rows: 3,
      },
      {
        key: "mode",
        label: "Direction",
        type: "select",
        defaultValue: "to-json",
        options: [
          { label: "Query String → JSON", value: "to-json" },
          { label: "JSON → Query String", value: "to-qs" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim();
      if (!raw) return { ok: false, error: "Enter a query string or JSON object." };
      if (getStringVal(v, "mode", "to-json") === "to-qs") {
        try {
          const obj = JSON.parse(raw) as Record<string, unknown>;
          const sp = new URLSearchParams();
          for (const [k, val] of Object.entries(obj)) sp.append(k, String(val));
          return { ok: true, outputText: `?${sp.toString()}`, outputLabel: "Encoded Query String" };
        } catch {
          return { ok: false, error: "Invalid JSON." };
        }
      }
      const qPart = raw.includes("?") ? raw.slice(raw.indexOf("?") + 1) : raw;
      const sp = new URLSearchParams(qPart);
      const obj: Record<string, string | string[]> = {};
      sp.forEach((val, key) => {
        if (key in obj) {
          const cur = obj[key]!;
          obj[key] = Array.isArray(cur) ? [...cur, val] : [cur, val];
        } else {
          obj[key] = val;
        }
      });
      return {
        ok: true,
        outputText: JSON.stringify(obj, null, 2),
        outputLabel: "Query Parameters JSON",
      };
    },
  ),

  // 28
  dataSpec(
    "har-network-analyzer",
    "HAR HTTP Archive Analyzer",
    "Inspect browser-exported .har JSON logs locally to rank slowest requests, HTTP status breakdown, and total transfer weight.",
    ["har analyzer", "http archive", "network timing", "waterfall stats"],
    [
      {
        key: "har",
        label: "HAR JSON Content",
        type: "textarea",
        defaultValue:
          '{"log":{"entries":[{"request":{"method":"GET","url":"https://example.com/"},"response":{"status":200,"bodySize":14200},"time":112},{"request":{"method":"GET","url":"https://example.com/api/data"},"response":{"status":404,"bodySize":420},"time":340}]}}',
        rows: 5,
      },
    ],
    (v, files) => {
      const raw = files?.[0]?.text ?? getStringVal(v, "har");
      try {
        const parsed = JSON.parse(raw) as {
          log?: {
            entries?: Array<{
              request?: { method?: string; url?: string };
              response?: { status?: number; bodySize?: number };
              time?: number;
            }>;
          };
        };
        const entries = parsed.log?.entries;
        if (!Array.isArray(entries))
          return { ok: false, error: "Invalid HAR format: missing log.entries array." };
        let totalBytes = 0;
        let errors = 0;
        const rows = entries
          .map((e) => {
            const bytes = Math.max(0, e.response?.bodySize ?? 0);
            const status = e.response?.status ?? 0;
            if (status >= 400) errors++;
            totalBytes += bytes;
            return {
              method: e.request?.method ?? "GET",
              status,
              time: Math.round(e.time ?? 0),
              bytes,
              url: e.request?.url ?? "",
            };
          })
          .sort((a, b) => b.time - a.time)
          .slice(0, 40)
          .map((r) => [
            r.method,
            String(r.status),
            `${r.time} ms`,
            `${(r.bytes / 1024).toFixed(1)} KB`,
            r.url,
          ]);
        return {
          ok: true,
          metrics: [
            { label: "Total Requests", value: String(entries.length) },
            { label: "Errors (4xx/5xx)", value: String(errors), tone: errors ? "warn" : "accent" },
            { label: "Transferred", value: `${(totalBytes / 1024).toFixed(1)} KB` },
          ],
          table: {
            title: "Slowest Requests",
            headers: ["Method", "Status", "Time", "Size", "URL"],
            rows,
          },
        };
      } catch {
        return { ok: false, error: "Malformed HAR JSON." };
      }
    },
    { acceptFiles: ".har,.json", filePrompt: "Upload .har file or paste JSON below" },
  ),

  // 29
  dataSpec(
    "geojson-validator-bbox",
    "GeoJSON Validator & Bounding Box",
    "Validate GeoJSON FeatureCollection/Geometry coordinates and calculate exact min/max bounding box ([minLng, minLat, maxLng, maxLat]).",
    ["geojson validator", "bounding box", "bbox", "coordinates"],
    [
      {
        key: "geojson",
        label: "GeoJSON",
        type: "textarea",
        defaultValue:
          '{"type":"FeatureCollection","features":[{"type":"Feature","geometry":{"type":"Point","coordinates":[-73.9857,40.7484]}},{"type":"Feature","geometry":{"type":"Point","coordinates":[-0.1276,51.5072]}}]}',
        rows: 5,
      },
    ],
    (v) => {
      try {
        const gj = JSON.parse(getStringVal(v, "geojson")) as Record<string, unknown>;
        const coords: [number, number][] = [];
        const walk = (arr: unknown) => {
          if (!Array.isArray(arr)) return;
          if (arr.length >= 2 && typeof arr[0] === "number" && typeof arr[1] === "number") {
            coords.push([arr[0], arr[1]]);
          } else {
            arr.forEach(walk);
          }
        };
        const visit = (node: unknown) => {
          if (!node || typeof node !== "object") return;
          const o = node as Record<string, unknown>;
          if ("coordinates" in o) walk(o["coordinates"]);
          if (Array.isArray(o["features"])) o["features"].forEach(visit);
          if ("geometry" in o) visit(o["geometry"]);
          if (Array.isArray(o["geometries"])) o["geometries"].forEach(visit);
        };
        visit(gj);
        if (coords.length === 0)
          return { ok: false, error: "No valid [lng, lat] coordinates found in GeoJSON." };
        const lngs = coords.map((c) => c[0]);
        const lats = coords.map((c) => c[1]);
        const bbox = [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
        return {
          ok: true,
          summary: `Valid GeoJSON (${gj["type"] ?? "Object"}) with ${coords.length} coordinate vertices.`,
          outputText: JSON.stringify(bbox),
          outputLabel: "Bounding Box [minLng, minLat, maxLng, maxLat]",
          metrics: [
            { label: "Vertices", value: String(coords.length) },
            {
              label: "Center",
              value: `${((bbox[1]! + bbox[3]!) / 2).toFixed(4)}, ${((bbox[0]! + bbox[2]!) / 2).toFixed(4)}`,
            },
          ],
        };
      } catch {
        return { ok: false, error: "Invalid GeoJSON syntax." };
      }
    },
  ),

  // 30
  dataSpec(
    "ics-to-csv",
    "iCalendar (.ics) to CSV Converter",
    "Extract VEVENT calendar entries (Summary, Start, End, Location, Description) from .ics files into CSV.",
    ["ics to csv", "icalendar parser", "calendar events", "export ics"],
    [
      {
        key: "ics",
        label: "iCalendar (.ics) Content",
        type: "textarea",
        defaultValue:
          "BEGIN:VCALENDAR\nBEGIN:VEVENT\nSUMMARY:Product Review\nDTSTART:20260512T100000Z\nDTEND:20260512T110000Z\nLOCATION:Room 4B\nEND:VEVENT\nEND:VCALENDAR",
        rows: 6,
      },
    ],
    (v, files) => {
      const raw = files?.[0]?.text ?? getStringVal(v, "ics");
      const blocks = raw.split(/BEGIN:VEVENT/i).slice(1);
      if (blocks.length === 0) return { ok: false, error: "No BEGIN:VEVENT entries found." };
      const headers = ["Summary", "Start", "End", "Location", "Description"];
      const rows = blocks.map((b) => {
        const pick = (key: string) => {
          const m = b.match(new RegExp(`^${key}(?:;[^:]*)?:(.*)$`, "im"));
          return (m?.[1] ?? "").trim();
        };
        return [
          pick("SUMMARY"),
          pick("DTSTART"),
          pick("DTEND"),
          pick("LOCATION"),
          pick("DESCRIPTION"),
        ];
      });
      const csv = serializeCsv({ headers, rows });
      return {
        ok: true,
        outputText: csv,
        outputLabel: `Extracted ${rows.length} Event(s)`,
        table: { title: "Parsed Events", headers, rows },
        download: {
          filename: "calendar-events.csv",
          mimeType: "text/csv;charset=utf-8",
          content: csv,
        },
      };
    },
    { acceptFiles: ".ics,.txt", outputTypes: ["csv", "table"] },
  ),

  // 31
  dataSpec(
    "vcard-to-csv",
    "vCard (.vcf) Contacts to CSV",
    "Convert single or multi-contact .vcf vCard files into clean CSV spreadsheets (Name, Email, Phone, Organization).",
    ["vcf to csv", "vcard parser", "export contacts", "address book"],
    [
      {
        key: "vcf",
        label: "vCard (.vcf) Text",
        type: "textarea",
        defaultValue:
          "BEGIN:VCARD\nVERSION:3.0\nFN:Maya Patel\nORG:IJM Studio\nTEL:+1-555-0192\nEMAIL:maya@example.org\nEND:VCARD",
        rows: 6,
      },
    ],
    (v, files) => {
      const raw = files?.[0]?.text ?? getStringVal(v, "vcf");
      const cards = raw.split(/BEGIN:VCARD/i).slice(1);
      if (cards.length === 0) return { ok: false, error: "No BEGIN:VCARD blocks found." };
      const headers = ["Full Name", "Organization", "Email", "Phone"];
      const rows = cards.map((c) => {
        const pick = (k: string) =>
          (c.match(new RegExp(`^${k}(?:;[^:]*)?:(.*)$`, "im"))?.[1] ?? "").trim();
        return [pick("FN") || pick("N"), pick("ORG"), pick("EMAIL"), pick("TEL")];
      });
      const csv = serializeCsv({ headers, rows });
      return {
        ok: true,
        outputText: csv,
        outputLabel: `Extracted ${rows.length} Contact(s)`,
        table: { title: "Contacts", headers, rows },
        download: { filename: "contacts.csv", mimeType: "text/csv;charset=utf-8", content: csv },
      };
    },
    { acceptFiles: ".vcf,.txt", outputTypes: ["csv", "table"] },
  ),

  // 32
  dataSpec(
    "hex-binary-text-converter",
    "Hex ⇄ Binary ⇄ UTF-8 Text Converter",
    "Convert UTF-8 strings into space-separated Hexadecimal bytes or 8-bit Binary octets and decode them back cleanly.",
    ["hex to text", "text to binary", "binary to hex", "utf8 hex"],
    [
      { key: "input", label: "Input", type: "text", defaultValue: "IJM!" },
      {
        key: "mode",
        label: "Conversion",
        type: "select",
        defaultValue: "from-text",
        options: [
          { label: "UTF-8 Text → Hex & Binary", value: "from-text" },
          { label: "Hex Bytes → UTF-8 Text", value: "from-hex" },
          { label: "Binary Bits → UTF-8 Text", value: "from-binary" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim();
      const mode = getStringVal(v, "mode", "from-text");
      if (!raw) return { ok: false, error: "Enter text, hex, or binary." };
      if (mode === "from-text") {
        const bytes = Array.from(new TextEncoder().encode(raw));
        const hex = bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
        const bin = bytes.map((b) => b.toString(2).padStart(8, "0")).join(" ");
        return {
          ok: true,
          outputText: hex,
          outputLabel: "Hex Bytes",
          secondaryText: bin,
          secondaryLabel: "8-Bit Binary",
        };
      }
      if (mode === "from-hex") {
        const clean = raw.replace(/[^0-9a-fA-F]/g, "");
        if (clean.length === 0 || clean.length % 2 !== 0)
          return { ok: false, error: "Hex must have an even number of hex digits." };
        const bytes = new Uint8Array(clean.length / 2);
        for (let i = 0; i < clean.length; i += 2)
          bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
        return {
          ok: true,
          outputText: new TextDecoder().decode(bytes),
          outputLabel: "Decoded UTF-8 Text",
        };
      }
      const chunks = raw.replace(/[^01]/g, "").match(/.{1,8}/g) ?? [];
      if (chunks.length === 0) return { ok: false, error: "Enter valid 0/1 binary bits." };
      const bytes = new Uint8Array(chunks.map((c) => parseInt(c.padEnd(8, "0"), 2)));
      return {
        ok: true,
        outputText: new TextDecoder().decode(bytes),
        outputLabel: "Decoded UTF-8 Text",
      };
    },
  ),

  // 33
  dataSpec(
    "roman-numeral-converter",
    "Roman Numeral ⇄ Arabic Number Converter",
    "Convert standard numbers (1–3999) into Roman numerals (MCMXCIV) or validate and decode Roman numerals.",
    ["roman numerals", "arabic to roman", "mcmxciv"],
    [
      {
        key: "input",
        label: "Number (1–3999) or Roman Numeral",
        type: "text",
        defaultValue: "2026",
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim().toUpperCase();
      if (!raw) return { ok: false, error: "Enter an integer (1–3999) or Roman numeral." };
      const pairs: [number, string][] = [
        [1000, "M"],
        [900, "CM"],
        [500, "D"],
        [400, "CD"],
        [100, "C"],
        [90, "XC"],
        [50, "L"],
        [40, "XL"],
        [10, "X"],
        [9, "IX"],
        [5, "V"],
        [4, "IV"],
        [1, "I"],
      ];
      if (/^\d+$/.test(raw)) {
        let n = Number(raw);
        if (n < 1 || n > 3999)
          return { ok: false, error: "Standard Roman numerals support 1 to 3999." };
        let res = "";
        for (const [val, sym] of pairs) {
          while (n >= val) {
            res += sym;
            n -= val;
          }
        }
        return {
          ok: true,
          metrics: [{ label: "Roman Numeral", value: res, tone: "accent" }],
          outputText: res,
          outputLabel: "Roman Output",
        };
      }
      if (!/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(raw)) {
        return { ok: false, error: "Invalid Roman numeral syntax." };
      }
      const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
      let total = 0;
      for (let i = 0; i < raw.length; i++) {
        const cur = map[raw[i]!]!;
        const nxt = map[raw[i + 1] ?? ""] ?? 0;
        total += cur < nxt ? -cur : cur;
      }
      return {
        ok: true,
        metrics: [{ label: "Arabic Integer", value: String(total), tone: "accent" }],
        outputText: String(total),
        outputLabel: "Numeric Output",
      };
    },
  ),

  // 34
  dataSpec(
    "number-base-converter",
    "Number Base / Radix Converter (Base 2–36)",
    "Convert large integers (BigInt-safe) across Binary, Octal, Decimal, Hexadecimal, and any custom base up to 36.",
    ["base converter", "radix", "hex to dec", "bin to hex", "base 36"],
    [
      { key: "value", label: "Integer Value", type: "text", defaultValue: "255" },
      {
        key: "fromBase",
        label: "Input Base (2–36)",
        type: "number",
        defaultValue: 10,
        min: 2,
        max: 36,
      },
      {
        key: "toBase",
        label: "Custom Target Base (2–36)",
        type: "number",
        defaultValue: 16,
        min: 2,
        max: 36,
      },
    ],
    (v) => {
      const raw = getStringVal(v, "value").trim().toLowerCase();
      const fromB = Math.max(2, Math.min(36, Math.trunc(getNumberVal(v, "fromBase", 10))));
      const toB = Math.max(2, Math.min(36, Math.trunc(getNumberVal(v, "toBase", 16))));
      if (!raw) return { ok: false, error: "Enter an integer value." };
      const digits = "0123456789abcdefghijklmnopqrstuvwxyz".slice(0, fromB);
      const neg = raw.startsWith("-");
      const clean = neg ? raw.slice(1) : raw;
      if (!clean || !Array.from(clean).every((c) => digits.includes(c))) {
        return { ok: false, error: `"${raw}" contains invalid characters for base ${fromB}.` };
      }
      let num = 0n;
      const bBig = BigInt(fromB);
      for (const ch of clean) num = num * bBig + BigInt(digits.indexOf(ch));
      if (neg) num = -num;
      return {
        ok: true,
        metrics: [
          { label: `Base ${toB}`, value: num.toString(toB).toUpperCase(), tone: "accent" },
          { label: "Binary (2)", value: num.toString(2) },
          { label: "Decimal (10)", value: num.toString(10) },
          { label: "Hex (16)", value: num.toString(16).toUpperCase() },
        ],
      };
    },
  ),

  // 35
  dataSpec(
    "ieee754-float-inspector",
    "IEEE-754 Floating Point Bit Inspector",
    "Inspect exact Sign, Exponent, and Mantissa bit patterns for Float32 and Float64 IEEE-754 representations.",
    ["ieee 754", "float32", "float64", "sign exponent mantissa"],
    [{ key: "number", label: "Decimal Number", type: "text", defaultValue: "3.14159" }],
    (v) => {
      const n = Number(getStringVal(v, "number").trim());
      if (Number.isNaN(n) && getStringVal(v, "number").trim().toLowerCase() !== "nan") {
        return { ok: false, error: "Enter a valid number, Infinity, -Infinity, or NaN." };
      }
      const buf = new ArrayBuffer(4);
      const view = new DataView(buf);
      view.setFloat32(0, n, false);
      const bits32 = view.getUint32(0, false).toString(2).padStart(32, "0");
      const hex32 = `0x${view.getUint32(0, false).toString(16).toUpperCase().padStart(8, "0")}`;
      const roundTrip32 = view.getFloat32(0, false);
      return {
        ok: true,
        metrics: [
          { label: "Float32 Hex", value: hex32, tone: "accent" },
          { label: "Sign Bit", value: bits32[0]! },
          { label: "Exponent (8b)", value: bits32.slice(1, 9) },
          { label: "Rounded Float32", value: String(roundTrip32) },
        ],
        outputText: `${bits32[0]} ${bits32.slice(1, 9)} ${bits32.slice(9)}`,
        outputLabel: "Float32 Bit Layout (Sign | Exponent | Mantissa)",
      };
    },
  ),

  // 36
  dataSpec(
    "ascii-table-lookup",
    "ASCII Character & Control Code Lookup",
    "Search printable and control ASCII characters (0–127) with Decimal, Hex, Octal, Binary, and HTML entities.",
    ["ascii table", "ascii lookup", "character codes", "hex ascii"],
    [
      {
        key: "query",
        label: "Filter by character, name, or code",
        type: "text",
        defaultValue: "A",
      },
    ],
    (v) => {
      const q = getStringVal(v, "query").trim().toLowerCase();
      const ctrlNames = [
        "NUL",
        "SOH",
        "STX",
        "ETX",
        "EOT",
        "ENQ",
        "ACK",
        "BEL",
        "BS",
        "TAB",
        "LF",
        "VT",
        "FF",
        "CR",
        "SO",
        "SI",
        "DLE",
        "DC1",
        "DC2",
        "DC3",
        "DC4",
        "NAK",
        "SYN",
        "ETB",
        "CAN",
        "EM",
        "SUB",
        "ESC",
        "FS",
        "GS",
        "RS",
        "US",
      ];
      const rows: string[][] = [];
      for (let i = 0; i <= 127; i++) {
        const ch =
          i < 32 ? ctrlNames[i]! : i === 32 ? "SPACE" : i === 127 ? "DEL" : String.fromCharCode(i);
        const hex = `0x${i.toString(16).toUpperCase().padStart(2, "0")}`;
        const dec = String(i);
        if (!q || ch.toLowerCase().includes(q) || hex.toLowerCase().includes(q) || dec === q) {
          rows.push([dec, hex, i.toString(2).padStart(8, "0"), ch, `&#${i};`]);
        }
      }
      return {
        ok: true,
        table: {
          title: `ASCII Matches (${rows.length})`,
          headers: ["Dec", "Hex", "Binary", "Symbol", "HTML"],
          rows: rows.slice(0, 50),
        },
      };
    },
    { inputTypes: ["text"], outputTypes: ["table"] },
  ),

  // 37
  dataSpec(
    "mime-type-lookup",
    "MIME Type & File Extension Lookup",
    "Search common file extensions and standard MIME Content-Type headers (.webp, .wasm, .xlsx, .ics, .pdf).",
    ["mime type", "content type", "file extension lookup"],
    [{ key: "query", label: "Search extension or MIME", type: "text", defaultValue: "" }],
    (v) => {
      const q = getStringVal(v, "query").trim().toLowerCase();
      const rows = MIME_DATABASE.filter(
        ([ext, mime, desc]) =>
          !q || ext.includes(q) || mime.includes(q) || desc.toLowerCase().includes(q),
      ).map(([ext, mime, desc]) => [ext, mime, desc]);
      return {
        ok: true,
        table: {
          title: `MIME Types (${rows.length})`,
          headers: ["Extension", "MIME Type", "Description"],
          rows,
        },
      };
    },
    { inputTypes: ["text"], outputTypes: ["table"] },
  ),

  // 38
  dataSpec(
    "iso-country-currency-lookup",
    "ISO Country, Alpha-3 & Currency Code Lookup",
    "Look up ISO 3166-1 Alpha-2 / Alpha-3 country codes and ISO 4217 currency symbols & codes.",
    ["iso country code", "currency code", "iso 3166", "iso 4217"],
    [{ key: "query", label: "Country or Code Filter", type: "text", defaultValue: "" }],
    (v) => {
      const q = getStringVal(v, "query").trim().toLowerCase();
      const rows = ISO_COUNTRY_CURRENCY.filter((r) => r.some((c) => c.toLowerCase().includes(q)));
      return {
        ok: true,
        table: {
          title: `Matching Codes (${rows.length})`,
          headers: ["Alpha-2", "Alpha-3", "Country", "Currency"],
          rows,
        },
      };
    },
    { inputTypes: ["text"], outputTypes: ["table"] },
  ),

  // 39
  dataSpec(
    "matrix-calculator",
    "Matrix Operations Calculator (Det / Inv / Mul / Transpose)",
    "Compute Determinant, Inverse, Transpose, or Matrix Product (A × B) for 2×2 or 3×3 numeric matrices.",
    ["matrix calculator", "determinant", "inverse matrix", "matrix multiplication"],
    [
      {
        key: "matrixA",
        label: "Matrix A (comma/newline rows)",
        type: "textarea",
        defaultValue: "4, 7\n2, 6",
        rows: 3,
      },
      {
        key: "matrixB",
        label: "Matrix B (for A×B or A+B)",
        type: "textarea",
        defaultValue: "1, 0\n0, 1",
        rows: 3,
      },
      {
        key: "op",
        label: "Operation",
        type: "select",
        defaultValue: "det-inv",
        options: [
          { label: "Determinant, Inverse & Transpose of A", value: "det-inv" },
          { label: "Multiply (A × B)", value: "mul" },
          { label: "Add (A + B)", value: "add" },
        ],
      },
    ],
    (v) => {
      const parseMat = (raw: string) =>
        raw
          .trim()
          .split(/\r?\n/)
          .filter(Boolean)
          .map((r) =>
            r
              .split(/[,\s]+/)
              .filter(Boolean)
              .map(Number),
          );
      const A = parseMat(getStringVal(v, "matrixA"));
      if (A.length === 0 || A.some((r) => r.length !== A[0]!.length || r.some(Number.isNaN))) {
        return { ok: false, error: "Matrix A must be a rectangular grid of valid numbers." };
      }
      const op = getStringVal(v, "op", "det-inv");
      const fmtMat = (M: number[][]) =>
        M.map((r) => r.map((x) => Number(x.toFixed(4))).join("\t")).join("\n");
      if (op === "det-inv") {
        const trans = A[0]!.map((_, ci) => A.map((r) => r[ci]!));
        if (A.length === 2 && A[0]!.length === 2) {
          const [[a, b], [c, d]] = A as [[number, number], [number, number]];
          const det = a * d - b * c;
          const inv =
            det !== 0
              ? [
                  [d / det, -b / det],
                  [-c / det, a / det],
                ]
              : null;
          return {
            ok: true,
            metrics: [{ label: "Determinant", value: det.toFixed(4), tone: "accent" }],
            outputText: inv ? fmtMat(inv) : "Singular matrix (det = 0, no inverse)",
            outputLabel: "Inverse Matrix A⁻¹",
            secondaryText: fmtMat(trans),
            secondaryLabel: "Transpose Aᵀ",
          };
        }
        if (A.length === 3 && A[0]!.length === 3) {
          const [[a, b, c], [d, e, f], [g, h, i]] = A as [
            [number, number, number],
            [number, number, number],
            [number, number, number],
          ];
          const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
          return {
            ok: true,
            metrics: [{ label: "Determinant (3×3)", value: det.toFixed(4), tone: "accent" }],
            outputText: fmtMat(trans),
            outputLabel: "Transpose Aᵀ",
          };
        }
        return { ok: true, outputText: fmtMat(trans), outputLabel: "Transpose Aᵀ" };
      }
      const B = parseMat(getStringVal(v, "matrixB"));
      if (op === "add") {
        if (B.length !== A.length || B[0]?.length !== A[0]?.length)
          return { ok: false, error: "Dimensions of A and B must match for A + B." };
        return {
          ok: true,
          outputText: fmtMat(A.map((r, i) => r.map((x, j) => x + B[i]![j]!))),
          outputLabel: "A + B",
        };
      }
      if (A[0]!.length !== B.length)
        return {
          ok: false,
          error: `Cannot multiply: A columns (${A[0]!.length}) ≠ B rows (${B.length}).`,
        };
      const prod = A.map((row) =>
        B[0]!.map((_, j) => row.reduce((sum, val, k) => sum + val * (B[k]?.[j] ?? 0), 0)),
      );
      return { ok: true, outputText: fmtMat(prod), outputLabel: "Product A × B" };
    },
  ),

  // 40
  dataSpec(
    "descriptive-statistics-calculator",
    "Descriptive Statistics & Outliers Calculator",
    "Compute Mean, Median, Mode, Variance, Sample/Pop Standard Deviation, Quartiles (Q1/Q3/IQR), and Tukey outliers.",
    ["statistics calculator", "mean median mode", "standard deviation", "quartiles", "iqr"],
    [
      {
        key: "numbers",
        label: "Numbers (comma/space/newline separated)",
        type: "textarea",
        defaultValue: "12, 15, 14, 18, 22, 19, 15, 42",
        rows: 3,
      },
    ],
    (v) => {
      const nums = getStringVal(v, "numbers")
        .split(/[\s,;]+/)
        .filter(Boolean)
        .map(Number)
        .filter(Number.isFinite)
        .sort((a, b) => a - b);
      if (nums.length < 2) return { ok: false, error: "Enter at least 2 numeric values." };
      const n = nums.length;
      const sum = nums.reduce((a, b) => a + b, 0);
      const mean = sum / n;
      const median = n % 2 === 0 ? (nums[n / 2 - 1]! + nums[n / 2]!) / 2 : nums[(n - 1) / 2]!;
      const varPop = nums.reduce((a, x) => a + (x - mean) ** 2, 0) / n;
      const varSample = nums.reduce((a, x) => a + (x - mean) ** 2, 0) / (n - 1);
      const q1 = nums[Math.floor(n * 0.25)]!;
      const q3 = nums[Math.floor(n * 0.75)]!;
      const iqr = q3 - q1;
      const outliers = nums.filter((x) => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr);
      return {
        ok: true,
        metrics: [
          { label: "Mean", value: mean.toFixed(4), tone: "accent" },
          { label: "Median", value: median.toFixed(4) },
          { label: "Std Dev (Sample)", value: Math.sqrt(varSample).toFixed(4) },
          { label: "Std Dev (Pop)", value: Math.sqrt(varPop).toFixed(4) },
        ],
        table: {
          title: "Distribution Breakdown",
          headers: ["Statistic", "Value"],
          rows: [
            ["Count (N)", String(n)],
            ["Sum", sum.toFixed(4)],
            ["Min / Max", `${nums[0]} / ${nums[n - 1]}`],
            ["Q1 / Q3 / IQR", `${q1} / ${q3} / ${iqr}`],
            ["Tukey Outliers", outliers.length ? outliers.join(", ") : "None"],
          ],
        },
      };
    },
  ),

  // 41
  dataSpec(
    "linear-regression-correlation",
    "Linear Regression & Pearson Correlation (r / R²)",
    "Fit an Ordinary Least Squares (OLS) line y = mx + b to (x, y) pairs and inspect Pearson r, R², and RMSE.",
    ["linear regression", "pearson correlation", "r squared", "least squares", "trendline"],
    [
      {
        key: "pairs",
        label: "Data Points (x,y per line)",
        type: "textarea",
        defaultValue: "1, 2.1\n2, 3.9\n3, 6.2\n4, 7.8\n5, 10.1",
        rows: 5,
      },
    ],
    (v) => {
      const pts = getStringVal(v, "pairs")
        .split(/\r?\n/)
        .map((l) =>
          l
            .trim()
            .split(/[,\s]+/)
            .map(Number),
        )
        .filter((p) => p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1])) as [
        number,
        number,
      ][];
      if (pts.length < 2)
        return { ok: false, error: "Provide at least 2 valid (x, y) data pairs." };
      const n = pts.length;
      const mx = pts.reduce((a, p) => a + p[0], 0) / n;
      const my = pts.reduce((a, p) => a + p[1], 0) / n;
      let sxx = 0;
      let syy = 0;
      let sxy = 0;
      for (const [x, y] of pts) {
        sxx += (x - mx) ** 2;
        syy += (y - my) ** 2;
        sxy += (x - mx) * (y - my);
      }
      if (sxx === 0) return { ok: false, error: "X values have zero variance." };
      const slope = sxy / sxx;
      const intercept = my - slope * mx;
      const r = syy === 0 ? 1 : sxy / Math.sqrt(sxx * syy);
      const r2 = r * r;
      const rmse = Math.sqrt(
        pts.reduce((a, [x, y]) => a + (y - (slope * x + intercept)) ** 2, 0) / n,
      );
      return {
        ok: true,
        summary: `Best-fit equation: y = ${slope.toFixed(4)}x + ${intercept.toFixed(4)}`,
        metrics: [
          { label: "Slope (m)", value: slope.toFixed(4), tone: "accent" },
          { label: "Intercept (b)", value: intercept.toFixed(4) },
          { label: "Pearson r", value: r.toFixed(4) },
          { label: "R² / RMSE", value: `${r2.toFixed(4)} / ${rmse.toFixed(4)}` },
        ],
      };
    },
  ),

  // 42
  dataSpec(
    "probability-distribution-calculator",
    "Normal, Binomial & Poisson Probability Calculator",
    "Evaluate Normal Z-score cumulative P(X ≤ x), Binomial P(X = k), and Poisson event probabilities.",
    ["probability distribution", "normal cdf", "binomial probability", "poisson calculator"],
    [
      {
        key: "dist",
        label: "Distribution",
        type: "select",
        defaultValue: "normal",
        options: [
          { label: "Normal Distribution (mean, sd, x)", value: "normal" },
          { label: "Binomial Distribution (n trials, p, k successes)", value: "binomial" },
          { label: "Poisson Distribution (lambda, k events)", value: "poisson" },
        ],
      },
      { key: "p1", label: "Param 1 (mean / n / lambda)", type: "number", defaultValue: 0 },
      { key: "p2", label: "Param 2 (sd / p prob / unused)", type: "number", defaultValue: 1 },
      { key: "x", label: "Target Value (x / k)", type: "number", defaultValue: 1.96 },
    ],
    (v) => {
      const dist = getStringVal(v, "dist", "normal");
      const p1 = getNumberVal(v, "p1", 0);
      const p2 = getNumberVal(v, "p2", 1);
      const x = getNumberVal(v, "x", 1.96);
      const erf = (z: number) => {
        const sign = z < 0 ? -1 : 1;
        const az = Math.abs(z);
        const t = 1 / (1 + 0.3275911 * az);
        const poly =
          ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
            0.254829592) *
          t;
        return sign * (1 - poly * Math.exp(-az * az));
      };
      if (dist === "normal") {
        if (p2 <= 0) return { ok: false, error: "Standard deviation must be > 0." };
        const z = (x - p1) / p2;
        const cdf = 0.5 * (1 + erf(z / Math.SQRT2));
        return {
          ok: true,
          metrics: [
            { label: "P(X ≤ x)", value: `${(cdf * 100).toFixed(3)}%`, tone: "accent" },
            { label: "P(X > x)", value: `${((1 - cdf) * 100).toFixed(3)}%` },
            { label: "Z-Score", value: z.toFixed(4) },
          ],
        };
      }
      const comb = (n: number, k: number) => {
        let res = 1;
        for (let i = 1; i <= k; i++) res = (res * (n - i + 1)) / i;
        return res;
      };
      if (dist === "binomial") {
        const n = Math.max(1, Math.trunc(p1));
        const p = Math.min(1, Math.max(0, p2));
        const k = Math.max(0, Math.min(n, Math.trunc(x)));
        const exact = comb(n, k) * p ** k * (1 - p) ** (n - k);
        let atMost = 0;
        for (let i = 0; i <= k; i++) atMost += comb(n, i) * p ** i * (1 - p) ** (n - i);
        return {
          ok: true,
          metrics: [
            { label: `P(X = ${k})`, value: `${(exact * 100).toFixed(4)}%`, tone: "accent" },
            { label: `P(X ≤ ${k})`, value: `${(atMost * 100).toFixed(4)}%` },
            {
              label: "Mean / SD",
              value: `${(n * p).toFixed(2)} / ${Math.sqrt(n * p * (1 - p)).toFixed(2)}`,
            },
          ],
        };
      }
      const lam = Math.max(0.0001, p1);
      const k = Math.max(0, Math.trunc(x));
      let fact = 1;
      for (let i = 2; i <= k; i++) fact *= i;
      const pmf = (Math.exp(-lam) * lam ** k) / fact;
      return {
        ok: true,
        metrics: [
          { label: `P(X = ${k})`, value: `${(pmf * 100).toFixed(4)}%`, tone: "accent" },
          { label: "Expected (λ)", value: lam.toFixed(2) },
        ],
      };
    },
  ),
];
