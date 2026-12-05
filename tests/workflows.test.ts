import test from "node:test";
import assert from "node:assert/strict";
import { createSamplePdfBytes } from "../src/lib/engines/file-pdf-suite";
import {
  getWorkflowsForToolSlug,
  runCsvHygieneWorkflow,
  runPdfDocumentPrepWorkflow,
  runTextPublishingWorkflow,
  WORKFLOWS,
} from "../src/lib/engines/workflows";

test("WORKFLOWS metadata maps related tool slugs cleanly", () => {
  assert.equal(WORKFLOWS.length, 4);
  const forBold = getWorkflowsForToolSlug("bold-text-generator");
  assert.ok(forBold.some((w) => w.id === "text-publishing"));
  const forMerge = getWorkflowsForToolSlug("merge-pdfs");
  assert.ok(forMerge.some((w) => w.id === "pdf-document-prep"));
});

test("runCsvHygieneWorkflow trims whitespace, deduplicates rows, and standardizes ISO dates", () => {
  const csv = `Name,Email,Joined Date\n  alice smith , ALICE@EXAMPLE.COM , 03/15/2026 \nAlice Smith,alice@example.com,2026/03/15\nBob Lee,bob@example.com,2026-02-01`;
  const res = runCsvHygieneWorkflow({
    csvText: csv,
    dedupeColumn: "Email",
    titleCaseText: true,
  });

  assert.equal(res.ok, true);
  assert.equal(res.steps.length, 4);
  assert.ok(res.outputText?.includes("2026-03-15"));
  assert.ok(res.metrics.some((m) => m.label === "Duplicates Removed" && m.value === "1"));
  assert.equal(res.download?.filename, "cleaned-dataset.csv");
});

test("runTextPublishingWorkflow strips invisible characters, converts case, builds bold & slug", () => {
  const res = runTextPublishingWorkflow({
    text: "Hello\u200B World \u2014 Guide",
    caseMode: "title",
    boldMode: "unicode-bold-sans",
  });

  assert.equal(res.ok, true);
  assert.equal(res.steps.length, 4);
  assert.equal(res.secondaryOutput, "hello-world-guide");
  assert.ok(res.outputText && !res.outputText.includes("\u200B"));
});

test("runPdfDocumentPrepWorkflow merges PDFs, stamps numbers & watermark locally", async () => {
  const pdfA = await createSamplePdfBytes(1);
  const pdfB = await createSamplePdfBytes(2);

  const res = await runPdfDocumentPrepWorkflow({
    files: [
      { name: "a.pdf", bytes: pdfA },
      { name: "b.pdf", bytes: pdfB },
    ],
    addPageNumbers: true,
    watermarkText: "DRAFT",
    watermarkOpacity: 0.25,
  });

  assert.equal(res.ok, true);
  assert.equal(res.steps.length, 4);
  assert.ok(res.metrics.some((m) => m.label === "Total Pages" && m.value === "3"));
  assert.ok(res.download?.content instanceof Uint8Array);
  const magic = new TextDecoder().decode((res.download!.content as Uint8Array).slice(0, 5));
  assert.equal(magic, "%PDF-");
});
