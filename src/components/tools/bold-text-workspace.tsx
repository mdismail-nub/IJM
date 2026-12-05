import { AlertCircle, Check, Copy, Info, RotateCcw } from "lucide-react";
import { useId, useState } from "react";
import {
  generateAllBoldVariants,
  generateBoldText,
  type BoldOutputMode,
} from "@/lib/engines/bold-text";

const MODES: { id: BoldOutputMode; label: string; badge: string }[] = [
  { id: "unicode-bold-sans", label: "Unicode Bold Sans", badge: "Social / Bios" },
  { id: "unicode-bold-serif", label: "Unicode Serif Bold", badge: "Editorial" },
  { id: "unicode-bold-italic", label: "Unicode Bold Italic", badge: "Emphasis" },
  { id: "markdown", label: "Markdown (**...**)", badge: "Semantic" },
  { id: "html-strong", label: "HTML (<strong>)", badge: "Accessible" },
];

export function BoldTextWorkspace() {
  const inputId = useId();
  const [input, setInput] = useState("Ship Faster with Local Privacy 2026");
  const [mode, setMode] = useState<BoldOutputMode>("unicode-bold-sans");
  const [showAll, setShowAll] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const primary = generateBoldText(input, mode);
  const allVariants = generateAllBoldVariants(input);

  const copyValue = async (val: string, key: string) => {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor={inputId} className="text-sm font-semibold text-foreground">
            Enter text to convert to bold
          </label>
          <div className="flex items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground">
              <input
                type="checkbox"
                checked={showAll}
                onChange={(e) => setShowAll(e.target.checked)}
                className="h-4 w-4 rounded accent-foreground"
              />
              Show all 5 styles side-by-side
            </label>
            <button
              type="button"
              onClick={() => setInput("")}
              className="inline-flex items-center gap-1 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="h-3 w-3" aria-hidden /> Clear
            </button>
          </div>
        </div>
        <textarea
          id={inputId}
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type or paste headline, bio, or documentation text..."
          className="w-full rounded-2xl border bg-background p-4 text-base text-foreground outline-none transition focus:border-foreground"
        />
      </div>

      <div role="tablist" aria-label="Bold output style" className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => setMode(m.id)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              mode === m.id
                ? "border-foreground bg-primary text-primary-foreground shadow-sm"
                : "bg-background text-foreground hover:bg-muted"
            }`}
          >
            <span>{m.label}</span>
            <span className="rounded-full bg-background/70 px-2 py-0.5 text-[10px] text-foreground">
              {m.badge}
            </span>
          </button>
        ))}
      </div>

      {!primary.ok ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
          <span>{primary.error}</span>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="rounded-3xl border bg-background p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Active Output — {MODES.find((m) => m.id === mode)?.label}
              </span>
              <button
                type="button"
                onClick={() => void copyValue(primary.output, "active")}
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-ink-foreground transition hover:opacity-90"
              >
                {copiedKey === "active" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-primary" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy Bold Text
                  </>
                )}
              </button>
            </div>
            <pre className="mt-3 whitespace-pre-wrap break-words rounded-2xl border bg-card p-4 text-lg font-medium text-foreground">
              {primary.output}
            </pre>

            {mode === "html-strong" && (
              <div className="mt-3 rounded-2xl border bg-card p-3.5 text-sm text-foreground">
                <p className="mb-1 text-xs font-semibold text-muted-foreground">
                  Safe Semantic Rendered Preview:
                </p>
                <div className="space-y-1">
                  {input.split(/\r?\n/).map((line, i) =>
                    line ? (
                      <p key={i}>
                        <strong>{line}</strong>
                      </p>
                    ) : null,
                  )}
                </div>
              </div>
            )}

            <div className="mt-3 flex items-start gap-2 rounded-2xl bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-foreground" aria-hidden />
              <span>{primary.accessibilityNote}</span>
            </div>
          </div>

          {showAll && (
            <div className="grid gap-3 md:grid-cols-2">
              {MODES.map((m) => {
                const res = allVariants[m.id];
                return (
                  <div key={m.id} className="flex flex-col rounded-2xl border bg-background p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-foreground">{m.label}</span>
                      <button
                        type="button"
                        onClick={() => void copyValue(res.output, m.id)}
                        className="inline-flex items-center gap-1 rounded-full border bg-card px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-muted"
                      >
                        {copiedKey === m.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 break-words font-mono text-sm text-foreground">
                      {res.output}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
