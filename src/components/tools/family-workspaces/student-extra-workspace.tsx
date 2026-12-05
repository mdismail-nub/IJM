import { RotateCcw, Timer } from "lucide-react";
import { useState } from "react";
import { StructuredWorkbench } from "@/components/tools/structured-workbench";
import { MATH_SCIENCE_SUITE_TOOLS } from "@/lib/engines/math-science-suite";

const STUDENT_MAP = new Map(MATH_SCIENCE_SUITE_TOOLS.map((t) => [t.slug, t]));

const TYPING_PROMPT =
  "Local browser tools convert PDFs, format JSON, calculate molar mass, and clean CSV tables without uploading a single byte.";

function LiveTypingDrill() {
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);

  const now = finishedAt ?? Date.now();
  const elapsedSec = startedAt ? Math.max(0.5, (now - startedAt) / 1000) : 0;
  let correct = 0;
  for (let i = 0; i < Math.min(typed.length, TYPING_PROMPT.length); i++) {
    if (typed[i] === TYPING_PROMPT[i]) correct++;
  }
  const accuracy = typed.length > 0 ? (correct / typed.length) * 100 : 100;
  const wpm = elapsedSec > 0 ? Math.round(correct / 5 / (elapsedSec / 60)) : 0;

  return (
    <div className="mb-6 rounded-3xl border bg-background p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-foreground">
          <Timer className="h-4 w-4" aria-hidden /> Live Interactive Typing Drill
        </span>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="rounded-full bg-primary px-3 py-1 text-primary-foreground">
            {wpm} WPM
          </span>
          <span className="rounded-full bg-muted px-3 py-1 text-foreground">
            {accuracy.toFixed(1)}% accuracy
          </span>
          <button
            type="button"
            onClick={() => {
              setTyped("");
              setStartedAt(null);
              setFinishedAt(null);
            }}
            className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" aria-hidden /> Reset Drill
          </button>
        </div>
      </div>
      <p className="mt-3 rounded-2xl border bg-card p-3.5 font-mono text-sm leading-relaxed text-foreground">
        {TYPING_PROMPT}
      </p>
      <textarea
        rows={3}
        aria-label="Type the reference sentence here"
        value={typed}
        placeholder="Start typing the passage above to begin timing automatically..."
        onChange={(e) => {
          const val = e.target.value;
          if (!startedAt && val.length > 0) setStartedAt(Date.now());
          if (val.length >= TYPING_PROMPT.length && !finishedAt) setFinishedAt(Date.now());
          setTyped(val);
        }}
        className="mt-3 w-full rounded-2xl border bg-card p-3.5 font-mono text-sm text-foreground outline-none focus:border-foreground"
      />
    </div>
  );
}

export function StudentExtraWorkspace({ toolSlug }: { toolSlug: string }) {
  const spec = STUDENT_MAP.get(toolSlug);
  if (!spec) {
    return (
      <div className="rounded-2xl border p-6 text-sm text-muted-foreground">
        Unable to resolve student/STEM utility spec for &ldquo;{toolSlug}&rdquo;.
      </div>
    );
  }
  return (
    <div>
      {toolSlug === "typing-speed-wpm-accuracy" && <LiveTypingDrill />}
      <StructuredWorkbench spec={spec} />
    </div>
  );
}

export default StudentExtraWorkspace;
