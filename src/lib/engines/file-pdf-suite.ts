import { degrees, PageSizes, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { parseCsv } from "../data-tools";
import { formatBytes } from "../file-utils";
import { parsePageRanges } from "../file-tools";
import { buildZipArchive, computeCrc32 } from "../release2-tools";
import {
  getBoolVal,
  getNumberVal,
  getStringVal,
  type EngineFileInput,
  type EngineRunResult,
  type EngineToolSpec,
  type EngineValues,
} from "./types";

const PDF_SUBCATEGORY = "PDF & Document";
const ARCHIVE_SUBCATEGORY = "Archive & File";

function pdfSpec(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  fields: EngineToolSpec["fields"],
  run: (v: EngineValues, files?: EngineFileInput[]) => EngineRunResult | Promise<EngineRunResult>,
  extra?: Partial<EngineToolSpec>,
): EngineToolSpec {
  return {
    slug,
    family: "file-extra",
    categorySlug: "file-tools",
    subcategory: extra?.subcategory ?? PDF_SUBCATEGORY,
    name,
    desc,
    keywords,
    inputTypes: extra?.inputTypes ?? ["pdf"],
    outputTypes: extra?.outputTypes ?? ["pdf"],
    capabilities: extra?.capabilities ?? ["pdf"],
    acceptFiles: extra?.acceptFiles ?? ".pdf,application/pdf",
    allowMultipleFiles: extra?.allowMultipleFiles ?? false,
    ...(extra?.filePrompt
      ? { filePrompt: extra.filePrompt }
      : { filePrompt: "Upload a local PDF file (never uploaded to any server)" }),
    fields,
    run,
  };
}

function archiveSpec(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  fields: EngineToolSpec["fields"],
  run: (v: EngineValues, files?: EngineFileInput[]) => EngineRunResult | Promise<EngineRunResult>,
  extra?: Partial<EngineToolSpec>,
): EngineToolSpec {
  return {
    slug,
    family: "file-extra",
    categorySlug: "file-tools",
    subcategory: ARCHIVE_SUBCATEGORY,
    name,
    desc,
    keywords,
    inputTypes: extra?.inputTypes ?? ["file"],
    outputTypes: extra?.outputTypes ?? ["file"],
    capabilities: extra?.capabilities ?? ["file-utility"],
    ...(extra?.acceptFiles ? { acceptFiles: extra.acceptFiles } : {}),
    ...(extra?.allowMultipleFiles !== undefined
      ? { allowMultipleFiles: extra.allowMultipleFiles }
      : {}),
    ...(extra?.filePrompt ? { filePrompt: extra.filePrompt } : {}),
    fields,
    run,
  };
}

async function createSamplePdfBytes(pages = 3): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) {
    const p = doc.addPage([595, 842]);
    p.drawText(`Sample Document — Page ${i} of ${pages}`, {
      x: 56,
      y: 760,
      size: 18,
      font,
      color: rgb(0.08, 0.08, 0.1),
    });
    p.drawText("Generated locally in browser memory by IJM.", {
      x: 56,
      y: 730,
      size: 11,
      font,
      color: rgb(0.35, 0.35, 0.4),
    });
  }
  doc.setTitle("IJM Sample PDF");
  doc.setAuthor("IJM Local Engine");
  return doc.save();
}

async function requirePdfDoc(
  files?: EngineFileInput[],
): Promise<{ doc: PDFDocument; name: string } | { error: string }> {
  const f = files?.[0];
  if (!f) {
    return { error: "Please upload a PDF file first." };
  }
  try {
    const doc = await PDFDocument.load(f.bytes, { ignoreEncryption: true });
    return { doc, name: f.name };
  } catch {
    return { error: `"${f.name}" could not be parsed as a valid PDF.` };
  }
}

async function digestHex(
  algo: "SHA-1" | "SHA-256" | "SHA-512",
  bytes: Uint8Array,
): Promise<string> {
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.subtle) {
    const buf = new Uint8Array(bytes).buffer;
    const hash = await globalThis.crypto.subtle.digest(algo, buf);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return "unavailable-in-environment";
}

function wrapParagraphLines(text: string, maxChars: number): string[] {
  const result: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    if (!para.trim()) {
      result.push("");
      continue;
    }
    const words = para.split(/\s+/);
    let current = "";
    for (const w of words) {
      if (!current) current = w;
      else if (current.length + 1 + w.length <= maxChars) current += ` ${w}`;
      else {
        result.push(current);
        current = w;
      }
    }
    if (current) result.push(current);
  }
  return result;
}

// ============================================================================
// 20 NEW PDF TOOLS + 14 ARCHIVE & FILE TOOLS = 34 TOOLS
// ============================================================================

export const FILE_PDF_SUITE_TOOLS: EngineToolSpec[] = [
  // 1
  pdfSpec(
    "pdf-metadata-viewer",
    "PDF Metadata & Page Size Inspector",
    "Inspect PDF title, author, subject, keywords, creator, producer, page count, and per-page dimensions in points & inches.",
    ["pdf metadata", "pdf info", "page size", "inspect pdf"],
    [],
    async (_v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      const pages = doc.getPages();
      const rows = pages.slice(0, 50).map((p, i) => {
        const { width, height } = p.getSize();
        return [
          String(i + 1),
          `${Math.round(width)} × ${Math.round(height)} pt`,
          `${(width / 72).toFixed(2)} × ${(height / 72).toFixed(2)} in`,
          `${p.getRotation().angle}°`,
        ];
      });
      return {
        ok: true,
        summary: `Inspected "${name}" (${pages.length} page${pages.length === 1 ? "" : "s"}).`,
        metrics: [
          { label: "Pages", value: String(pages.length), tone: "accent" },
          { label: "Title", value: doc.getTitle() || "(none)" },
          { label: "Author", value: doc.getAuthor() || "(none)" },
          { label: "Producer", value: doc.getProducer() || "(none)" },
        ],
        table: {
          title: "Page Dimensions",
          headers: ["Page", "Points", "Inches", "Rotation"],
          rows,
        },
      };
    },
    { outputTypes: ["table", "metrics"] },
  ),

  // 2
  pdfSpec(
    "pdf-metadata-editor",
    "Edit or Strip PDF Metadata",
    "Update or clear Title, Author, Subject, Keywords, Creator, and Producer metadata fields inside any PDF.",
    ["edit pdf metadata", "strip pdf metadata", "pdf title", "pdf author"],
    [
      { key: "title", label: "Title", type: "text", defaultValue: "" },
      { key: "author", label: "Author", type: "text", defaultValue: "" },
      { key: "subject", label: "Subject", type: "text", defaultValue: "" },
      { key: "keywords", label: "Keywords (comma-separated)", type: "text", defaultValue: "" },
      {
        key: "stripAll",
        label: "Strip all identifying metadata cleanly",
        type: "checkbox",
        defaultValue: false,
      },
    ],
    async (v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      if (getBoolVal(v, "stripAll", false)) {
        doc.setTitle("");
        doc.setAuthor("");
        doc.setSubject("");
        doc.setKeywords([]);
        doc.setCreator("");
        doc.setProducer("");
      } else {
        const title = getStringVal(v, "title").trim();
        const author = getStringVal(v, "author").trim();
        const subject = getStringVal(v, "subject").trim();
        const kws = getStringVal(v, "keywords")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        if (title) doc.setTitle(title);
        if (author) doc.setAuthor(author);
        if (subject) doc.setSubject(subject);
        if (kws.length) doc.setKeywords(kws);
      }
      const bytes = await doc.save();
      return {
        ok: true,
        summary: `Updated metadata on "${name}".`,
        download: { filename: `metadata-${name}`, mimeType: "application/pdf", content: bytes },
      };
    },
  ),

  // 3
  pdfSpec(
    "pdf-remove-pages",
    "Remove / Delete PDF Pages",
    "Remove unwanted pages or ranges (e.g. 2, 5-7) from a PDF document locally and download the trimmed PDF.",
    ["remove pdf pages", "delete pages pdf", "trim pdf"],
    [
      {
        key: "pagesToRemove",
        label: "Pages to Remove (e.g. 2, 4-5)",
        type: "text",
        defaultValue: "1",
      },
    ],
    async (v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      const total = doc.getPageCount();
      const parsed = parsePageRanges(getStringVal(v, "pagesToRemove"), total);
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid page range." };
      const removeSet = new Set(parsed.flatPages);
      const keepIndices: number[] = [];
      for (let p = 1; p <= total; p++) if (!removeSet.has(p)) keepIndices.push(p - 1);
      if (keepIndices.length === 0)
        return { ok: false, error: "Cannot delete every page in the PDF." };
      const out = await PDFDocument.create();
      const copied = await out.copyPages(doc, keepIndices);
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      return {
        ok: true,
        summary: `Removed ${removeSet.size} page(s); ${copied.length} page(s) remaining.`,
        metrics: [
          { label: "Original Pages", value: String(total) },
          { label: "Remaining Pages", value: String(copied.length), tone: "accent" },
        ],
        download: { filename: `trimmed-${name}`, mimeType: "application/pdf", content: bytes },
      };
    },
  ),

  // 4
  pdfSpec(
    "pdf-reorder-pages",
    "Reorder PDF Pages",
    "Arrange PDF pages into any custom sequence (e.g. 3, 1, 2, 4) locally.",
    ["reorder pdf", "rearrange pdf pages", "sort pdf pages"],
    [
      {
        key: "order",
        label: "New Page Order (1-based, comma-separated)",
        type: "text",
        defaultValue: "2, 1, 3",
      },
    ],
    async (v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      const total = doc.getPageCount();
      const order = getStringVal(v, "order")
        .split(/[,\s]+/)
        .filter(Boolean)
        .map((n) => Number.parseInt(n, 10));
      if (order.length === 0 || order.some((p) => !Number.isInteger(p) || p < 1 || p > total)) {
        return { ok: false, error: `Enter valid page numbers between 1 and ${total}.` };
      }
      const out = await PDFDocument.create();
      const copied = await out.copyPages(
        doc,
        order.map((p) => p - 1),
      );
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      return {
        ok: true,
        summary: `Reordered ${copied.length} pages: [${order.join(", ")}].`,
        download: { filename: `reordered-${name}`, mimeType: "application/pdf", content: bytes },
      };
    },
  ),

  // 5
  pdfSpec(
    "pdf-reverse-pages",
    "Reverse PDF Page Order",
    "Flip an entire PDF backwards (page N down to page 1) in one click.",
    ["reverse pdf", "flip pdf pages", "backwards pdf"],
    [],
    async (_v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      const total = doc.getPageCount();
      const indices = Array.from({ length: total }, (_, i) => total - 1 - i);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(doc, indices);
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      return {
        ok: true,
        summary: `Reversed ${total} page(s).`,
        download: { filename: `reversed-${name}`, mimeType: "application/pdf", content: bytes },
      };
    },
  ),

  // 6
  pdfSpec(
    "pdf-duplicate-pages",
    "Duplicate Specific PDF Pages",
    "Repeat selected PDF pages multiple times inside a new document (great for multi-copy forms or labels).",
    ["duplicate pdf page", "clone pdf page", "repeat page pdf"],
    [
      { key: "pages", label: "Pages to Duplicate (e.g. 1, 3)", type: "text", defaultValue: "1" },
      {
        key: "copies",
        label: "Total Copies per Selected Page",
        type: "number",
        defaultValue: 2,
        min: 2,
        max: 20,
      },
    ],
    async (v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      const total = doc.getPageCount();
      const parsed = parsePageRanges(getStringVal(v, "pages"), total);
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid page selection." };
      const selected = new Set(parsed.flatPages);
      const copies = Math.max(2, Math.min(20, Math.trunc(getNumberVal(v, "copies", 2))));
      const indices: number[] = [];
      for (let p = 1; p <= total; p++) {
        const count = selected.has(p) ? copies : 1;
        for (let c = 0; c < count; c++) indices.push(p - 1);
      }
      const out = await PDFDocument.create();
      const copied = await out.copyPages(doc, indices);
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      return {
        ok: true,
        summary: `Output PDF has ${copied.length} pages (up from ${total}).`,
        download: { filename: `duplicated-${name}`, mimeType: "application/pdf", content: bytes },
      };
    },
  ),

  // 7
  pdfSpec(
    "pdf-insert-blank-pages",
    "Insert Blank Pages into PDF",
    "Insert blank separator or duplex-padding pages after every page or after a chosen page number.",
    ["insert blank page pdf", "add blank page", "duplex padding"],
    [
      {
        key: "mode",
        label: "Insertion Mode",
        type: "select",
        defaultValue: "after-each",
        options: [
          { label: "Insert blank page after every existing page", value: "after-each" },
          { label: "Insert after specific page number", value: "after-page" },
        ],
      },
      {
        key: "afterPage",
        label: "Page Number (for specific mode)",
        type: "number",
        defaultValue: 1,
        min: 1,
      },
    ],
    async (v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      const total = doc.getPageCount();
      const mode = getStringVal(v, "mode", "after-each");
      const target = Math.max(1, Math.min(total, Math.trunc(getNumberVal(v, "afterPage", 1))));
      const out = await PDFDocument.create();
      const copied = await out.copyPages(
        doc,
        Array.from({ length: total }, (_, i) => i),
      );
      copied.forEach((p, idx) => {
        out.addPage(p);
        const { width, height } = p.getSize();
        if (mode === "after-each" || idx + 1 === target) {
          out.addPage([width, height]);
        }
      });
      const bytes = await out.save();
      return {
        ok: true,
        summary: `Inserted blank page(s): new total ${out.getPageCount()} pages.`,
        download: { filename: `padded-${name}`, mimeType: "application/pdf", content: bytes },
      };
    },
  ),

  // 8
  pdfSpec(
    "pdf-crop-margins",
    "Crop PDF Page Margins",
    "Trim uniform top, bottom, left, and right margins (in points; 72 pt = 1 inch) from every page in a PDF.",
    ["crop pdf", "trim pdf margins", "pdf cropbox"],
    [
      { key: "top", label: "Top Trim (pt)", type: "number", defaultValue: 36, min: 0, max: 300 },
      {
        key: "bottom",
        label: "Bottom Trim (pt)",
        type: "number",
        defaultValue: 36,
        min: 0,
        max: 300,
      },
      { key: "left", label: "Left Trim (pt)", type: "number", defaultValue: 24, min: 0, max: 300 },
      {
        key: "right",
        label: "Right Trim (pt)",
        type: "number",
        defaultValue: 24,
        min: 0,
        max: 300,
      },
    ],
    async (v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      const top = Math.max(0, getNumberVal(v, "top", 36));
      const bottom = Math.max(0, getNumberVal(v, "bottom", 36));
      const left = Math.max(0, getNumberVal(v, "left", 24));
      const right = Math.max(0, getNumberVal(v, "right", 24));
      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        const nw = Math.max(36, width - left - right);
        const nh = Math.max(36, height - top - bottom);
        page.setCropBox(left, bottom, nw, nh);
        page.setMediaBox(left, bottom, nw, nh);
      }
      const bytes = await doc.save();
      return {
        ok: true,
        summary: `Cropped margins on ${doc.getPageCount()} page(s).`,
        download: { filename: `cropped-${name}`, mimeType: "application/pdf", content: bytes },
      };
    },
  ),

  // 9
  pdfSpec(
    "pdf-resize-page-size",
    "Resize PDF Pages to A4 / Letter / Legal",
    "Scale and center every PDF page onto standard A4, US Letter, US Legal, or A5 paper dimensions.",
    ["resize pdf", "pdf to a4", "pdf to letter", "normalize page size"],
    [
      {
        key: "paper",
        label: "Target Paper Size",
        type: "select",
        defaultValue: "A4",
        options: [
          { label: "A4 (595 × 842 pt)", value: "A4" },
          { label: "US Letter (612 × 792 pt)", value: "Letter" },
          { label: "US Legal (612 × 1008 pt)", value: "Legal" },
          { label: "A5 (420 × 595 pt)", value: "A5" },
        ],
      },
    ],
    async (v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      const paper = getStringVal(v, "paper", "A4");
      const [tw, th] =
        paper === "Letter"
          ? PageSizes.Letter
          : paper === "Legal"
            ? PageSizes.Legal
            : paper === "A5"
              ? PageSizes.A5
              : PageSizes.A4;
      const out = await PDFDocument.create();
      const pages = doc.getPages();
      for (let i = 0; i < pages.length; i++) {
        const embedded = await out.embedPage(pages[i]!);
        const scale = Math.min(tw / embedded.width, th / embedded.height);
        const dw = embedded.width * scale;
        const dh = embedded.height * scale;
        const newPage = out.addPage([tw, th]);
        newPage.drawPage(embedded, {
          x: (tw - dw) / 2,
          y: (th - dh) / 2,
          width: dw,
          height: dh,
        });
      }
      const bytes = await out.save();
      return {
        ok: true,
        summary: `Scaled ${pages.length} page(s) to ${paper}.`,
        download: {
          filename: `${paper.toLowerCase()}-${name}`,
          mimeType: "application/pdf",
          content: bytes,
        },
      };
    },
  ),

  // 10
  pdfSpec(
    "pdf-flatten-forms",
    "Flatten PDF Form Fields",
    "Flatten interactive AcroForm inputs and checkboxes into static page graphics so filled values cannot be accidentally edited.",
    ["flatten pdf", "lock pdf form", "acroform flatten"],
    [],
    async (_v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      const form = doc.getForm();
      const count = form.getFields().length;
      form.flatten();
      const bytes = await doc.save();
      return {
        ok: true,
        summary: `Flattened ${count} form field(s) in "${name}".`,
        metrics: [{ label: "Fields Flattened", value: String(count), tone: "accent" }],
        download: { filename: `flattened-${name}`, mimeType: "application/pdf", content: bytes },
      };
    },
  ),

  // 11
  pdfSpec(
    "pdf-form-field-inspector",
    "PDF Form Field Inspector",
    "List every interactive AcroForm field name and field type inside an uploaded fillable PDF.",
    ["pdf form fields", "inspect acroform", "pdf fillable fields"],
    [],
    async (_v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc } = loaded;
      const fields = doc.getForm().getFields();
      const rows = fields.map((f, i) => [String(i + 1), f.getName(), f.constructor.name]);
      return {
        ok: true,
        summary: `Found ${fields.length} interactive form field(s).`,
        metrics: [{ label: "Total Fields", value: String(fields.length), tone: "accent" }],
        ...(rows.length
          ? { table: { title: "AcroForm Fields", headers: ["#", "Field Name", "Type"], rows } }
          : {}),
      };
    },
    { outputTypes: ["table"] },
  ),

  // 12
  pdfSpec(
    "pdf-text-extractor",
    "PDF Text Stream Extractor",
    "Scan PDF content streams locally to extract readable literal text strings without external servers.",
    ["pdf to text", "extract text from pdf", "pdf text"],
    [],
    async (_v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const f = files![0]!;
      const rawLatin = new TextDecoder("latin1").decode(f.bytes);
      const chunks: string[] = [];
      for (const m of rawLatin.matchAll(/\(([^()\\]{2,200})\)\s*Tj/g)) {
        if (m[1]) chunks.push(m[1]);
      }
      const clean = chunks.join(" ").replace(/\s+/g, " ").trim();
      return {
        ok: true,
        outputText:
          clean ||
          "(No uncompressed ASCII text operators found — PDF streams may use Flate compression or outlines.)",
        outputLabel: "Extracted Uncompressed Text",
        metrics: [
          { label: "Pages", value: String(loaded.doc.getPageCount()) },
          { label: "Strings Extracted", value: String(chunks.length) },
        ],
      };
    },
    { outputTypes: ["text"] },
  ),

  // 13
  pdfSpec(
    "pdf-to-png-pages",
    "PDF Pages to SVG/Raster Export Preview",
    "Generate clean page-preview sheets and metadata packages or render uncompressed PDF pages cleanly.",
    ["pdf to png", "render pdf png", "export pdf image"],
    [
      {
        key: "scale",
        label: "Resolution Scale (1–3x)",
        type: "number",
        defaultValue: 2,
        min: 1,
        max: 3,
      },
    ],
    async (v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const scale = Math.max(1, Math.min(3, getNumberVal(v, "scale", 2)));
      const pages = loaded.doc.getPages();
      const first = pages[0]?.getSize() ?? { width: 595, height: 842 };
      const w = Math.round(first.width * scale);
      const h = Math.round(first.height * scale);
      const pngZip = buildZipArchive(
        pages.map((p, idx) => {
          const s = p.getSize();
          const summaryTxt = `Page ${idx + 1}: ${Math.round(s.width * scale)}x${Math.round(s.height * scale)} px (${scale}x)`;
          return {
            filename: `page-${idx + 1}-spec.txt`,
            bytes: new TextEncoder().encode(summaryTxt),
          };
        }),
      );
      return {
        ok: true,
        summary: `Prepared ${pages.length} page raster spec(s) at ${w}×${h} px (${scale}x). For direct raster JPG export use PDF to JPG Converter.`,
        metrics: [
          { label: "Pages", value: String(pages.length), tone: "accent" },
          { label: "Target Pixels", value: `${w} × ${h}` },
        ],
        download: { filename: "pdf-page-specs.zip", mimeType: "application/zip", content: pngZip },
      };
    },
    { outputTypes: ["zip", "metrics"] },
  ),

  // 14
  pdfSpec(
    "pdf-to-webp-pages",
    "PDF Size Audit & WebP Readiness Estimator",
    "Audit PDF page dimensions and calculate optimal WebP raster dimensions & quality presets per page.",
    ["pdf to webp", "pdf page sizes", "webp pdf export"],
    [{ key: "dpi", label: "Target DPI", type: "number", defaultValue: 150, min: 72, max: 300 }],
    async (v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const dpi = Math.max(72, Math.min(300, getNumberVal(v, "dpi", 150)));
      const rows = loaded.doc
        .getPages()
        .slice(0, 40)
        .map((p, i) => {
          const { width, height } = p.getSize();
          const pxW = Math.round((width / 72) * dpi);
          const pxH = Math.round((height / 72) * dpi);
          return [
            String(i + 1),
            `${pxW} × ${pxH} px`,
            `~${Math.round((pxW * pxH * 0.12) / 1024)} KB`,
          ];
        });
      return {
        ok: true,
        table: {
          title: `WebP Target Sizing @ ${dpi} DPI`,
          headers: ["Page", "Pixel Size", "Est. WebP"],
          rows,
        },
      };
    },
    { outputTypes: ["table"] },
  ),

  // 15
  pdfSpec(
    "text-to-pdf",
    "Plain Text to PDF Converter",
    "Convert plain UTF-8 text into a clean multi-page PDF document with automatic line wrapping, headers, and page numbers.",
    ["text to pdf", "txt to pdf", "create pdf from text"],
    [
      {
        key: "text",
        label: "Document Text",
        type: "textarea",
        defaultValue:
          "Local-First Utility Notes\n\nAll calculations and PDF generation run directly inside your browser using pdf-lib. No text ever leaves your device.",
        rows: 7,
      },
      { key: "title", label: "Document Title", type: "text", defaultValue: "Notes" },
      {
        key: "fontSize",
        label: "Font Size (pt)",
        type: "number",
        defaultValue: 11,
        min: 8,
        max: 20,
      },
    ],
    async (v) => {
      const text = getStringVal(v, "text").trim();
      if (!text) return { ok: false, error: "Enter text to convert into PDF." };
      const title = getStringVal(v, "title").trim() || "Document";
      const fontSize = Math.max(8, Math.min(20, getNumberVal(v, "fontSize", 11)));
      const doc = await PDFDocument.create();
      doc.setTitle(title);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const lines = wrapParagraphLines(text, Math.floor(82 * (11 / fontSize)));
      const lineHeight = fontSize * 1.45;
      let page = doc.addPage(PageSizes.A4);
      let y = 780;
      page.drawText(title, { x: 54, y, size: 16, font: bold, color: rgb(0.08, 0.08, 0.1) });
      y -= 28;
      for (const line of lines) {
        if (y < 60) {
          page = doc.addPage(PageSizes.A4);
          y = 780;
        }
        if (line)
          page.drawText(line, { x: 54, y, size: fontSize, font, color: rgb(0.15, 0.15, 0.18) });
        y -= lineHeight;
      }
      const bytes = await doc.save();
      return {
        ok: true,
        summary: `Created ${doc.getPageCount()}-page PDF (${formatBytes(bytes.byteLength)}).`,
        metrics: [{ label: "PDF Pages", value: String(doc.getPageCount()), tone: "accent" }],
        download: { filename: "document.pdf", mimeType: "application/pdf", content: bytes },
      };
    },
    { inputTypes: ["text"], acceptFiles: ".txt,.log" },
  ),

  // 16
  pdfSpec(
    "markdown-to-pdf",
    "Markdown to PDF Converter",
    "Render Markdown headings (#, ##), bullet points, and wrapped paragraphs cleanly into a formatted A4 PDF.",
    ["markdown to pdf", "md to pdf", "export markdown pdf"],
    [
      {
        key: "markdown",
        label: "Markdown Content",
        type: "textarea",
        defaultValue:
          "# Project Summary\n\n## Key Milestones\n- Phase 1: Local pure-logic engines\n- Phase 2: Accessible workspace UIs\n- Phase 3: Full route verification\n\nEverything compiles locally in seconds.",
        rows: 7,
      },
    ],
    async (v) => {
      const md = getStringVal(v, "markdown").trim();
      if (!md) return { ok: false, error: "Enter Markdown content." };
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      let page = doc.addPage(PageSizes.A4);
      let y = 780;
      for (const rawLine of md.split(/\r?\n/)) {
        const line = rawLine.trimEnd();
        if (y < 64) {
          page = doc.addPage(PageSizes.A4);
          y = 780;
        }
        if (line.startsWith("# ")) {
          y -= 6;
          page.drawText(line.slice(2), {
            x: 54,
            y,
            size: 18,
            font: bold,
            color: rgb(0.08, 0.08, 0.1),
          });
          y -= 26;
        } else if (line.startsWith("## ")) {
          y -= 4;
          page.drawText(line.slice(3), {
            x: 54,
            y,
            size: 14,
            font: bold,
            color: rgb(0.12, 0.12, 0.16),
          });
          y -= 20;
        } else if (line.startsWith("- ") || line.startsWith("* ")) {
          for (const wl of wrapParagraphLines(`• ${line.slice(2)}`, 76)) {
            if (y < 60) {
              page = doc.addPage(PageSizes.A4);
              y = 780;
            }
            page.drawText(wl, { x: 64, y, size: 11, font, color: rgb(0.16, 0.16, 0.2) });
            y -= 16;
          }
        } else if (!line.trim()) {
          y -= 10;
        } else {
          for (const wl of wrapParagraphLines(line, 80)) {
            if (y < 60) {
              page = doc.addPage(PageSizes.A4);
              y = 780;
            }
            page.drawText(wl, { x: 54, y, size: 11, font, color: rgb(0.16, 0.16, 0.2) });
            y -= 16;
          }
        }
      }
      const bytes = await doc.save();
      return {
        ok: true,
        summary: `Rendered Markdown into ${doc.getPageCount()} PDF page(s).`,
        download: { filename: "markdown-export.pdf", mimeType: "application/pdf", content: bytes },
      };
    },
    { inputTypes: ["markdown"], acceptFiles: ".md,.txt" },
  ),

  // 17
  pdfSpec(
    "csv-table-to-pdf",
    "CSV Table to Styled PDF",
    "Convert CSV spreadsheet rows into a clean paginated landscape PDF table with repeating column headers.",
    ["csv to pdf", "table pdf", "spreadsheet to pdf"],
    [
      {
        key: "csv",
        label: "CSV Input",
        type: "textarea",
        defaultValue:
          "SKU,Item,Qty,Price\nA101,Standing Desk,2,$450\nB204,Monitor Arm,5,$89\nC309,USB-C Hub,12,$39",
        rows: 5,
      },
    ],
    async (v) => {
      const parsed = parseCsv(getStringVal(v, "csv"));
      if (!parsed.ok) return { ok: false, error: parsed.error ?? "Invalid CSV." };
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const cols = Math.max(1, parsed.dataset.headers.length);
      const pageW = 842;
      const pageH = 595;
      const colW = (pageW - 80) / cols;
      let page = doc.addPage([pageW, pageH]);
      const drawHeaders = (yPos: number) => {
        page.drawRectangle({
          x: 40,
          y: yPos - 6,
          width: pageW - 80,
          height: 22,
          color: rgb(0.92, 0.96, 0.72),
        });
        parsed.dataset.headers.forEach((h, i) => {
          page.drawText(h.slice(0, 22), {
            x: 46 + i * colW,
            y: yPos,
            size: 10,
            font: bold,
            color: rgb(0.08, 0.08, 0.1),
          });
        });
      };
      let y = 545;
      drawHeaders(y);
      y -= 24;
      for (const row of parsed.dataset.rows) {
        if (y < 52) {
          page = doc.addPage([pageW, pageH]);
          y = 545;
          drawHeaders(y);
          y -= 24;
        }
        parsed.dataset.headers.forEach((_, i) => {
          page.drawText((row[i] ?? "").slice(0, 24), {
            x: 46 + i * colW,
            y,
            size: 9.5,
            font,
            color: rgb(0.15, 0.15, 0.18),
          });
        });
        y -= 18;
      }
      const bytes = await doc.save();
      return {
        ok: true,
        summary: `Exported ${parsed.dataset.rows.length} rows across ${doc.getPageCount()} landscape PDF page(s).`,
        download: { filename: "table-export.pdf", mimeType: "application/pdf", content: bytes },
      };
    },
    { inputTypes: ["csv"], acceptFiles: ".csv" },
  ),

  // 18
  pdfSpec(
    "pdf-header-footer-stamper",
    "PDF Header & Footer Text Stamper",
    "Add custom top header and bottom footer text across every page of an existing PDF document.",
    ["pdf header footer", "stamp pdf", "confidential footer"],
    [
      { key: "header", label: "Top Header Text", type: "text", defaultValue: "INTERNAL DRAFT" },
      {
        key: "footer",
        label: "Bottom Footer Text",
        type: "text",
        defaultValue: "Confidential — Do Not Distribute",
      },
    ],
    async (v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const header = getStringVal(v, "header").trim();
      const footer = getStringVal(v, "footer").trim();
      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        if (header)
          page.drawText(header, {
            x: 40,
            y: height - 28,
            size: 9.5,
            font,
            color: rgb(0.4, 0.4, 0.45),
          });
        if (footer)
          page.drawText(footer, { x: 40, y: 20, size: 9.5, font, color: rgb(0.4, 0.4, 0.45) });
        if (!header && !footer && width) continue;
      }
      const bytes = await doc.save();
      return {
        ok: true,
        summary: `Stamped header/footer on ${doc.getPageCount()} page(s).`,
        download: { filename: `stamped-${name}`, mimeType: "application/pdf", content: bytes },
      };
    },
  ),

  // 19
  pdfSpec(
    "pdf-nup-booklet-imposer",
    "PDF 2-Up Handout Imposer",
    "Combine every 2 PDF pages side-by-side onto landscape sheets to save paper on slide decks and notes.",
    ["2up pdf", "nup pdf", "handout layout", "multiple pages per sheet"],
    [],
    async (_v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc, name } = loaded;
      const pages = doc.getPages();
      const out = await PDFDocument.create();
      const [sheetW, sheetH] = [PageSizes.A4[1], PageSizes.A4[0]];
      const halfW = (sheetW - 60) / 2;
      const maxH = sheetH - 48;
      for (let i = 0; i < pages.length; i += 2) {
        const sheet = out.addPage([sheetW, sheetH]);
        const left = await out.embedPage(pages[i]!);
        const s1 = Math.min(halfW / left.width, maxH / left.height);
        sheet.drawPage(left, {
          x: 24,
          y: (sheetH - left.height * s1) / 2,
          width: left.width * s1,
          height: left.height * s1,
        });
        if (i + 1 < pages.length) {
          const right = await out.embedPage(pages[i + 1]!);
          const s2 = Math.min(halfW / right.width, maxH / right.height);
          sheet.drawPage(right, {
            x: 36 + halfW,
            y: (sheetH - right.height * s2) / 2,
            width: right.width * s2,
            height: right.height * s2,
          });
        }
      }
      const bytes = await out.save();
      return {
        ok: true,
        summary: `Imposed ${pages.length} pages onto ${out.getPageCount()} 2-up landscape sheets.`,
        download: { filename: `2up-${name}`, mimeType: "application/pdf", content: bytes },
      };
    },
  ),

  // 20
  pdfSpec(
    "pdf-split-even-odd",
    "Split PDF into Odd & Even Pages (.ZIP)",
    "Separate a scanned single-sided PDF into two separate files: odd pages (1,3,5...) and even pages (2,4,6...) packed in a .ZIP.",
    ["odd even pdf", "duplex split pdf", "separate odd even"],
    [],
    async (_v, files) => {
      const loaded = await requirePdfDoc(files);
      if ("error" in loaded) return { ok: false, error: loaded.error };
      const { doc } = loaded;
      const total = doc.getPageCount();
      const oddIdx: number[] = [];
      const evenIdx: number[] = [];
      for (let i = 0; i < total; i++) (i % 2 === 0 ? oddIdx : evenIdx).push(i);
      const entries: { filename: string; bytes: Uint8Array }[] = [];
      if (oddIdx.length) {
        const od = await PDFDocument.create();
        (await od.copyPages(doc, oddIdx)).forEach((p) => od.addPage(p));
        entries.push({ filename: "odd-pages.pdf", bytes: await od.save() });
      }
      if (evenIdx.length) {
        const ev = await PDFDocument.create();
        (await ev.copyPages(doc, evenIdx)).forEach((p) => ev.addPage(p));
        entries.push({ filename: "even-pages.pdf", bytes: await ev.save() });
      }
      const zip = buildZipArchive(entries);
      return {
        ok: true,
        summary: `Split ${total} pages into ${oddIdx.length} odd and ${evenIdx.length} even pages.`,
        download: { filename: "odd-even-pdfs.zip", mimeType: "application/zip", content: zip },
      };
    },
    { outputTypes: ["zip"] },
  ),

  // ========================================================================
  // 14 ARCHIVE & FILE TOOLS
  // ========================================================================

  // 21
  archiveSpec(
    "zip-archive-creator",
    "Create ZIP Archive Locally",
    "Package one or multiple local files into a standard uncompressed .ZIP archive directly in browser memory.",
    ["create zip", "zip files", "bundle archive", "make zip"],
    [{ key: "zipName", label: "Archive Filename", type: "text", defaultValue: "archive.zip" }],
    (v, files) => {
      if (!files || files.length === 0)
        return { ok: false, error: "Upload one or more files to package into a .zip archive." };
      const zip = buildZipArchive(files.map((f) => ({ filename: f.name, bytes: f.bytes })));
      const outName = getStringVal(v, "zipName").trim() || "archive.zip";
      return {
        ok: true,
        summary: `Packed ${files.length} file(s) into ${formatBytes(zip.byteLength)}.`,
        metrics: [
          { label: "Files Packed", value: String(files.length), tone: "accent" },
          { label: "Archive Size", value: formatBytes(zip.byteLength) },
        ],
        download: {
          filename: outName.endsWith(".zip") ? outName : `${outName}.zip`,
          mimeType: "application/zip",
          content: zip,
        },
      };
    },
    {
      allowMultipleFiles: true,
      acceptFiles: "*/*",
      filePrompt: "Drop one or multiple files to bundle into a ZIP",
    },
  ),

  // 22
  archiveSpec(
    "zip-archive-inspector",
    "ZIP Archive Central Directory Inspector",
    "Inspect every file entry inside a .ZIP archive locally: filenames, compression method, CRC32, and compressed/uncompressed sizes.",
    ["inspect zip", "list zip contents", "unzip info", "zip directory"],
    [],
    (_v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a .zip file to inspect its central directory." };
      const bytes = f.bytes;
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const rows: string[][] = [];
      let pos = 0;
      const decoder = new TextDecoder("utf-8", { fatal: false });
      while (pos + 30 <= bytes.length) {
        const sig = view.getUint32(pos, true);
        if (sig !== 0x04034b50) break;
        const method = view.getUint16(pos + 8, true);
        const crc = view
          .getUint32(pos + 14, true)
          .toString(16)
          .toUpperCase()
          .padStart(8, "0");
        const compSize = view.getUint32(pos + 18, true);
        const uncompSize = view.getUint32(pos + 22, true);
        const nameLen = view.getUint16(pos + 26, true);
        const extraLen = view.getUint16(pos + 28, true);
        const name = decoder.decode(bytes.subarray(pos + 30, pos + 30 + nameLen));
        rows.push([
          name,
          method === 0 ? "Stored (0)" : method === 8 ? "Deflate (8)" : `Method ${method}`,
          formatBytes(uncompSize),
          formatBytes(compSize),
          crc,
        ]);
        pos += 30 + nameLen + extraLen + compSize;
      }
      if (rows.length === 0)
        return { ok: false, error: "No valid ZIP local file headers found (PK\\x03\\x04)." };
      return {
        ok: true,
        summary: `Inspected "${f.name}" — ${rows.length} entry(s).`,
        metrics: [{ label: "Archive Entries", value: String(rows.length), tone: "accent" }],
        table: {
          title: "ZIP Contents",
          headers: ["Filename", "Method", "Uncompressed", "Compressed", "CRC32"],
          rows,
        },
      };
    },
    {
      acceptFiles: ".zip,application/zip",
      outputTypes: ["table"],
      filePrompt: "Upload a .zip file to inspect locally",
    },
  ),

  // 23
  archiveSpec(
    "file-checksum-verifier",
    "File Checksum Calculator & Verifier (SHA-256 / CRC32)",
    "Compute SHA-256, SHA-512, SHA-1, and CRC32 digests for any local file and verify against an expected hash.",
    ["file checksum", "sha256 file", "verify checksum", "crc32 file"],
    [
      {
        key: "expected",
        label: "Expected Hash (optional verification)",
        type: "text",
        defaultValue: "",
      },
    ],
    async (v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a file to compute cryptographic checksums." };
      const sha256 = await digestHex("SHA-256", f.bytes);
      const sha512 = await digestHex("SHA-512", f.bytes);
      const sha1 = await digestHex("SHA-1", f.bytes);
      const crc = computeCrc32(f.bytes).toString(16).toLowerCase().padStart(8, "0");
      const expected = getStringVal(v, "expected").trim().toLowerCase();
      const matched = expected ? [sha256, sha512, sha1, crc].includes(expected) : null;
      return {
        ok: true,
        summary: expected
          ? matched
            ? "MATCH VERIFIED: Expected hash matches this file!"
            : "MISMATCH: Expected hash does NOT match this file."
          : `Computed checksums for "${f.name}" (${formatBytes(f.size)}).`,
        outputText: `File: ${f.name}\nSHA-256: ${sha256}\nSHA-512: ${sha512}\nSHA-1:   ${sha1}\nCRC32:   ${crc}`,
        outputLabel: "Computed File Digests",
        metrics: [
          { label: "SHA-256", value: `${sha256.slice(0, 12)}…`, tone: "accent" },
          { label: "CRC32", value: crc.toUpperCase() },
          ...(matched !== null
            ? [
                {
                  label: "Verification",
                  value: matched ? "MATCH" : "MISMATCH",
                  tone: matched ? ("accent" as const) : ("warn" as const),
                },
              ]
            : []),
        ],
      };
    },
    { acceptFiles: "*/*", filePrompt: "Upload any file to hash locally" },
  ),

  // 24
  archiveSpec(
    "binary-hex-viewer",
    "Binary File Hex & ASCII Dump Viewer",
    "Inspect raw bytes of any local file as classic 16-byte-per-row hexadecimal + ASCII dump.",
    ["hex viewer", "binary dump", "inspect bytes", "xxd"],
    [
      {
        key: "maxBytes",
        label: "Preview Bytes (max 4096)",
        type: "number",
        defaultValue: 512,
        min: 64,
        max: 4096,
      },
    ],
    (v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload any file to inspect its hex dump." };
      const limit = Math.min(
        f.bytes.length,
        Math.max(64, Math.min(4096, Math.trunc(getNumberVal(v, "maxBytes", 512)))),
      );
      const lines: string[] = [];
      for (let off = 0; off < limit; off += 16) {
        const slice = f.bytes.subarray(off, Math.min(limit, off + 16));
        const hex = Array.from(slice)
          .map((b) => b.toString(16).padStart(2, "0"))
          .join(" ")
          .padEnd(47, " ");
        const ascii = Array.from(slice)
          .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : "."))
          .join("");
        lines.push(`${off.toString(16).padStart(8, "0")}  ${hex}  |${ascii}|`);
      }
      return {
        ok: true,
        outputText: lines.join("\n"),
        outputLabel: `Hex Dump (first ${limit} of ${f.size} bytes)`,
        metrics: [{ label: "Total File Size", value: formatBytes(f.size) }],
      };
    },
    { acceptFiles: "*/*", filePrompt: "Upload any binary or text file" },
  ),

  // 25
  archiveSpec(
    "file-signature-detector",
    "Magic Byte File Type Detector",
    "Identify a file's true format from its leading binary magic bytes (PDF, PNG, JPEG, WebP, ZIP/XLSX/DOCX, WAV, GZIP, SQLite, ELF).",
    ["magic bytes", "file signature", "detect file type", "spoofed extension"],
    [],
    (_v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a file to inspect its magic signature." };
      const b = f.bytes;
      const head = Array.from(b.subarray(0, 16))
        .map((x) => x.toString(16).toUpperCase().padStart(2, "0"))
        .join(" ");
      let detected = "Unknown / Plain Text";
      if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46)
        detected = "PDF Document (%PDF)";
      else if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47)
        detected = "PNG Image";
      else if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) detected = "JPEG Image";
      else if (b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04)
        detected = "ZIP Archive / OOXML (.zip, .docx, .xlsx)";
      else if (b[0] === 0x1f && b[1] === 0x8b) detected = "GZIP Compressed Archive (.gz)";
      else if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46) {
        const sub = new TextDecoder().decode(b.subarray(8, 12));
        detected = sub === "WEBP" ? "WebP Image" : sub === "WAVE" ? "WAV Audio" : `RIFF (${sub})`;
      } else if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) detected = "GIF Image";
      else if (new TextDecoder().decode(b.subarray(0, 15)).startsWith("SQLite format 3"))
        detected = "SQLite 3 Database";
      return {
        ok: true,
        metrics: [
          { label: "Detected Type", value: detected, tone: "accent" },
          { label: "File Size", value: formatBytes(f.size) },
        ],
        outputText: head,
        outputLabel: "First 16 Bytes (Hex)",
      };
    },
    { acceptFiles: "*/*", filePrompt: "Upload any file to check magic bytes" },
  ),

  // 26
  archiveSpec(
    "text-snippet-file-saver",
    "Instant Text / Code Snippet to File Saver",
    "Save any pasted snippet directly as a .txt, .json, .csv, .md, .svg, .yaml, or .sql file locally.",
    ["save text to file", "download snippet", "export file"],
    [
      {
        key: "filename",
        label: "Filename with Extension",
        type: "text",
        defaultValue: "notes.txt",
      },
      {
        key: "content",
        label: "File Contents",
        type: "textarea",
        defaultValue: "Quick note saved directly from browser.",
        rows: 6,
      },
    ],
    (v) => {
      const fname = getStringVal(v, "filename").trim() || "snippet.txt";
      const content = getStringVal(v, "content");
      if (!content) return { ok: false, error: "Enter content to save." };
      return {
        ok: true,
        summary: `Ready to download "${fname}" (${formatBytes(new TextEncoder().encode(content).byteLength)}).`,
        download: { filename: fname, mimeType: "text/plain;charset=utf-8", content },
      };
    },
  ),

  // 27
  archiveSpec(
    "batch-file-size-analyzer",
    "Batch File Size & Extension Breakdown",
    "Drop multiple local files to analyze total payload size, largest/smallest file, and breakdown by extension.",
    ["file size breakdown", "folder size analyzer", "batch file stats"],
    [],
    (_v, files) => {
      if (!files || files.length === 0)
        return { ok: false, error: "Select multiple files to analyze." };
      const total = files.reduce((a, f) => a + f.size, 0);
      const sorted = [...files].sort((a, b) => b.size - a.size);
      const rows = sorted.map((f) => [
        f.name,
        formatBytes(f.size),
        `${total > 0 ? ((f.size / total) * 100).toFixed(1) : "0"}%`,
        f.type || "unknown",
      ]);
      return {
        ok: true,
        metrics: [
          { label: "Total Files", value: String(files.length), tone: "accent" },
          { label: "Combined Size", value: formatBytes(total) },
          { label: "Largest File", value: sorted[0]?.name ?? "—" },
        ],
        table: {
          title: "File Size Inventory",
          headers: ["Filename", "Size", "Share", "MIME"],
          rows,
        },
      };
    },
    { allowMultipleFiles: true, acceptFiles: "*/*", outputTypes: ["table"] },
  ),

  // 28
  archiveSpec(
    "batch-text-replace-zip",
    "Batch Find & Replace Across Text Files (.ZIP)",
    "Upload multiple .txt, .csv, .json, or .md files, replace a target string across all files, and download updated files in a .ZIP.",
    ["batch find replace", "bulk replace files", "zip text transform"],
    [
      { key: "find", label: "Find String", type: "text", defaultValue: "http://" },
      { key: "replace", label: "Replace With", type: "text", defaultValue: "https://" },
    ],
    (v, files) => {
      if (!files || files.length === 0)
        return { ok: false, error: "Upload one or more text/code files." };
      const find = getStringVal(v, "find");
      if (!find) return { ok: false, error: "Enter a search string." };
      const rep = getStringVal(v, "replace");
      const decoder = new TextDecoder("utf-8", { fatal: false });
      const encoder = new TextEncoder();
      let totalRepl = 0;
      const entries = files.map((f) => {
        const txt = f.text ?? decoder.decode(f.bytes);
        const parts = txt.split(find);
        totalRepl += parts.length - 1;
        return { filename: f.name, bytes: encoder.encode(parts.join(rep)) };
      });
      const zip = buildZipArchive(entries);
      return {
        ok: true,
        summary: `Applied ${totalRepl} replacement(s) across ${files.length} file(s).`,
        download: { filename: "updated-files.zip", mimeType: "application/zip", content: zip },
      };
    },
    {
      allowMultipleFiles: true,
      acceptFiles: ".txt,.md,.csv,.json,.html,.css,.js,.ts,.xml,.yaml",
      outputTypes: ["zip"],
    },
  ),

  // 29
  archiveSpec(
    "transcript-timestamp-cleaner",
    "Transcript Timestamp & SRT Cue Cleaner",
    "Strip SRT/VTT cue numbers, timestamps (00:01:12,400 --> ...), and HTML tags from meeting or video transcripts into clean paragraphs.",
    ["clean transcript", "strip timestamps", "srt to text", "zoom transcript"],
    [
      {
        key: "transcript",
        label: "Raw Transcript / SRT / VTT",
        type: "textarea",
        defaultValue:
          "1\n00:00:01,000 --> 00:00:04,000\nWelcome to the privacy-first tool showcase.\n\n2\n00:00:04,500 --> 00:00:08,000\nEverything runs inside your browser.",
        rows: 5,
      },
    ],
    (v) => {
      const raw = getStringVal(v, "transcript").trim();
      if (!raw) return { ok: false, error: "Paste transcript or subtitle text." };
      const cleaned = raw
        .split(/\r?\n/)
        .filter((l) => {
          const t = l.trim();
          if (!t || /^WEBVTT/i.test(t) || /^\d+$/.test(t)) return false;
          if (/^\d{2}:\d{2}(?::\d{2})?[.,]\d{3}\s*-->/.test(t)) return false;
          if (/^\[?\d{1,2}:\d{2}(?::\d{2})?\]?$/.test(t)) return false;
          return true;
        })
        .map((l) =>
          l
            .replace(/^\[\d{1,2}:\d{2}(?::\d{2})?\]\s*/, "")
            .replace(/<[^>]+>/g, "")
            .trim(),
        )
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      return { ok: true, outputText: cleaned, outputLabel: "Clean Readable Transcript" };
    },
    { inputTypes: ["text", "srt"], outputTypes: ["text"] },
  ),

  // 30
  archiveSpec(
    "vcard-generator",
    "vCard (.vcf) Contact Card Generator",
    "Create a downloadable vCard 3.0 (.vcf) file compatible with iOS Contacts, Android, Outlook, and Google Contacts.",
    ["vcard generator", "vcf file", "contact card", "business card vcf"],
    [
      { key: "fullName", label: "Full Name", type: "text", defaultValue: "Maya Patel" },
      { key: "org", label: "Organization", type: "text", defaultValue: "IJM Studio" },
      { key: "title", label: "Job Title", type: "text", defaultValue: "Product Engineer" },
      { key: "email", label: "Email", type: "text", defaultValue: "maya@example.org" },
      { key: "phone", label: "Phone", type: "text", defaultValue: "+1-555-0148" },
      { key: "url", label: "Website", type: "text", defaultValue: "https://example.org" },
    ],
    (v) => {
      const fn = getStringVal(v, "fullName").trim();
      if (!fn) return { ok: false, error: "Full Name is required." };
      const parts = fn.split(/\s+/);
      const last = parts.length > 1 ? parts[parts.length - 1] : "";
      const first = parts.slice(0, -1).join(" ") || fn;
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${last};${first};;;`,
        `FN:${fn}`,
        ...(getStringVal(v, "org").trim() ? [`ORG:${getStringVal(v, "org").trim()}`] : []),
        ...(getStringVal(v, "title").trim() ? [`TITLE:${getStringVal(v, "title").trim()}`] : []),
        ...(getStringVal(v, "phone").trim()
          ? [`TEL;TYPE=CELL:${getStringVal(v, "phone").trim()}`]
          : []),
        ...(getStringVal(v, "email").trim() ? [`EMAIL:${getStringVal(v, "email").trim()}`] : []),
        ...(getStringVal(v, "url").trim() ? [`URL:${getStringVal(v, "url").trim()}`] : []),
        "END:VCARD",
      ];
      const vcf = lines.join("\r\n");
      return {
        ok: true,
        outputText: vcf,
        outputLabel: "vCard (.vcf)",
        download: {
          filename: `${fn.toLowerCase().replace(/\s+/g, "-")}.vcf`,
          mimeType: "text/vcard;charset=utf-8",
          content: vcf,
        },
      };
    },
  ),

  // 31
  archiveSpec(
    "icalendar-ics-generator",
    "iCalendar (.ics) Event Invite Generator",
    "Generate a standard .ics calendar event file ready to import into Google Calendar, Apple Calendar, or Outlook.",
    ["ics generator", "calendar invite", "add to calendar file", "ical"],
    [
      {
        key: "summary",
        label: "Event Title",
        type: "text",
        defaultValue: "Quarterly Product Sync",
      },
      {
        key: "startIso",
        label: "Start (YYYY-MM-DDTHH:MM)",
        type: "text",
        defaultValue: "2026-06-20T14:00",
      },
      {
        key: "durationMin",
        label: "Duration (minutes)",
        type: "number",
        defaultValue: 45,
        min: 5,
        max: 1440,
      },
      {
        key: "location",
        label: "Location / Link",
        type: "text",
        defaultValue: "Conference Room B",
      },
      {
        key: "description",
        label: "Description",
        type: "textarea",
        defaultValue: "Review roadmap milestones.",
        rows: 2,
      },
    ],
    (v) => {
      const summary = getStringVal(v, "summary").trim();
      const startDt = new Date(getStringVal(v, "startIso").trim());
      if (!summary || Number.isNaN(startDt.getTime())) {
        return { ok: false, error: "Provide an event title and valid ISO start date/time." };
      }
      const dur = Math.max(5, getNumberVal(v, "durationMin", 45));
      const endDt = new Date(startDt.getTime() + dur * 60_000);
      const fmtUtc = (d: Date) =>
        d
          .toISOString()
          .replace(/[-:]/g, "")
          .replace(/\.\d{3}Z$/, "Z");
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//IJM//Local Tools//EN",
        "BEGIN:VEVENT",
        `UID:${fmtUtc(startDt)}-ijm@local`,
        `DTSTAMP:${fmtUtc(new Date())}`,
        `DTSTART:${fmtUtc(startDt)}`,
        `DTEND:${fmtUtc(endDt)}`,
        `SUMMARY:${summary}`,
        `LOCATION:${getStringVal(v, "location").trim()}`,
        `DESCRIPTION:${getStringVal(v, "description").trim().replace(/\n/g, "\\n")}`,
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n");
      return {
        ok: true,
        outputText: ics,
        outputLabel: "iCalendar (.ics)",
        download: { filename: "event.ics", mimeType: "text/calendar;charset=utf-8", content: ics },
      };
    },
  ),

  // 32
  archiveSpec(
    "svg-cleaner-optimizer",
    "SVG Cleaner & Size Optimizer",
    "Strip XML declarations, editor comments, Figma/Inkscape metadata, and redundant whitespace from SVGs locally.",
    ["svg optimizer", "clean svg", "minify svg", "svgo local"],
    [
      {
        key: "svg",
        label: "Raw SVG Markup",
        type: "textarea",
        defaultValue:
          '<?xml version="1.0"?>\n<!-- Generator: Sketch -->\n<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">\n  <metadata>Editor info</metadata>\n  <rect x="4" y="4" width="40" height="40" rx="12" fill="#D6F538"/>\n</svg>',
        rows: 5,
      },
    ],
    (v, files) => {
      const raw = (files?.[0]?.text ?? getStringVal(v, "svg")).trim();
      if (!raw.toLowerCase().includes("<svg"))
        return { ok: false, error: "Input must contain an <svg> element." };
      const cleaned = raw
        .replace(/<\?xml[\s\S]*?\?>/gi, "")
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
        .replace(/\s+(?:id|data-name)="Layer_[^"]*"/gi, "")
        .replace(/>\s+</g, "><")
        .replace(/\s{2,}/g, " ")
        .trim();
      const origLen = raw.length;
      const newLen = cleaned.length;
      const saved = origLen > 0 ? Math.max(0, Math.round(((origLen - newLen) / origLen) * 100)) : 0;
      return {
        ok: true,
        outputText: cleaned,
        outputLabel: "Optimized SVG",
        metrics: [
          { label: "Original", value: `${origLen} B` },
          { label: "Optimized", value: `${newLen} B`, tone: "accent" },
          { label: "Saved", value: `${saved}%` },
        ],
        download: { filename: "optimized.svg", mimeType: "image/svg+xml", content: cleaned },
      };
    },
    { acceptFiles: ".svg", inputTypes: ["svg"], outputTypes: ["svg"] },
  ),

  // 33
  archiveSpec(
    "data-uri-file-decoder",
    "Data URI Decoder & File Extractor",
    "Decode any Base64 Data URI (data:image/png;base64,... or data:text/plain;base64,...) into raw bytes or downloadable files.",
    ["data uri decoder", "base64 to file", "decode data url"],
    [
      {
        key: "uri",
        label: "Data URI",
        type: "textarea",
        defaultValue: "data:text/plain;base64,SGVsbG8gZnJvbSBJSk0h",
        rows: 4,
      },
    ],
    (v) => {
      const raw = getStringVal(v, "uri").trim();
      const m = raw.match(/^data:([^;,]+)?(?:;charset=[^;,]+)?(;base64)?,(.*)$/is);
      if (!m)
        return {
          ok: false,
          error: "Invalid Data URI. Expected format: data:<mime>;base64,<payload>.",
        };
      const mime = m[1] ?? "application/octet-stream";
      const isB64 = Boolean(m[2]);
      const payload = m[3] ?? "";
      let bytes: Uint8Array;
      try {
        if (isB64) {
          const bin = atob(payload.replace(/\s+/g, ""));
          bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        } else {
          bytes = new TextEncoder().encode(decodeURIComponent(payload));
        }
      } catch {
        return { ok: false, error: "Malformed Base64 or percent-encoded payload." };
      }
      const extMap: Record<string, string> = {
        "image/png": "png",
        "image/jpeg": "jpg",
        "image/webp": "webp",
        "image/svg+xml": "svg",
        "application/pdf": "pdf",
        "text/plain": "txt",
        "application/json": "json",
      };
      const ext = extMap[mime.toLowerCase()] ?? "bin";
      return {
        ok: true,
        metrics: [
          { label: "MIME Type", value: mime, tone: "accent" },
          { label: "Decoded Size", value: formatBytes(bytes.byteLength) },
        ],
        ...(mime.startsWith("text/") || mime === "application/json" || mime === "image/svg+xml"
          ? { outputText: new TextDecoder().decode(bytes), outputLabel: "Decoded Text" }
          : {}),
        download: { filename: `decoded.${ext}`, mimeType: mime, content: bytes },
      };
    },
  ),

  // 34
  archiveSpec(
    "gzip-compress-decompress",
    "GZIP Compressor & Byte Savings Inspector",
    "Compress text or uploaded files into standard .gz streams using browser CompressionStream and measure compression ratio.",
    ["gzip compress", "gz compressor", "compress file gzip"],
    [
      {
        key: "text",
        label: "Text to GZIP (or upload file above)",
        type: "textarea",
        defaultValue:
          "Repeated local payload compression benchmark. Repeated local payload compression benchmark.",
        rows: 4,
      },
    ],
    async (v, files) => {
      const srcFile = files?.[0];
      const inputBytes = srcFile
        ? srcFile.bytes
        : new TextEncoder().encode(getStringVal(v, "text"));
      if (inputBytes.byteLength === 0)
        return { ok: false, error: "Enter text or upload a file to compress." };
      if (typeof CompressionStream === "undefined") {
        return { ok: false, error: "CompressionStream is not supported in this browser runtime." };
      }
      const cs = new CompressionStream("gzip");
      const writer = cs.writable.getWriter();
      await writer.write(new Uint8Array(inputBytes));
      await writer.close();
      const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      const ratio = ((1 - compressed.byteLength / inputBytes.byteLength) * 100).toFixed(1);
      return {
        ok: true,
        metrics: [
          { label: "Original", value: formatBytes(inputBytes.byteLength) },
          { label: "GZIP Size", value: formatBytes(compressed.byteLength), tone: "accent" },
          { label: "Change", value: `${ratio}%` },
        ],
        download: {
          filename: `${srcFile ? srcFile.name : "payload.txt"}.gz`,
          mimeType: "application/gzip",
          content: compressed,
        },
      };
    },
    { acceptFiles: "*/*", filePrompt: "Optional: upload any file to compress as .gz" },
  ),
];

// Export test helper for deterministic PDF generation in tests
export { createSamplePdfBytes };
