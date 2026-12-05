import test from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { BUSINESS_SUITE_TOOLS } from "../src/lib/engines/business-suite";
import { createSamplePdfBytes, FILE_PDF_SUITE_TOOLS } from "../src/lib/engines/file-pdf-suite";
import {
  encodeWavPcm16,
  IMAGE_AUDIO_SUITE_TOOLS,
  packIcoFromPngBuffers,
  parseWavPcm16,
  shiftSrtVttSubtitles,
} from "../src/lib/engines/image-audio-suite";
import { defaultValuesForSpec } from "../src/lib/engines/types";

test("FILE_PDF_SUITE_TOOLS builds real PDFs, inspects metadata, and packs valid ZIP archives", async () => {
  const samplePdf = await createSamplePdfBytes(2);
  const parsed = await PDFDocument.load(samplePdf);
  assert.equal(parsed.getPageCount(), 2);

  const bySlug = new Map(FILE_PDF_SUITE_TOOLS.map((t) => [t.slug, t]));

  const text2pdf = await bySlug
    .get("text-to-pdf")!
    .run({ title: "Study Notes", text: "Line one\nLine two", fontSize: 11 }, []);
  assert.equal(text2pdf.ok, true);
  assert.ok(text2pdf.download?.content instanceof Uint8Array);
  const outDoc = await PDFDocument.load(text2pdf.download!.content as Uint8Array);
  assert.ok(outDoc.getPageCount() >= 1);

  const zipSpec = bySlug.get("zip-archive-creator")!;
  const zipRes = await zipSpec.run(defaultValuesForSpec(zipSpec), [
    {
      name: "notes.txt",
      size: 11,
      type: "text/plain",
      bytes: new TextEncoder().encode("hello world"),
    },
  ]);
  assert.equal(zipRes.ok, true);
  const zipBytes = zipRes.download!.content as Uint8Array;
  assert.equal(zipBytes[0], 0x50);
  assert.equal(zipBytes[1], 0x4b);
  assert.equal(zipBytes[2], 0x03);
  assert.equal(zipBytes[3], 0x04);
});

test("IMAGE_AUDIO_SUITE_TOOLS encodes/parses PCM16 WAV, packs ICO containers, and shifts SRT timestamps", () => {
  const wavBytes = encodeWavPcm16({
    sampleRate: 22050,
    channels: 1,
    samples: [new Float32Array([0, 0.5, -0.5, 0.25, -0.25, 0])],
  });
  const parsedWav = parseWavPcm16(wavBytes);
  assert.equal(parsedWav.sampleRate, 22050);
  assert.equal(parsedWav.channels, 1);
  assert.equal(parsedWav.samples[0]?.length, 6);

  const fakePng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
  const ico = packIcoFromPngBuffers([{ width: 32, height: 32, pngBytes: fakePng }]);
  assert.equal(ico[0], 0);
  assert.equal(ico[2], 1);
  assert.equal(ico[4], 1);

  const shifted = shiftSrtVttSubtitles("1\n00:00:01,000 --> 00:00:03,500\nHello", "srt", 1500);
  assert.ok(shifted.includes("00:00:02,500 --> 00:00:05,000"));
});

test("BUSINESS_SUITE_TOOLS computes NPV/IRR, validates Luhn cards, and exports real PDF receipts", async () => {
  const bySlug = new Map(BUSINESS_SUITE_TOOLS.map((t) => [t.slug, t]));

  const luhnRes = await bySlug
    .get("luhn-number-validator")!
    .run({ number: "4532 0151 1283 0366" }, []);
  assert.equal(luhnRes.ok, true);
  assert.ok(luhnRes.metrics?.some((m) => String(m.value).toLowerCase().includes("valid")));

  const npvRes = await bySlug
    .get("npv-irr-calculator")!
    .run({ discountRate: 10, cashFlows: "-1000, 400, 400, 400, 400" }, []);
  assert.equal(npvRes.ok, true);
  assert.ok(Number(npvRes.metrics?.[0]?.value?.replace(/[^0-9.-]/g, "")) > 250);

  const receiptRes = await bySlug
    .get("payment-receipt-pdf-generator")!
    .run(defaultValuesForSpec(bySlug.get("payment-receipt-pdf-generator")!), []);
  assert.equal(receiptRes.ok, true);
  assert.ok(receiptRes.download?.content instanceof Uint8Array);

  for (const spec of [
    ...FILE_PDF_SUITE_TOOLS,
    ...IMAGE_AUDIO_SUITE_TOOLS,
    ...BUSINESS_SUITE_TOOLS,
  ]) {
    const res = await spec.run(defaultValuesForSpec(spec), []);
    assert.equal(typeof res.ok, "boolean", `${spec.slug} threw or returned invalid result`);
  }
});
