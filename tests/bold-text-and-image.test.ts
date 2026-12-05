import test from "node:test";
import assert from "node:assert/strict";
import {
  escapeHtmlText,
  generateAllBoldVariants,
  generateBoldText,
} from "../src/lib/engines/bold-text";
import {
  computeAspectRatioLabel,
  detectImageSignature,
  recommendToolsForImage,
  type LocalImageInspection,
} from "../src/lib/engines/image-inspector";

test("Bold Text Generator handles all 5 modes, empty inputs, and escapes HTML XSS payloads", () => {
  const emptyRes = generateBoldText("   ", "unicode-bold-sans");
  assert.equal(emptyRes.ok, false);
  assert.ok(emptyRes.error?.toLowerCase().includes("enter text"));

  const sans = generateBoldText("Hello World 123", "unicode-bold-sans");
  assert.equal(sans.ok, true);
  assert.equal(sans.output, "𝗛𝗲𝗹𝗹𝗼 𝗪𝗼𝗿𝗹𝗱 𝟭𝟮𝟯");
  assert.ok(sans.accessibilityNote.length > 10);

  const serif = generateBoldText("Abc", "unicode-bold-serif");
  assert.equal(serif.output, "𝐀𝐛𝐜");

  const italic = generateBoldText("Hi", "unicode-bold-italic");
  assert.equal(italic.output, "𝙃𝙞");

  const md = generateBoldText("Title", "markdown");
  assert.equal(md.output, "**Title**");

  const html = generateBoldText('<script>alert("xss")</script>', "html-strong");
  assert.equal(html.ok, true);
  assert.equal(html.output, "<strong>&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;</strong>");
  assert.equal(html.output.includes("<script>"), false);

  assert.equal(escapeHtmlText(`a&b<c>'d"`), "a&amp;b&lt;c&gt;&#39;d&quot;");

  const allVariants = generateAllBoldVariants("Test");
  assert.equal(Object.keys(allVariants).length, 5);
});

test("Image inspector detects PNG, JPEG, WebP, GIF, BMP, SVG magic signatures accurately", () => {
  assert.equal(
    detectImageSignature(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    "png",
  );
  assert.equal(detectImageSignature(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10])), "jpeg");
  assert.equal(
    detectImageSignature(
      new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]),
    ),
    "webp",
  );
  assert.equal(detectImageSignature(new TextEncoder().encode("GIF89a...")), "gif");
  assert.equal(detectImageSignature(new Uint8Array([0x42, 0x4d, 0x00, 0x00])), "bmp");
  assert.equal(
    detectImageSignature(
      new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
    ),
    "svg",
  );
  assert.equal(detectImageSignature(new Uint8Array([1, 2, 3, 4])), "unknown");
});

test("Image recommender calculates aspect ratios and tailors tool suggestions to image traits", () => {
  assert.equal(computeAspectRatioLabel(1920, 1080), "16:9");
  assert.equal(computeAspectRatioLabel(512, 512), "1:1");

  const largePng: LocalImageInspection = {
    ok: true,
    fileName: "hero-banner.jpg",
    extension: "jpg",
    sizeBytes: 1_250_000,
    mimeType: "image/jpeg",
    detectedFormat: "jpeg",
    extensionMismatch: false,
    width: 2400,
    height: 1600,
    megapixels: (2400 * 1600) / 1_000_000,
    isSquare: false,
    aspectRatioLabel: "3:2",
    hasTransparency: false,
  };

  const recs = recommendToolsForImage(largePng);
  assert.ok(recs.length >= 4 && recs.length <= 6);
  assert.ok(recs.some((r) => r.slug === "resize-images"));
  assert.ok(recs.some((r) => r.slug === "compress-images"));
  assert.ok(recs.some((r) => r.slug === "image-strip-exif"));

  const iconPng: LocalImageInspection = {
    ok: true,
    fileName: "logo.png",
    extension: "png",
    sizeBytes: 12_000,
    mimeType: "image/png",
    detectedFormat: "png",
    extensionMismatch: false,
    width: 512,
    height: 512,
    megapixels: (512 * 512) / 1_000_000,
    isSquare: true,
    aspectRatioLabel: "1:1",
    hasTransparency: true,
  };
  const iconRecs = recommendToolsForImage(iconPng);
  assert.ok(iconRecs.some((r) => r.slug === "favicon-generator"));
});
