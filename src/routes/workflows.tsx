import { createFileRoute, Link } from "@tanstack/react-router";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import {
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Play,
  Sparkles,
  Table2,
  Type,
  Workflow,
} from "lucide-react";
import { useEffect, useState } from "react";
import { FileDropzone } from "@/components/file-dropzone";
import type { BoldOutputMode } from "@/lib/engines/bold-text";
import {
  runCsvHygieneWorkflow,
  runImageOptimizationWorkflow,
  runPdfDocumentPrepWorkflow,
  runTextPublishingWorkflow,
  WORKFLOWS,
  type WorkflowId,
  type WorkflowRunOutput,
} from "@/lib/engines/workflows";
import { downloadBytes, downloadText } from "@/lib/file-utils";
import { buildCanonicalUrl } from "@/lib/site-url";

const TITLE = "Free Online Multi-Step Workflows — Chain Tools, No Uploads | IJM Tools";
const DESC =
  "Chain multiple browser-local IJM Tools into instant multi-step pipelines: Image Optimization, CSV Hygiene, PDF Document Prep, and Text Publishing.";

export const Route = createFileRoute("/workflows")({
  validateSearch: (search: Record<string, unknown>): { workflow?: WorkflowId } => {
    const w = typeof search["workflow"] === "string" ? search["workflow"] : undefined;
    if (
      w === "image-optimization" ||
      w === "csv-hygiene" ||
      w === "pdf-document-prep" ||
      w === "text-publishing"
    ) {
      return { workflow: w };
    }
    return {};
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: buildCanonicalUrl("/workflows") },
    ],
    links: [{ rel: "canonical", href: buildCanonicalUrl("/workflows") }],
  }),
  component: WorkflowsPage,
});

const SAMPLE_CSV = `Name,Email,Joined Date,Plan
  alice   smith , ALICE@EXAMPLE.COM , 03/15/2026 , Pro
Bob Jones,bob@example.com,2026-02-01,Starter
Alice Smith,ALICE@EXAMPLE.COM,2026/03/15,Pro
  cara lee , cara@example.com , March 9, 2026 , Enterprise`;

const SAMPLE_TEXT = `Launch Day\u200B —  \u201CPrivacy-First\u201D Browser Tools for Everyone`;

function WorkflowIcon({ id }: { id: WorkflowId }) {
  if (id === "image-optimization") return <ImageIcon className="h-5 w-5" aria-hidden />;
  if (id === "csv-hygiene") return <Table2 className="h-5 w-5" aria-hidden />;
  if (id === "pdf-document-prep") return <FileText className="h-5 w-5" aria-hidden />;
  return <Type className="h-5 w-5" aria-hidden />;
}

function WorkflowsPage() {
  const { workflow } = Route.useSearch();
  const [activeId, setActiveId] = useState<WorkflowId>(workflow ?? "image-optimization");
  const [result, setResult] = useState<WorkflowRunOutput | null>(null);
  const [running, setRunning] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Image workflow state
  const [imgFiles, setImgFiles] = useState<File[]>([]);
  const [imgMaxWidth, setImgMaxWidth] = useState(1280);
  const [imgQuality, setImgQuality] = useState(82);
  const [imgFormat, setImgFormat] = useState<"image/webp" | "image/jpeg" | "image/png">(
    "image/webp",
  );

  // CSV workflow state
  const [csvFiles, setCsvFiles] = useState<File[]>([]);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [dedupeColumn, setDedupeColumn] = useState("Email");
  const [titleCaseCsv, setTitleCaseCsv] = useState(false);

  // PDF workflow state
  const [pdfFiles, setPdfFiles] = useState<File[]>([]);
  const [addPageNumbers, setAddPageNumbers] = useState(true);
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [watermarkOpacity, setWatermarkOpacity] = useState(20);

  // Text workflow state
  const [pubText, setPubText] = useState(SAMPLE_TEXT);
  const [pubCase, setPubCase] = useState<"title" | "sentence" | "upper" | "lower" | "keep">(
    "title",
  );
  const [pubBoldMode, setPubBoldMode] = useState<BoldOutputMode>("unicode-bold-sans");

  useEffect(() => {
    if (workflow) {
      setActiveId(workflow);
      setResult(null);
    }
  }, [workflow]);

  const currentMeta = WORKFLOWS.find((w) => w.id === activeId) ?? WORKFLOWS[0]!;

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard may be unavailable in headless environments
    }
  };

  const handleDownloadResult = () => {
    if (!result?.download) return;
    if (typeof result.download.content === "string") {
      downloadText(result.download.content, result.download.filename, result.download.mimeType);
    } else {
      downloadBytes(result.download.content, result.download.filename, result.download.mimeType);
    }
  };

  const handleLoadSampleCsvFile = async (files: File[]) => {
    setCsvFiles(files);
    const first = files[0];
    if (first) {
      const content = await first.text();
      setCsvText(content);
    }
  };

  const handleGenerateSamplePdfs = async () => {
    const makeSample = async (filename: string, heading: string, body: string) => {
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const page = doc.addPage([595, 842]);
      page.drawText(heading, { x: 56, y: 760, size: 22, font, color: rgb(0.08, 0.08, 0.1) });
      page.drawText(body, { x: 56, y: 720, size: 13, font, color: rgb(0.3, 0.3, 0.35) });
      const bytes = await doc.save();
      return new File([new Uint8Array(bytes)], filename, { type: "application/pdf" });
    };
    const f1 = await makeSample(
      "section-1.pdf",
      "IJM Sample Brief — Part 1",
      "Generated locally in browser memory.",
    );
    const f2 = await makeSample(
      "section-2.pdf",
      "IJM Appendix — Part 2",
      "Ready to merge, number, and watermark.",
    );
    setPdfFiles([f1, f2]);
    setResult(null);
  };

  const handleRunWorkflow = async () => {
    setRunning(true);
    setResult(null);
    try {
      if (activeId === "image-optimization") {
        const file = imgFiles[0];
        if (!file) {
          setResult({
            ok: false,
            error: "Select or drop an image file first.",
            steps: [],
            metrics: [],
          });
          return;
        }
        const bytes = new Uint8Array(await file.arrayBuffer());
        const res = await runImageOptimizationWorkflow({
          file: { name: file.name, type: file.type, bytes },
          maxWidth: imgMaxWidth,
          quality: imgQuality / 100,
          outputFormat: imgFormat,
        });
        setResult(res);
      } else if (activeId === "csv-hygiene") {
        const res = runCsvHygieneWorkflow({
          csvText,
          dedupeColumn: dedupeColumn.trim() || undefined,
          titleCaseText: titleCaseCsv,
        });
        setResult(res);
      } else if (activeId === "pdf-document-prep") {
        if (pdfFiles.length === 0) {
          setResult({
            ok: false,
            error: "Drop one or more PDF files or click 'Generate 2 Sample PDFs'.",
            steps: [],
            metrics: [],
          });
          return;
        }
        const loaded = await Promise.all(
          pdfFiles.map(async (f) => ({
            name: f.name,
            bytes: new Uint8Array(await f.arrayBuffer()),
          })),
        );
        const res = await runPdfDocumentPrepWorkflow({
          files: loaded,
          addPageNumbers,
          watermarkText,
          watermarkOpacity: watermarkOpacity / 100,
        });
        setResult(res);
      } else {
        const res = runTextPublishingWorkflow({
          text: pubText,
          caseMode: pubCase,
          boldMode: pubBoldMode,
        });
        setResult(res);
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-y-1 pt-6 text-sm text-muted-foreground"
      >
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-medium text-foreground">Multi-Step Workflows</span>
      </nav>

      <section className="mt-4 overflow-hidden rounded-[1.75rem] bg-ink p-6 text-ink-foreground shadow-card sm:rounded-[2rem] sm:p-8 md:p-12">
        <span className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/20 px-4 py-1.5 text-xs font-semibold text-primary sm:text-sm">
          <Workflow className="h-4 w-4" aria-hidden /> Local Browser Pipelines
        </span>
        <h1 className="mt-4 text-[clamp(2rem,5vw,3.75rem)] font-bold leading-[1.06] tracking-tighter">
          Multi-Step Workflows
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-foreground/80 sm:text-base md:text-lg">
          Chain individual IJM tools into repeatable one-click pipelines — every step runs strictly
          inside your browser without uploading files.
        </p>

        <div
          role="tablist"
          aria-label="Choose a workflow pipeline"
          className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {WORKFLOWS.map((wf) => {
            const active = wf.id === activeId;
            return (
              <button
                key={wf.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveId(wf.id);
                  setResult(null);
                }}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-card"
                    : "border-ink-foreground/15 bg-background/10 text-ink-foreground hover:bg-background/15"
                }`}
              >
                <WorkflowIcon id={wf.id} />
                <span className="mt-2.5 text-sm font-bold leading-snug">{wf.title}</span>
                <span
                  className={`mt-1 text-xs ${
                    active ? "text-primary-foreground/80" : "text-ink-foreground/70"
                  }`}
                >
                  {wf.stepsSummary.length} automated steps
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[1.75rem] border bg-card p-5 shadow-card sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{currentMeta.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{currentMeta.tagline}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {currentMeta.stepsSummary.map((step, idx) => (
              <span
                key={step}
                className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground"
              >
                <span className="grid h-4 w-4 place-items-center rounded-full bg-ink text-[10px] font-bold text-ink-foreground">
                  {idx + 1}
                </span>
                {step}
              </span>
            ))}
          </div>

          <div className="mt-6 space-y-5">
            {activeId === "image-optimization" && (
              <>
                <FileDropzone
                  label="Drop an image to resize, compress & convert"
                  description="Supports PNG, JPEG, WebP, GIF, BMP, or SVG."
                  accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.bmp,.svg"
                  multiple={false}
                  files={imgFiles}
                  onFilesChange={setImgFiles}
                />
                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block text-sm">
                    <span className="font-semibold text-foreground">Max Width (px)</span>
                    <input
                      type="number"
                      min={32}
                      max={8000}
                      value={imgMaxWidth}
                      onChange={(e) => setImgMaxWidth(Number(e.target.value) || 1280)}
                      className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-foreground">Quality ({imgQuality}%)</span>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={imgQuality}
                      onChange={(e) => setImgQuality(Number(e.target.value))}
                      className="mt-3 w-full"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-foreground">Target Format</span>
                    <select
                      value={imgFormat}
                      onChange={(e) => setImgFormat(e.target.value as typeof imgFormat)}
                      className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2 text-sm"
                    >
                      <option value="image/webp">WebP (.webp)</option>
                      <option value="image/jpeg">JPEG (.jpg)</option>
                      <option value="image/png">PNG (.png)</option>
                    </select>
                  </label>
                </div>
              </>
            )}

            {activeId === "csv-hygiene" && (
              <>
                <FileDropzone
                  label="Upload a CSV file (optional) or edit below"
                  accept=".csv,text/csv"
                  multiple={false}
                  files={csvFiles}
                  onFilesChange={handleLoadSampleCsvFile}
                />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="wf-csv-input" className="text-sm font-semibold text-foreground">
                      CSV Input
                    </label>
                    <button
                      type="button"
                      onClick={() => setCsvText(SAMPLE_CSV)}
                      className="text-xs font-semibold text-foreground underline underline-offset-4"
                    >
                      Load sample CSV
                    </button>
                  </div>
                  <textarea
                    id="wf-csv-input"
                    rows={6}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border bg-background p-3 font-mono text-xs sm:text-sm"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm">
                    <span className="font-semibold text-foreground">Deduplicate Key Column</span>
                    <input
                      type="text"
                      placeholder="Leave empty to check all columns"
                      value={dedupeColumn}
                      onChange={(e) => setDedupeColumn(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="flex items-center gap-2.5 self-end pb-2 text-sm font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={titleCaseCsv}
                      onChange={(e) => setTitleCaseCsv(e.target.checked)}
                      className="h-4 w-4 rounded"
                    />
                    Normalize text cells to Title Case
                  </label>
                </div>
              </>
            )}

            {activeId === "pdf-document-prep" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground">Source PDFs</span>
                  <button
                    type="button"
                    onClick={handleGenerateSamplePdfs}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold hover:bg-muted"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden /> Generate 2 Sample PDFs
                  </button>
                </div>
                <FileDropzone
                  label="Drop one or more PDF documents"
                  accept=".pdf,application/pdf"
                  multiple={true}
                  allowReorder={true}
                  files={pdfFiles}
                  onFilesChange={setPdfFiles}
                />
                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="flex items-center gap-2 text-sm font-medium text-foreground sm:pt-5">
                    <input
                      type="checkbox"
                      checked={addPageNumbers}
                      onChange={(e) => setAddPageNumbers(e.target.checked)}
                      className="h-4 w-4 rounded"
                    />
                    Add page numbers
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-foreground">Watermark Text</span>
                    <input
                      type="text"
                      placeholder="Optional"
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-foreground">
                      Opacity ({watermarkOpacity}%)
                    </span>
                    <input
                      type="range"
                      min={5}
                      max={60}
                      value={watermarkOpacity}
                      onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                      className="mt-3 w-full"
                    />
                  </label>
                </div>
              </>
            )}

            {activeId === "text-publishing" && (
              <>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="wf-text-input"
                      className="text-sm font-semibold text-foreground"
                    >
                      Draft Copy / Headline
                    </label>
                    <button
                      type="button"
                      onClick={() => setPubText(SAMPLE_TEXT)}
                      className="text-xs font-semibold text-foreground underline underline-offset-4"
                    >
                      Load sample draft
                    </button>
                  </div>
                  <textarea
                    id="wf-text-input"
                    rows={4}
                    value={pubText}
                    onChange={(e) => setPubText(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border bg-background p-3 text-sm"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm">
                    <span className="font-semibold text-foreground">Case Transformation</span>
                    <select
                      value={pubCase}
                      onChange={(e) => setPubCase(e.target.value as typeof pubCase)}
                      className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2 text-sm"
                    >
                      <option value="title">Title Case</option>
                      <option value="sentence">Sentence case</option>
                      <option value="upper">UPPERCASE</option>
                      <option value="lower">lowercase</option>
                      <option value="keep">Keep original case</option>
                    </select>
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-foreground">Bold Output Format</span>
                    <select
                      value={pubBoldMode}
                      onChange={(e) => setPubBoldMode(e.target.value as BoldOutputMode)}
                      className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2 text-sm"
                    >
                      <option value="unicode-bold-sans">Unicode Sans Bold</option>
                      <option value="unicode-bold-serif">Unicode Serif Bold</option>
                      <option value="unicode-bold-italic">Unicode Bold Italic</option>
                      <option value="markdown">Markdown **...**</option>
                      <option value="html-strong">Escaped HTML &lt;strong&gt;</option>
                    </select>
                  </label>
                </div>
              </>
            )}

            <button
              type="button"
              disabled={running}
              onClick={handleRunWorkflow}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-card transition hover:scale-[1.02] disabled:opacity-60"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden />
              {running ? "Running Pipeline..." : "Run Pipeline Locally"}
            </button>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="rounded-[1.75rem] border bg-card p-5 shadow-card sm:p-7">
            <h3 className="text-lg font-bold tracking-tight">Pipeline Output</h3>
            {!result && (
              <p className="mt-2 text-sm text-muted-foreground">
                Configure inputs on the left and click <strong>Run Pipeline Locally</strong> to
                execute all steps in memory and inspect each stage.
              </p>
            )}

            {result && !result.ok && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
              >
                {result.error}
              </div>
            )}

            {result?.ok && (
              <div className="mt-4 space-y-5">
                {result.summary && (
                  <p className="rounded-2xl bg-primary/20 px-4 py-3 text-sm font-semibold text-foreground">
                    {result.summary}
                  </p>
                )}

                {result.metrics.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {result.metrics.map((m) => (
                      <div key={m.label} className="rounded-2xl border bg-background p-3">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                          {m.label}
                        </p>
                        <p className="mt-0.5 truncate text-sm font-bold text-foreground">
                          {m.value}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <ol className="space-y-2.5">
                  {result.steps.map((step) => (
                    <li key={step.stepNumber} className="rounded-2xl border bg-background p-3.5">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                          aria-hidden
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-foreground">
                            Step {step.stepNumber}: {step.title}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{step.detail}</p>
                          {step.previewText && (
                            <p className="mt-1.5 break-all rounded-lg bg-muted/60 px-2.5 py-1.5 font-mono text-[11px] text-foreground">
                              {step.previewText}
                            </p>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>

                {result.outputText && (
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Final Output Preview
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy("main", result.outputText!)}
                        className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold hover:bg-muted"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden />
                        {copiedKey === "main" ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <pre className="mt-2 max-h-48 overflow-auto rounded-2xl border bg-background p-3 font-mono text-xs text-foreground">
                      {result.outputText}
                    </pre>
                  </div>
                )}

                {result.secondaryOutput && (
                  <div className="flex items-center justify-between gap-2 rounded-2xl border bg-background px-3.5 py-2.5">
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                        Generated Slug
                      </span>
                      <p className="truncate font-mono text-xs font-bold text-foreground">
                        /{result.secondaryOutput}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy("slug", result.secondaryOutput!)}
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold hover:bg-muted"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden />
                      {copiedKey === "slug" ? "Copied" : "Copy"}
                    </button>
                  </div>
                )}

                {result.download && (
                  <button
                    type="button"
                    onClick={handleDownloadResult}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-ink-foreground transition hover:opacity-90"
                  >
                    <Download className="h-4 w-4" aria-hidden />
                    Download {result.download.filename}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="rounded-3xl border bg-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Individual Tools in This Pipeline
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {currentMeta.relatedToolSlugs.map((slug) => (
                <Link
                  key={slug}
                  to="/tools/$toolSlug"
                  params={{ toolSlug: slug }}
                  className="rounded-full border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-primary hover:text-primary-foreground"
                >
                  /{slug}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
