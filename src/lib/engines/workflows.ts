import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import {
  parseCsv,
  removeDuplicateRows,
  serializeCsv,
  standardizeDateColumn,
  trimAndNormalizeColumns,
} from "../data-tools";
import { formatBytes } from "../file-utils";
import { generateBoldText, type BoldOutputMode } from "./bold-text";
import { detectImageSignature } from "./image-inspector";

export type WorkflowId =
  "image-optimization" | "csv-hygiene" | "pdf-document-prep" | "text-publishing";

export interface WorkflowMeta {
  id: WorkflowId;
  title: string;
  tagline: string;
  stepsSummary: string[];
  relatedToolSlugs: string[];
}

export interface WorkflowStepOutput {
  stepNumber: number;
  title: string;
  detail: string;
  previewText?: string;
}

export interface WorkflowRunOutput {
  ok: boolean;
  error?: string;
  summary?: string;
  steps: WorkflowStepOutput[];
  metrics: { label: string; value: string }[];
  outputText?: string;
  download?: {
    filename: string;
    mimeType: string;
    content: string | Uint8Array;
  };
  secondaryOutput?: string;
}

export const WORKFLOWS: WorkflowMeta[] = [
  {
    id: "image-optimization",
    title: "Image Optimization Pipeline",
    tagline: "Inspect magic bytes → Resize dimensions → Compress quality → Export WebP / JPG / PNG",
    stepsSummary: [
      "Inspect Signature & Dimensions",
      "Resize Within Max Bounds",
      "Compress Quality",
      "Convert Format",
    ],
    relatedToolSlugs: ["resize-images", "compress-images", "convert-images"],
  },
  {
    id: "csv-hygiene",
    title: "CSV Data Hygiene Pipeline",
    tagline:
      "Trim & normalize cells → Deduplicate rows → Standardize ISO dates → Download clean CSV",
    stepsSummary: [
      "Parse & Trim Whitespace",
      "Deduplicate Rows",
      "Standardize ISO Dates",
      "Export Clean CSV",
    ],
    relatedToolSlugs: ["trim-normalize", "remove-duplicates", "date-standardizer", "csv-cleaner"],
  },
  {
    id: "pdf-document-prep",
    title: "PDF Document Prep Pipeline",
    tagline: "Merge PDFs → Add page numbers → Stamp watermark → Optimize & export final PDF",
    stepsSummary: [
      "Merge Source PDFs",
      "Stamp Page Numbers",
      "Apply Diagonal Watermark",
      "Export Final PDF",
    ],
    relatedToolSlugs: [
      "merge-pdfs",
      "add-page-numbers-to-pdf",
      "add-watermark-to-pdf",
      "compress-pdf",
    ],
  },
  {
    id: "text-publishing",
    title: "Text Publishing Pipeline",
    tagline: "Strip hidden characters → Normalize case → Generate bold styles → Build SEO slug",
    stepsSummary: [
      "Clean Invisible & Smart Chars",
      "Apply Heading Case",
      "Generate Bold Variant",
      "Create URL Slug",
    ],
    relatedToolSlugs: [
      "remove-line-breaks",
      "case-converter",
      "bold-text-generator",
      "slug-generator",
    ],
  },
];

export function getWorkflowsForToolSlug(slug: string): WorkflowMeta[] {
  return WORKFLOWS.filter((w) => w.relatedToolSlugs.includes(slug));
}

export function runCsvHygieneWorkflow(params: {
  csvText: string;
  dedupeColumn?: string;
  dateColumnIndex?: number;
  titleCaseText?: boolean;
}): WorkflowRunOutput {
  const raw = params.csvText.trim();
  if (!raw) {
    return {
      ok: false,
      error: "Provide CSV text or upload a CSV file first.",
      steps: [],
      metrics: [],
    };
  }
  const parsed = parseCsv(raw);
  const { headers, rows } = parsed.dataset;
  if (!parsed.ok || headers.length === 0 || rows.length === 0) {
    return {
      ok: false,
      error: parsed.error || "CSV must include a header row and at least one data row.",
      steps: [],
      metrics: [],
    };
  }
  const steps: WorkflowStepOutput[] = [];
  steps.push({
    stepNumber: 1,
    title: "Parsed Input CSV",
    detail: `Loaded ${rows.length} rows × ${headers.length} columns (${headers.join(", ")}).`,
  });

  // Step 2: Trim & normalize
  const trimmed = trimAndNormalizeColumns(parsed.dataset, {
    trimWhitespace: true,
    collapseInnerSpaces: true,
    caseMode: params.titleCaseText ? "title" : "none",
  });
  steps.push({
    stepNumber: 2,
    title: "Trimmed & Normalized Cells",
    detail: trimmed.summary,
  });

  // Step 3: Deduplicate
  const dedupeIdx = params.dedupeColumn
    ? headers.findIndex((h) => h.toLowerCase() === params.dedupeColumn!.trim().toLowerCase())
    : -1;
  const deduped = removeDuplicateRows(trimmed.dataset, {
    keyColumns: dedupeIdx >= 0 ? [dedupeIdx] : undefined,
    caseInsensitive: true,
    ignoreSurroundingWhitespace: true,
  });
  steps.push({
    stepNumber: 3,
    title: "Removed Duplicate Rows",
    detail: deduped.summary,
  });

  // Step 4: Standardize Dates (auto-detect 'date' column if index omitted)
  const autoDateCol =
    params.dateColumnIndex !== undefined && params.dateColumnIndex >= 0
      ? params.dateColumnIndex
      : headers.findIndex((h) => /date|created|updated|joined/i.test(h));

  let finalDataset = deduped.dataset;
  let datesUpdated = 0;
  if (autoDateCol >= 0 && autoDateCol < headers.length) {
    const std = standardizeDateColumn(deduped.dataset, {
      columnIndex: autoDateCol,
      targetFormat: "YYYY-MM-DD",
      sourceOrder: "auto",
    });
    finalDataset = std.dataset;
    datesUpdated = std.convertedCount;
    steps.push({
      stepNumber: 4,
      title: `Standardized Dates ("${headers[autoDateCol]}")`,
      detail: std.summary,
    });
  } else {
    steps.push({
      stepNumber: 4,
      title: "Date Column Check",
      detail: "No date column selected or detected; preserved existing column formatting.",
    });
  }

  const outCsv = serializeCsv(finalDataset);
  return {
    ok: true,
    summary: `Cleaned CSV ready: ${finalDataset.rows.length} rows exported (${deduped.removedCount} duplicates removed).`,
    steps,
    metrics: [
      { label: "Rows Before → After", value: `${rows.length} → ${finalDataset.rows.length}` },
      { label: "Duplicates Removed", value: String(deduped.removedCount) },
      { label: "Cells Trimmed", value: String(trimmed.modifiedCells) },
      { label: "Dates Standardized", value: String(datesUpdated) },
    ],
    outputText: outCsv,
    download: { filename: "cleaned-dataset.csv", mimeType: "text/csv", content: outCsv },
  };
}

export function runTextPublishingWorkflow(params: {
  text: string;
  caseMode: "title" | "sentence" | "upper" | "lower" | "keep";
  boldMode: BoldOutputMode;
}): WorkflowRunOutput {
  const raw = params.text;
  if (!raw.trim()) {
    return {
      ok: false,
      error: "Enter headline or copy text to run the publishing pipeline.",
      steps: [],
      metrics: [],
    };
  }
  const steps: WorkflowStepOutput[] = [];

  // Step 1: Strip zero-width & normalize smart punctuation
  const stripped = raw
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, "--")
    .replace(/\u2013/g, "-")
    .replace(/[ \t]+/g, " ")
    .trim();
  steps.push({
    stepNumber: 1,
    title: "Cleaned Invisible Characters & Quotes",
    detail: `Normalized ${raw.length - stripped.length} hidden/spacing characters.`,
    previewText: stripped,
  });

  // Step 2: Case conversion
  let cased = stripped;
  if (params.caseMode === "upper") cased = stripped.toUpperCase();
  else if (params.caseMode === "lower") cased = stripped.toLowerCase();
  else if (params.caseMode === "title") {
    cased = stripped.replace(
      /\b([a-zA-Z])([a-zA-Z']*)/g,
      (_, f: string, r: string) => f.toUpperCase() + r.toLowerCase(),
    );
  } else if (params.caseMode === "sentence") {
    cased = stripped.toLowerCase().replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase());
  }
  steps.push({
    stepNumber: 2,
    title: "Applied Case Formatting",
    detail: `Formatted copy using "${params.caseMode}" mode.`,
    previewText: cased,
  });

  // Step 3: Generate bold output
  const bold = generateBoldText(cased, params.boldMode);
  steps.push({
    stepNumber: 3,
    title: `Generated Bold Variant (${params.boldMode})`,
    detail: bold.accessibilityNote,
    previewText: bold.output,
  });

  // Step 4: Slugify
  const slug = stripped
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  steps.push({
    stepNumber: 4,
    title: "Built SEO URL Slug",
    detail: `Slug: /${slug}`,
    previewText: slug,
  });

  return {
    ok: true,
    summary:
      "Text cleaned, formatted, styled for bold publishing, and turned into an SEO URL slug.",
    steps,
    metrics: [
      { label: "Final Characters", value: String(cased.length) },
      { label: "Bold Style Mode", value: params.boldMode },
      { label: "SEO Slug", value: `/${slug}` },
    ],
    outputText: bold.output,
    secondaryOutput: slug,
    download: {
      filename: "published-copy.txt",
      mimeType: "text/plain",
      content: `${bold.output}\n\nSlug: ${slug}`,
    },
  };
}

export async function runPdfDocumentPrepWorkflow(params: {
  files: { name: string; bytes: Uint8Array }[];
  addPageNumbers: boolean;
  watermarkText: string;
  watermarkOpacity: number;
}): Promise<WorkflowRunOutput> {
  if (!params.files || params.files.length === 0) {
    return {
      ok: false,
      error: "Upload at least one local PDF file to run this pipeline.",
      steps: [],
      metrics: [],
    };
  }
  const steps: WorkflowStepOutput[] = [];
  const merged = await PDFDocument.create();
  let sourceCount = 0;

  for (const file of params.files) {
    try {
      const doc = await PDFDocument.load(file.bytes, { ignoreEncryption: true });
      const copied = await merged.copyPages(doc, doc.getPageIndices());
      for (const p of copied) merged.addPage(p);
      sourceCount++;
    } catch {
      return {
        ok: false,
        error: `"${file.name}" could not be parsed as a valid PDF.`,
        steps: [],
        metrics: [],
      };
    }
  }
  const totalPages = merged.getPageCount();
  steps.push({
    stepNumber: 1,
    title: "Merged PDF Documents",
    detail: `Combined ${sourceCount} file(s) into ${totalPages} total page(s).`,
  });

  const font = await merged.embedFont(StandardFonts.Helvetica);
  const pages = merged.getPages();

  if (params.addPageNumbers) {
    pages.forEach((page, idx) => {
      const { width } = page.getSize();
      const label = `Page ${idx + 1} of ${totalPages}`;
      const tw = font.widthOfTextAtSize(label, 10);
      page.drawText(label, {
        x: Math.max(24, (width - tw) / 2),
        y: 22,
        size: 10,
        font,
        color: rgb(0.32, 0.32, 0.36),
      });
    });
    steps.push({
      stepNumber: 2,
      title: "Stamped Page Numbers",
      detail: `Added "Page X of ${totalPages}" footers across all ${totalPages} pages.`,
    });
  } else {
    steps.push({
      stepNumber: 2,
      title: "Page Numbering Skipped",
      detail: "Left original page footers untouched.",
    });
  }

  const wm = params.watermarkText.trim();
  if (wm) {
    const opacity = Math.max(0.05, Math.min(0.8, params.watermarkOpacity || 0.18));
    for (const page of pages) {
      const { width, height } = page.getSize();
      const fontSize = Math.max(
        24,
        Math.min(54, Math.round((width / Math.max(6, wm.length)) * 1.4)),
      );
      page.drawText(wm, {
        x: width * 0.2,
        y: height * 0.42,
        size: fontSize,
        font,
        color: rgb(0.55, 0.12, 0.12),
        opacity,
        rotate: degrees(35),
      });
    }
    steps.push({
      stepNumber: 3,
      title: "Applied Diagonal Watermark",
      detail: `Stamped "${wm}" at ${Math.round(opacity * 100)}% opacity.`,
    });
  } else {
    steps.push({
      stepNumber: 3,
      title: "Watermark Skipped",
      detail: "No watermark text entered.",
    });
  }

  // Step 4: Clean metadata & serialize
  merged.setProducer("IJM Local PDF Pipeline");
  merged.setCreator("IJM Browser Engine");
  const outBytes = await merged.save({ useObjectStreams: true });
  const inputBytes = params.files.reduce((a, b) => a + b.bytes.byteLength, 0);
  steps.push({
    stepNumber: 4,
    title: "Exported Prepared PDF",
    detail: `Serialized ${formatBytes(outBytes.byteLength)} locally with object-stream compression.`,
  });

  return {
    ok: true,
    summary: `Prepared ${totalPages}-page PDF (${formatBytes(outBytes.byteLength)}) locally.`,
    steps,
    metrics: [
      { label: "Total Pages", value: String(totalPages) },
      { label: "Source Size", value: formatBytes(inputBytes) },
      { label: "Output Size", value: formatBytes(outBytes.byteLength) },
    ],
    download: {
      filename: "prepared-document.pdf",
      mimeType: "application/pdf",
      content: outBytes,
    },
  };
}

export async function runImageOptimizationWorkflow(params: {
  file: { name: string; type: string; bytes: Uint8Array };
  maxWidth: number;
  quality: number;
  outputFormat: "image/webp" | "image/jpeg" | "image/png";
}): Promise<WorkflowRunOutput> {
  const sig = detectImageSignature(params.file.bytes);
  if (sig === "unknown") {
    return {
      ok: false,
      error: `"${params.file.name}" does not appear to be a valid PNG, JPEG, WebP, GIF, BMP, or SVG image.`,
      steps: [],
      metrics: [],
    };
  }
  const steps: WorkflowStepOutput[] = [
    {
      stepNumber: 1,
      title: "Verified Local Image Signature",
      detail: `Detected ${sig.toUpperCase()} header (${formatBytes(params.file.bytes.byteLength)}).`,
    },
  ];

  if (typeof document === "undefined") {
    return {
      ok: false,
      error: "Image Canvas re-encoding requires a browser environment.",
      steps,
      metrics: [],
    };
  }

  const blob = new Blob([new Uint8Array(params.file.bytes)], {
    type: params.file.type || `image/${sig}`,
  });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const el = new Image();
      el.onload = () => res(el);
      el.onerror = () => rej(new Error("Could not decode image in browser."));
      el.src = url;
    });
    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;
    const maxW = Math.max(32, Math.round(params.maxWidth || origW));
    const scale = origW > maxW ? maxW / origW : 1;
    const targetW = Math.max(1, Math.round(origW * scale));
    const targetH = Math.max(1, Math.round(origH * scale));
    steps.push({
      stepNumber: 2,
      title: "Computed Target Dimensions",
      detail: `${origW}×${origH} px → ${targetW}×${targetH} px (${Math.round(scale * 100)}% scale).`,
    });

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable.");
    if (params.outputFormat === "image/jpeg") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const q = Math.max(0.1, Math.min(1, params.quality));
    const outBlob = await new Promise<Blob>((res, rej) => {
      canvas.toBlob(
        (b) => (b ? res(b) : rej(new Error("Failed to encode target image."))),
        params.outputFormat,
        q,
      );
    });
    const outBytes = new Uint8Array(await outBlob.arrayBuffer());
    canvas.width = 0;
    canvas.height = 0;

    const ext =
      params.outputFormat === "image/webp"
        ? "webp"
        : params.outputFormat === "image/jpeg"
          ? "jpg"
          : "png";
    const pctSaved =
      ((params.file.bytes.byteLength - outBytes.byteLength) / params.file.bytes.byteLength) * 100;
    steps.push({
      stepNumber: 3,
      title: "Compressed & Encoded Locally",
      detail: `Re-encoded to ${ext.toUpperCase()} at quality ${Math.round(q * 100)}%.`,
    });
    steps.push({
      stepNumber: 4,
      title: "Ready for Download",
      detail: `${formatBytes(params.file.bytes.byteLength)} → ${formatBytes(outBytes.byteLength)} (${pctSaved >= 0 ? `${pctSaved.toFixed(1)}% smaller` : `${Math.abs(pctSaved).toFixed(1)}% larger`}).`,
    });

    return {
      ok: true,
      summary: `Optimized image ready: ${targetW}×${targetH} ${ext.toUpperCase()} (${formatBytes(outBytes.byteLength)}).`,
      steps,
      metrics: [
        { label: "Dimensions", value: `${origW}×${origH} → ${targetW}×${targetH}` },
        { label: "Original Size", value: formatBytes(params.file.bytes.byteLength) },
        { label: "Output Size", value: formatBytes(outBytes.byteLength) },
        { label: "Delta", value: `${pctSaved >= 0 ? "-" : "+"}${Math.abs(pctSaved).toFixed(1)}%` },
      ],
      download: {
        filename: `${params.file.name.replace(/\.[^.]+$/, "")}-optimized.${ext}`,
        mimeType: params.outputFormat,
        content: outBytes,
      },
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
