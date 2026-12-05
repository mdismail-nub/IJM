import { AlertCircle, Check, Copy, Download, Play, RotateCcw, Sparkles } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { FileDropzone } from "@/components/file-dropzone";
import {
  defaultValuesForSpec,
  type EngineFieldSpec,
  type EngineFileInput,
  type EngineRunResult,
  type EngineToolSpec,
  type EngineValues,
} from "@/lib/engines/types";
import { downloadBytes, downloadText, parseAcceptExtensions } from "@/lib/file-utils";

async function readFilesForEngine(files: File[]): Promise<EngineFileInput[]> {
  const out: EngineFileInput[] = [];
  for (const f of files) {
    const buf = new Uint8Array(await f.arrayBuffer());
    let text: string | undefined;
    if (
      f.size <= 5 * 1024 * 1024 &&
      (f.type.startsWith("text/") ||
        /\.(txt|csv|tsv|json|yaml|yml|toml|xml|svg|srt|vtt|md|ics|vcf|har|ini|env|log)$/i.test(
          f.name,
        ))
    ) {
      try {
        text = new TextDecoder("utf-8", { fatal: false }).decode(buf);
      } catch {
        text = undefined;
      }
    }
    out.push({
      name: f.name,
      size: f.size,
      type: f.type,
      bytes: buf,
      ...(text !== undefined ? { text } : {}),
    });
  }
  return out;
}

export function StructuredWorkbench({ spec }: { spec: EngineToolSpec }) {
  const formId = useId();
  const [values, setValues] = useState<EngineValues>(() => defaultValuesForSpec(spec));
  const [files, setFiles] = useState<File[]>([]);
  const [result, setResult] = useState<EngineRunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const runIdRef = useRef(0);

  const needsFiles = Boolean(spec.acceptFiles || spec.filePrompt);
  const acceptedExts = parseAcceptExtensions(spec.acceptFiles);
  const fileValidation = {
    maxSizeBytes: spec.acceptFiles?.includes("video")
      ? 100 * 1024 * 1024
      : spec.acceptFiles?.includes("image") || spec.acceptFiles?.includes("audio")
        ? 25 * 1024 * 1024
        : 50 * 1024 * 1024,
    ...(acceptedExts.length > 0 && !spec.acceptFiles?.includes("/*")
      ? { allowedExtensions: acceptedExts }
      : {}),
  };

  // Reset state cleanly when user switches between tools on the same route
  useEffect(() => {
    setValues(defaultValuesForSpec(spec));
    setFiles([]);
    setResult(null);
    setCopiedKey(null);
  }, [spec]);

  const execute = useCallback(
    async (vals: EngineValues, fileList: File[]) => {
      const myRun = ++runIdRef.current;
      setRunning(true);
      try {
        const prepared = fileList.length > 0 ? await readFilesForEngine(fileList) : [];
        const res = await Promise.resolve(spec.run(vals, prepared));
        if (runIdRef.current === myRun) {
          setResult(res);
        }
      } catch (err) {
        if (runIdRef.current === myRun) {
          setResult({
            ok: false,
            error: err instanceof Error ? err.message : "Failed to run tool locally.",
          });
        }
      } finally {
        if (runIdRef.current === myRun) {
          setRunning(false);
        }
      }
    },
    [spec],
  );

  // Auto-run non-file tools whenever values change; for file tools auto-run once files are dropped
  useEffect(() => {
    if (!needsFiles || files.length > 0) {
      void execute(values, files);
    }
  }, [execute, values, files, needsFiles]);

  const updateField = (key: string, val: string | number | boolean) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard blocked in restricted environments
    }
  };

  const handleDownload = () => {
    if (!result?.download) return;
    const { filename, mimeType, content } = result.download;
    if (typeof content === "string") {
      downloadText(content, filename, mimeType);
    } else {
      downloadBytes(content, filename, mimeType);
    }
  };

  const renderField = (field: EngineFieldSpec) => {
    const id = `${formId}-${field.key}`;
    const rawVal = values[field.key] ?? field.defaultValue;

    if (field.type === "checkbox") {
      return (
        <label
          key={field.key}
          htmlFor={id}
          className="flex cursor-pointer items-center gap-2.5 rounded-2xl border bg-background px-4 py-3 text-sm font-medium text-foreground"
        >
          <input
            id={id}
            type="checkbox"
            checked={Boolean(rawVal)}
            onChange={(e) => updateField(field.key, e.target.checked)}
            className="h-4 w-4 rounded accent-foreground"
          />
          <span>{field.label}</span>
        </label>
      );
    }

    if (field.type === "textarea") {
      return (
        <div key={field.key} className="space-y-1.5 sm:col-span-2">
          <label htmlFor={id} className="block text-sm font-semibold text-foreground">
            {field.label}
          </label>
          <textarea
            id={id}
            rows={field.rows ?? 4}
            value={String(rawVal)}
            placeholder={field.placeholder}
            onChange={(e) => updateField(field.key, e.target.value)}
            className="w-full rounded-2xl border bg-background px-4 py-3 font-mono text-sm text-foreground outline-none transition focus:border-foreground"
          />
          {field.helpText && <p className="text-xs text-muted-foreground">{field.helpText}</p>}
        </div>
      );
    }

    if (field.type === "select") {
      return (
        <div key={field.key} className="space-y-1.5">
          <label htmlFor={id} className="block text-sm font-semibold text-foreground">
            {field.label}
          </label>
          <select
            id={id}
            value={String(rawVal)}
            onChange={(e) => updateField(field.key, e.target.value)}
            className="w-full rounded-2xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground"
          >
            {(field.options ?? []).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (field.type === "color") {
      return (
        <div key={field.key} className="space-y-1.5">
          <label htmlFor={id} className="block text-sm font-semibold text-foreground">
            {field.label}
          </label>
          <div className="flex items-center gap-2 rounded-2xl border bg-background px-3 py-2">
            <input
              id={id}
              type="color"
              value={String(rawVal)}
              onChange={(e) => updateField(field.key, e.target.value)}
              className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
            />
            <input
              type="text"
              aria-label={`${field.label} hex code`}
              value={String(rawVal)}
              onChange={(e) => updateField(field.key, e.target.value)}
              className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-none"
            />
          </div>
        </div>
      );
    }

    return (
      <div key={field.key} className="space-y-1.5">
        <label htmlFor={id} className="block text-sm font-semibold text-foreground">
          {field.label}
        </label>
        <input
          id={id}
          type={
            field.type === "range"
              ? "range"
              : field.type === "date"
                ? "date"
                : field.type === "number"
                  ? "number"
                  : "text"
          }
          value={String(rawVal)}
          min={field.min}
          max={field.max}
          step={field.step}
          placeholder={field.placeholder}
          onChange={(e) => {
            if (field.type === "number" || field.type === "range") {
              const num = e.target.value === "" ? "" : Number(e.target.value);
              updateField(
                field.key,
                typeof num === "number" && Number.isFinite(num) ? num : e.target.value,
              );
            } else {
              updateField(field.key, e.target.value);
            }
          }}
          className="w-full rounded-2xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground"
        />
        {field.helpText && <p className="text-xs text-muted-foreground">{field.helpText}</p>}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {needsFiles && (
        <FileDropzone
          label={spec.filePrompt || "Drop or choose a local file"}
          description="Processed locally in browser memory — never uploaded to a server."
          accept={spec.acceptFiles}
          validation={fileValidation}
          multiple={Boolean(spec.allowMultipleFiles)}
          files={files}
          onFilesChange={setFiles}
        />
      )}

      {spec.fields.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">{spec.fields.map(renderField)}</div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void execute(values, files)}
          disabled={running}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-95 disabled:opacity-50"
        >
          <Play className="h-4 w-4" aria-hidden />
          {running ? "Processing..." : "Run Tool"}
        </button>

        {spec.sampleValues && (
          <button
            type="button"
            onClick={() => {
              const next = { ...defaultValuesForSpec(spec), ...spec.sampleValues };
              setValues(next);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border bg-background px-4 py-2.5 text-xs font-semibold text-foreground transition hover:bg-muted"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            {spec.sampleLabel ?? "Load Sample"}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            const def = defaultValuesForSpec(spec);
            setValues(def);
            setFiles([]);
            if (needsFiles) setResult(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border bg-background px-4 py-2.5 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          Reset
        </button>

        {result?.download && (
          <button
            type="button"
            onClick={handleDownload}
            className="ml-auto inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-ink-foreground transition hover:opacity-90"
          >
            <Download className="h-4 w-4" aria-hidden />
            {result.download.label ?? `Download ${result.download.filename}`}
          </button>
        )}
      </div>

      {result && !result.ok && result.error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{result.error}</span>
        </div>
      )}

      {result?.ok && (
        <div className="space-y-5 rounded-3xl border bg-background p-4 sm:p-6">
          {result.warnings && result.warnings.length > 0 && (
            <div className="space-y-1 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-foreground">
              {result.warnings.map((w, idx) => (
                <p key={idx}>• {w}</p>
              ))}
            </div>
          )}

          {result.summary && (
            <p className="text-sm font-medium text-foreground">{result.summary}</p>
          )}

          {result.metrics && result.metrics.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {result.metrics.map((m, idx) => (
                <div
                  key={`${m.label}-${idx}`}
                  className={`rounded-2xl border p-3.5 ${
                    m.tone === "accent"
                      ? "border-primary/60 bg-primary/15"
                      : m.tone === "warn"
                        ? "border-destructive/40 bg-destructive/5"
                        : "bg-card"
                  }`}
                >
                  <p className="text-xs font-medium text-muted-foreground">{m.label}</p>
                  <p className="mt-1 break-words text-base font-bold text-foreground sm:text-lg">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          {result.swatches && result.swatches.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {result.swatches.map((sw, idx) => (
                <button
                  key={`${sw.hex}-${idx}`}
                  type="button"
                  onClick={() => void handleCopy(sw.hex, `sw-${idx}`)}
                  className="group overflow-hidden rounded-2xl border bg-card text-left transition hover:-translate-y-0.5"
                >
                  <div className="h-14 w-full border-b" style={{ backgroundColor: sw.hex }} />
                  <div className="p-2.5">
                    <p className="truncate text-xs font-semibold text-foreground">{sw.label}</p>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                      {copiedKey === `sw-${idx}` ? "Copied!" : sw.hex}
                    </p>
                    {sw.sublabel && (
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {sw.sublabel}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {result.previewSvg && (
            <div className="overflow-hidden rounded-2xl border bg-card p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Visual Preview
              </p>
              <img
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.previewSvg)}`}
                alt={`${spec.name} generated graphic preview`}
                className="mx-auto max-h-64 w-auto max-w-full rounded-xl"
              />
            </div>
          )}

          {result.outputText !== undefined && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {result.outputLabel ?? "Output"}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy(result.outputText ?? "", "main")}
                  className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  {copiedKey === "main" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-2xl border bg-card p-4 font-mono text-xs leading-relaxed text-foreground sm:text-sm">
                {result.outputText}
              </pre>
            </div>
          )}

          {result.secondaryText && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {result.secondaryLabel ?? "Secondary Output"}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy(result.secondaryText ?? "", "sec")}
                  className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  {copiedKey === "sec" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === "sec" ? "Copied" : "Copy"}
                </button>
              </div>
              <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-2xl border bg-card p-4 font-mono text-xs text-foreground">
                {result.secondaryText}
              </pre>
            </div>
          )}

          {result.table && result.table.rows.length > 0 && (
            <div className="space-y-2">
              {result.table.title && (
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {result.table.title}
                </p>
              )}
              <div className="max-h-96 overflow-auto rounded-2xl border bg-card">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead className="sticky top-0 border-b bg-muted/90 font-semibold text-foreground">
                    <tr>
                      {result.table.headers.map((h, idx) => (
                        <th key={idx} className="px-3.5 py-2.5">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {result.table.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-muted/35">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3.5 py-2 font-mono text-xs text-foreground">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {result.steps && result.steps.length > 0 && (
            <div className="space-y-1.5 rounded-2xl border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Step-by-Step Breakdown
              </p>
              <ol className="list-inside list-decimal space-y-1 text-xs text-foreground/85 sm:text-sm">
                {result.steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
