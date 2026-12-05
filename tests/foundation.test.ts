import test from "node:test";
import assert from "node:assert/strict";
import {
  categories,
  getAllTools,
  getCapabilityFilters,
  getCategory,
  getFeaturedTools,
  getImplementedTools,
  getRelatedTools,
  getSubcategoriesForCategory,
  getToolBySlug,
  searchTools,
} from "../src/lib/tools";
import { buildCanonicalUrl, getConfiguredSiteOrigin } from "../src/lib/site-url";
import {
  formatBytes,
  getFileExtension,
  sanitizeFilename,
  validateFile,
} from "../src/lib/file-utils";

test("tool registry contains 5 categories and >= 500 genuinely implemented unique tools", () => {
  assert.equal(categories.length, 5);
  const all = getAllTools();
  const active = getImplementedTools();
  assert.ok(all.length >= 500, `Expected >= 500 tools, found ${all.length}`);
  assert.equal(active.length, all.length);

  const slugs = new Set(all.map((t) => t.slug));
  assert.equal(slugs.size, all.length, "All tool slugs must be globally unique");

  for (const tool of all) {
    assert.ok(tool.slug.length > 0);
    assert.ok(tool.name.length > 0);
    assert.ok(tool.desc.length > 0);
    assert.ok(tool.keywords.length > 0);
    assert.ok(tool.subcategory.length > 0, `${tool.slug} missing subcategory`);
    assert.ok(tool.capabilities.length > 0, `${tool.slug} missing capabilities`);
    assert.ok(tool.status === "tested" || tool.status === "implemented");
    assert.equal(getToolBySlug(tool.slug)?.name, tool.name);
  }
});

test("searchTools ranks exact/primary matches cleanly and supports capability/category filtering", () => {
  const boldMatches = searchTools("bold");
  assert.ok(boldMatches.length >= 1);
  assert.equal(boldMatches[0]?.slug, "bold-text-generator");

  const pdfTools = searchTools("merge pdf");
  assert.ok(pdfTools.some((t) => t.slug === "merge-pdfs"));

  const examTools = searchTools("examsprint");
  assert.equal(examTools.length, 1);
  assert.equal(examTools[0]?.slug, "examsprint-planner");

  const devCategoryOnly = searchTools("", "developer-tools");
  assert.equal(devCategoryOnly.length, getCategory("developer-tools").tools.length);

  const pdfCapOnly = searchTools("", "all", "pdf");
  assert.ok(pdfCapOnly.length >= 15);
  assert.ok(pdfCapOnly.some((t) => t.slug === "merge-pdfs"));

  const noMatch = searchTools("nonexistent-quantum-blockchain-xyz");
  assert.equal(noMatch.length, 0);

  assert.ok(getFeaturedTools(8).length === 8);
  assert.ok(getCapabilityFilters().length >= 8);
  assert.ok(getSubcategoriesForCategory("developer-tools").length >= 3);

  const pngTool = getToolBySlug("image-dpi-checker")!;
  const related = getRelatedTools(pngTool, 6);
  assert.equal(related.length, 6);
  assert.ok(related.every((r) => r.slug !== pngTool.slug));
});

test("site-url builds canonical URLs cleanly with or without configured origin", () => {
  const configured = getConfiguredSiteOrigin();
  assert.equal(buildCanonicalUrl("tools"), configured ? `${configured}/tools` : "/tools");
  assert.equal(
    buildCanonicalUrl("/tools", "https://example.com"),
    configured ? `${configured}/tools` : "https://example.com/tools",
  );
});

test("file-utils formats bytes and sanitizes filenames accurately", () => {
  assert.equal(formatBytes(0), "0 B");
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(1024), "1.00 KB");
  assert.equal(formatBytes(1024 * 1024 * 2.5), "2.50 MB");

  assert.equal(getFileExtension("invoice.final.PDF"), "pdf");
  assert.equal(getFileExtension("README"), "");

  assert.equal(sanitizeFilename("My Invoice #01 (2026).pdf"), "My-Invoice-01-2026-.pdf");
  assert.equal(sanitizeFilename("   ", "fallback.txt"), "fallback.txt");
});

test("validateFile enforces non-empty, max size, and allowed extensions", () => {
  const emptyRes = validateFile({ name: "empty.pdf", size: 0, type: "application/pdf" });
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.error?.includes("empty"));

  const oversizedRes = validateFile(
    { name: "huge.pdf", size: 15 * 1024 * 1024, type: "application/pdf" },
    { maxSizeBytes: 10 * 1024 * 1024 },
  );
  assert.equal(oversizedRes.valid, false);
  assert.ok(oversizedRes.error?.includes("exceeds"));

  const badExtRes = validateFile(
    { name: "script.exe", size: 1024, type: "application/octet-stream" },
    { allowedExtensions: ["pdf", "png"] },
  );
  assert.equal(badExtRes.valid, false);
  assert.ok(badExtRes.error?.includes("unsupported file type"));

  const validRes = validateFile(
    { name: "document.pdf", size: 20480, type: "application/pdf" },
    { allowedExtensions: ["pdf"], maxSizeBytes: 10 * 1024 * 1024 },
  );
  assert.equal(validRes.valid, true);
});

test("favicon suite and webmanifest exist with valid binary headers and brand metadata", async () => {
  const fs = await import("node:fs");
  const svgContent = fs.readFileSync("public/favicon.svg", "utf8");
  assert.ok(svgContent.includes("<svg"));
  assert.ok(svgContent.includes("#D6F538"));

  const pngFiles = [
    "public/favicon-16x16.png",
    "public/favicon-32x32.png",
    "public/apple-touch-icon.png",
    "public/icon-192.png",
    "public/icon-512.png",
  ];
  for (const file of pngFiles) {
    const buf = fs.readFileSync(file);
    assert.ok(buf.byteLength > 200, `${file} should be non-empty`);
    assert.equal(buf[0], 0x89);
    assert.equal(buf[1], 0x50);
    assert.equal(buf[2], 0x4e);
    assert.equal(buf[3], 0x47);
  }

  const icoBuf = fs.readFileSync("public/favicon.ico");
  assert.ok(icoBuf.byteLength > 1000);
  assert.equal(icoBuf.readUInt16LE(0), 0);
  assert.equal(icoBuf.readUInt16LE(2), 1);
  assert.equal(icoBuf.readUInt16LE(4), 3);

  const manifest = JSON.parse(fs.readFileSync("public/site.webmanifest", "utf8")) as {
    short_name: string;
    icons: { src: string }[];
  };
  assert.equal(manifest.short_name, "IJM");
  assert.ok(manifest.icons.some((i) => i.src === "/favicon.svg"));
  assert.ok(manifest.icons.some((i) => i.src === "/icon-512.png"));
});
