import { msSpec, SUB_STUDY } from "./math-science-helpers";
import { getBoolVal, getNumberVal, getStringVal, type EngineToolSpec } from "./types";

const AWL_SAMPLE = new Set([
  "analyze",
  "analyse",
  "approach",
  "area",
  "assess",
  "assume",
  "authority",
  "available",
  "benefit",
  "concept",
  "consist",
  "constitute",
  "context",
  "contract",
  "create",
  "data",
  "define",
  "derive",
  "distribute",
  "economy",
  "environment",
  "establish",
  "estimate",
  "evident",
  "export",
  "factor",
  "finance",
  "formula",
  "function",
  "identify",
  "income",
  "indicate",
  "individual",
  "interpret",
  "involve",
  "issue",
  "labor",
  "labour",
  "legal",
  "legislate",
  "major",
  "method",
  "occur",
  "percent",
  "period",
  "policy",
  "principle",
  "proceed",
  "process",
  "require",
  "research",
  "respond",
  "role",
  "section",
  "sector",
  "significant",
  "similar",
  "source",
  "specific",
  "structure",
  "theory",
  "vary",
  "achieve",
  "acquire",
  "administrate",
  "affect",
  "appropriate",
  "aspect",
  "assist",
  "category",
  "chapter",
  "commission",
  "community",
  "complex",
  "compute",
  "conclude",
  "conduct",
  "consequent",
  "construct",
  "consume",
  "credit",
  "culture",
  "design",
  "distinct",
  "element",
  "equate",
  "evaluate",
  "feature",
  "final",
  "focus",
  "impact",
  "injure",
  "institute",
  "invest",
  "item",
  "journal",
  "maintain",
  "normal",
  "obtain",
  "participate",
  "perceive",
  "positive",
  "potential",
  "previous",
  "primary",
  "purchase",
  "range",
  "region",
  "regulate",
  "relevant",
  "reside",
  "resource",
  "restrict",
  "secure",
  "seek",
  "select",
  "site",
  "strategy",
  "survey",
  "text",
  "tradition",
  "transfer",
  "hypothesis",
  "methodology",
  "empirical",
  "correlation",
  "significant",
  "demonstrate",
  "synthesize",
]);

export const MATH_SCIENCE_STUDY_TOOLS: EngineToolSpec[] = [
  msSpec(
    "flashcards-sm2-spaced-repetition",
    "Spaced Repetition SM-2 Scheduler",
    "Compute SuperMemo SM-2 next review interval, updated easiness factor (EF), and memory retention schedule.",
    ["sm2", "spaced repetition", "anki", "flashcards", "study"],
    [
      { key: "rep", label: "Completed Repetitions (n)", type: "number", defaultValue: 2, min: 0 },
      {
        key: "prevInterval",
        label: "Previous Interval (days)",
        type: "number",
        defaultValue: 6,
        min: 0,
      },
      {
        key: "ef",
        label: "Current Easiness Factor",
        type: "number",
        defaultValue: 2.5,
        min: 1.3,
        step: 0.05,
      },
      {
        key: "quality",
        label: "Recall Quality (0–5)",
        type: "select",
        defaultValue: "4",
        options: [
          { label: "5 — Perfect instant recall", value: "5" },
          { label: "4 — Correct after hesitation", value: "4" },
          { label: "3 — Correct with difficulty", value: "3" },
          { label: "2 — Wrong, seemed easy", value: "2" },
          { label: "1 — Wrong, remembered hint", value: "1" },
          { label: "0 — Complete blackout", value: "0" },
        ],
      },
    ],
    (v) => {
      const n = Math.max(0, Math.round(getNumberVal(v, "rep", 2)));
      const prevI = Math.max(0, getNumberVal(v, "prevInterval", 6));
      const ef = Math.max(1.3, getNumberVal(v, "ef", 2.5));
      const q = Math.max(0, Math.min(5, Math.round(getNumberVal(v, "quality", 4))));
      let newRep = n;
      let nextInterval = 1;
      if (q < 3) {
        newRep = 0;
        nextInterval = 1;
      } else {
        if (n === 0) nextInterval = 1;
        else if (n === 1) nextInterval = 6;
        else nextInterval = Math.round(prevI * ef);
        newRep = n + 1;
      }
      const nextEf = Math.max(1.3, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
      const nextDate = new Date(Date.now() + nextInterval * 86400_000).toISOString().slice(0, 10);
      return {
        ok: true,
        metrics: [
          {
            label: "Next Review In",
            value: `${nextInterval} day${nextInterval === 1 ? "" : "s"}`,
            tone: "accent",
          },
          { label: "Next Review Date", value: nextDate },
          { label: "New Easiness (EF)", value: nextEf.toFixed(2) },
          { label: "Updated Rep Count", value: String(newRep) },
        ],
        steps: [
          q < 3
            ? "Recall quality < 3 resets repetition counter to 0 and schedules immediate 1-day review."
            : `Quality ${q} advances repetition #${n} → #${newRep}.`,
          `Updated EF = max(1.3, ${ef.toFixed(2)} + 0.1 - (5-${q})*(0.08 + (5-${q})*0.02)) = ${nextEf.toFixed(3)}.`,
        ],
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "cornell-notes-builder",
    "Cornell Notes Markdown Formatter",
    "Transform topic header, cue questions, detailed lecture notes, and summary into clean exportable Cornell Notes Markdown.",
    ["cornell notes", "lecture notes", "study markdown", "note taking"],
    [
      {
        key: "title",
        label: "Course / Lecture Topic",
        type: "text",
        defaultValue: "BIO 101 — Cellular Respiration",
      },
      {
        key: "cues",
        label: "Cue Questions (one per line)",
        type: "textarea",
        rows: 3,
        defaultValue: "What is ATP?\nWhere does glycolysis occur?\nHow many ATP from ETC?",
      },
      {
        key: "notes",
        label: "Detailed Notes",
        type: "textarea",
        rows: 4,
        defaultValue:
          "Adenosine triphosphate stores energy in phosphate bonds.\nGlycolysis takes place in the cytoplasm (net 2 ATP).\nElectron transport chain yields ~32–34 ATP in mitochondria.",
      },
      {
        key: "summary",
        label: "Bottom Summary",
        type: "textarea",
        rows: 2,
        defaultValue:
          "Cellular respiration converts glucose + O2 into ~36–38 ATP, CO2, and H2O across three stages.",
      },
    ],
    (v) => {
      const title = getStringVal(v, "title", "Lecture Notes");
      const cues = getStringVal(v, "cues", "")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const notes = getStringVal(v, "notes", "")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const summary = getStringVal(v, "summary", "").trim();
      const maxLen = Math.max(cues.length, notes.length);
      const tableRows = Array.from(
        { length: maxLen },
        (_, i) => `| ${cues[i] ?? ""} | ${notes[i] ?? ""} |`,
      );
      const md = `# ${title}\n\n| Cue / Question | Notes |\n| --- | --- |\n${tableRows.join("\n")}\n\n## Summary\n${summary}`;
      return {
        ok: true,
        outputText: md,
        outputLabel: "Cornell Notes Markdown",
        download: { filename: "cornell-notes.md", mimeType: "text/markdown", content: md },
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "study-hours-weekly-allocator",
    "Weekly Study Hours Allocator",
    "Distribute your weekly available study hours proportionally across courses weighted by credit hours and difficulty.",
    ["study planner", "weekly hours", "time allocation", "course load"],
    [
      {
        key: "totalHours",
        label: "Available Study Hours / Week",
        type: "number",
        defaultValue: 24,
        min: 1,
      },
      {
        key: "courses",
        label: "Course, Credits, Difficulty (1-5)",
        type: "textarea",
        rows: 4,
        defaultValue:
          "Organic Chemistry, 4, 5\nCalculus II, 4, 4\nMicroeconomics, 3, 2\nAcademic Writing, 3, 2",
      },
    ],
    (v) => {
      const total = Math.max(1, getNumberVal(v, "totalHours", 24));
      const parsed = getStringVal(v, "courses", "")
        .split(/\r?\n/)
        .filter(Boolean)
        .map((l) => {
          const [name, cr, diff] = l.split(",").map((s) => s.trim());
          const weight = Math.max(1, Number(cr) || 3) * Math.max(1, Math.min(5, Number(diff) || 3));
          return { name: name || "Course", weight };
        });
      if (parsed.length === 0) return { ok: false, error: "Add at least one course line." };
      const sumW = parsed.reduce((a, b) => a + b.weight, 0);
      const rows = parsed.map((c) => {
        const hrs = (c.weight / sumW) * total;
        return [
          c.name,
          `${((c.weight / sumW) * 100).toFixed(1)}%`,
          `${hrs.toFixed(1)} hrs/wk`,
          `${(hrs / 5).toFixed(1)} hrs/weekday`,
        ];
      });
      return {
        ok: true,
        table: { headers: ["Course", "Share", "Weekly Hours", "Mon–Fri Pace"], rows },
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "college-attendance-calculator",
    "College 75% Attendance Buffer Calculator",
    "Find how many classes you can safely skip or must attend consecutively to maintain your target attendance percentage.",
    ["attendance calculator", "75%", "bunk calculator", "college"],
    [
      { key: "attended", label: "Classes Attended", type: "number", defaultValue: 34, min: 0 },
      { key: "held", label: "Total Classes Held", type: "number", defaultValue: 40, min: 1 },
      {
        key: "target",
        label: "Minimum Required (%)",
        type: "number",
        defaultValue: 75,
        min: 1,
        max: 100,
      },
    ],
    (v) => {
      const a = Math.max(0, getNumberVal(v, "attended", 34));
      const h = Math.max(1, getNumberVal(v, "held", 40));
      const t = Math.max(1, Math.min(99.9, getNumberVal(v, "target", 75))) / 100;
      if (a > h) return { ok: false, error: "Attended classes cannot exceed total classes held." };
      const pct = (a / h) * 100;
      const canSkip = Math.floor(a / t - h);
      const needAttend = pct >= t * 100 ? 0 : Math.ceil((t * h - a) / (1 - t));
      return {
        ok: true,
        metrics: [
          {
            label: "Current Attendance",
            value: `${pct.toFixed(2)}%`,
            tone: pct >= t * 100 ? "accent" : "warn",
          },
          {
            label: pct >= t * 100 ? "Safe Skips Left" : "Classes Needed",
            value: String(pct >= t * 100 ? Math.max(0, canSkip) : needAttend),
            tone: pct >= t * 100 ? "accent" : "warn",
          },
        ],
        summary:
          pct >= t * 100
            ? `You can miss up to ${Math.max(0, canSkip)} upcoming classes and remain at or above ${(t * 100).toFixed(0)}%.`
            : `Attend the next ${needAttend} consecutive classes to recover to ${(t * 100).toFixed(0)}%.`,
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "gpa-scale-converter",
    "International GPA Scale Converter",
    "Convert academic GPAs across US 4.0, German 1.0–5.0, Indian 10.0 CGPA, Percentage %, and ECTS letter equivalents.",
    ["gpa converter", "4.0 scale", "10.0 cgpa", "ects", "percentage"],
    [
      {
        key: "from",
        label: "Input Scale",
        type: "select",
        defaultValue: "4.0",
        options: [
          { label: "4.0 Scale (US)", value: "4.0" },
          { label: "10.0 CGPA (India/Intl)", value: "10.0" },
          { label: "Percentage (0–100%)", value: "pct" },
        ],
      },
      { key: "value", label: "Score", type: "number", defaultValue: 3.65, step: 0.05 },
    ],
    (v) => {
      const from = getStringVal(v, "from", "4.0");
      const val = getNumberVal(v, "value", 3.65);
      let pct = 0;
      if (from === "4.0") pct = Math.max(0, Math.min(100, 60 + (val / 4.0) * 40));
      else if (from === "10.0") pct = Math.max(0, Math.min(100, val * 9.5));
      else pct = Math.max(0, Math.min(100, val));
      const gpa4 = Math.max(0, Math.min(4.0, ((pct - 60) / 40) * 4.0));
      const cgpa10 = Math.max(0, Math.min(10, pct / 9.5));
      const german = Math.max(1.0, Math.min(5.0, 1 + 3 * ((100 - pct) / 50)));
      const ects =
        pct >= 90
          ? "A (Excellent)"
          : pct >= 80
            ? "B (Very Good)"
            : pct >= 70
              ? "C (Good)"
              : pct >= 60
                ? "D (Satisfactory)"
                : pct >= 50
                  ? "E (Sufficient)"
                  : "F (Fail)";
      return {
        ok: true,
        metrics: [
          { label: "US 4.0 Scale", value: gpa4.toFixed(2), tone: "accent" },
          { label: "10.0 CGPA", value: cgpa10.toFixed(2) },
          { label: "Percentage Est.", value: `${pct.toFixed(1)}%` },
          { label: "German Scale", value: german.toFixed(2) },
          { label: "ECTS Band", value: ects },
        ],
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "course-whatif-grade-matrix",
    "What-If Course Grade Matrix",
    "Compute final course numeric scores across every possible remaining exam grade from 50% to 100%.",
    ["what-if grade", "final score", "syllabus weights", "student"],
    [
      {
        key: "currentScore",
        label: "Current Grade Before Final (%)",
        type: "number",
        defaultValue: 84.5,
      },
      {
        key: "finalWeight",
        label: "Final Exam Weight (%)",
        type: "number",
        defaultValue: 30,
        min: 1,
        max: 99,
      },
    ],
    (v) => {
      const cur = getNumberVal(v, "currentScore", 84.5);
      const fw = Math.max(1, Math.min(99, getNumberVal(v, "finalWeight", 30))) / 100;
      const rows = [100, 95, 90, 85, 80, 75, 70, 65, 60, 50].map((ex) => {
        const finalGrade = cur * (1 - fw) + ex * fw;
        const letter =
          finalGrade >= 93
            ? "A"
            : finalGrade >= 90
              ? "A-"
              : finalGrade >= 87
                ? "B+"
                : finalGrade >= 83
                  ? "B"
                  : finalGrade >= 80
                    ? "B-"
                    : finalGrade >= 70
                      ? "C"
                      : finalGrade >= 60
                        ? "D"
                        : "F";
        return [`${ex}% on Final`, `${finalGrade.toFixed(2)}%`, letter];
      });
      return {
        ok: true,
        table: { headers: ["If You Score on Final", "Course Total", "Letter Est."], rows },
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "weighted-final-exam-breakdown",
    "Weighted Syllabus Assignment Breakdown",
    "Compute total course grade from custom syllabus categories (homework, labs, midterm, final) with normalized weight check.",
    ["weighted grade", "syllabus", "course average", "points"],
    [
      {
        key: "items",
        label: "Category, Score%, Weight%",
        type: "textarea",
        rows: 4,
        defaultValue: "Homework, 94, 20\nLabs, 89, 25\nMidterm, 82, 25\nFinal Project, 91, 30",
      },
    ],
    (v) => {
      const items = getStringVal(v, "items", "")
        .split(/\r?\n/)
        .filter(Boolean)
        .map((l) => {
          const [name, score, w] = l.split(",").map((s) => s.trim());
          return { name: name || "Component", score: Number(score) || 0, weight: Number(w) || 0 };
        });
      const totalW = items.reduce((a, b) => a + b.weight, 0);
      if (totalW <= 0) return { ok: false, error: "Total weights must exceed 0%." };
      const weighted = items.reduce((a, b) => a + b.score * b.weight, 0) / totalW;
      return {
        ok: true,
        metrics: [
          { label: "Weighted Course Score", value: `${weighted.toFixed(2)}%`, tone: "accent" },
          {
            label: "Weight Sum",
            value: `${totalW}%`,
            tone: Math.abs(totalW - 100) < 0.01 ? "accent" : "warn",
          },
        ],
        table: {
          headers: ["Component", "Score %", "Weight %", "Points Contributed"],
          rows: items.map((i) => [
            i.name,
            `${i.score}%`,
            `${i.weight}%`,
            ((i.score * i.weight) / totalW).toFixed(2),
          ]),
        },
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "multiple-choice-negative-marking",
    "Negative Marking Exam Score Simulator",
    "Score standardized competitive exams (JEE, NEET, SAT, GATE, UPSC) with configurable right/wrong/unanswered weights.",
    ["negative marking", "mcq scorer", "exam simulator", "test score"],
    [
      { key: "correct", label: "Correct Answers", type: "number", defaultValue: 68, min: 0 },
      { key: "wrong", label: "Wrong Answers", type: "number", defaultValue: 12, min: 0 },
      { key: "skipped", label: "Unattempted Questions", type: "number", defaultValue: 20, min: 0 },
      { key: "plus", label: "Marks per Correct (+)", type: "number", defaultValue: 4 },
      { key: "minus", label: "Penalty per Wrong (-)", type: "number", defaultValue: 1 },
    ],
    (v) => {
      const c = Math.max(0, getNumberVal(v, "correct", 68)),
        w = Math.max(0, getNumberVal(v, "wrong", 12)),
        s = Math.max(0, getNumberVal(v, "skipped", 20));
      const p = getNumberVal(v, "plus", 4),
        m = Math.abs(getNumberVal(v, "minus", 1));
      const totalQ = c + w + s;
      if (totalQ === 0) return { ok: false, error: "Total questions must be greater than 0." };
      const net = c * p - w * m;
      const maxMarks = totalQ * p;
      const accuracy = c + w > 0 ? (c / (c + w)) * 100 : 0;
      return {
        ok: true,
        metrics: [
          { label: "Net Score", value: `${net} / ${maxMarks}`, tone: "accent" },
          { label: "Score %", value: `${((net / maxMarks) * 100).toFixed(2)}%` },
          { label: "Attempt Accuracy", value: `${accuracy.toFixed(1)}%` },
          { label: "Penalty Lost", value: `-${(w * m).toFixed(2)} pts`, tone: "warn" },
        ],
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "lab-report-outline-generator",
    "Scientific Lab Report Markdown Builder",
    "Scaffold a complete IMRAD scientific lab report with abstract, hypothesis, apparatus, data table, error analysis, and references.",
    ["lab report", "imrad", "science template", "experiment"],
    [
      {
        key: "title",
        label: "Experiment Title",
        type: "text",
        defaultValue: "Determining Acceleration Due to Gravity via Simple Pendulum",
      },
      {
        key: "hypothesis",
        label: "Hypothesis",
        type: "textarea",
        rows: 2,
        defaultValue: "Period T increases proportionally with sqrt(L) independent of bob mass.",
      },
      {
        key: "vars",
        label: "Variables (Independent / Dependent / Control)",
        type: "text",
        defaultValue: "String length L / Oscillation period T / Release angle < 10°",
      },
    ],
    (v) => {
      const title = getStringVal(v, "title", "Lab Report");
      const hyp = getStringVal(v, "hypothesis", "");
      const [ind, dep, ctrl] = getStringVal(v, "vars", "X / Y / Z")
        .split("/")
        .map((s) => s.trim());
      const md = `# ${title}\n\n## Abstract\n_Summarize objectives, key quantitative result ± uncertainty, and percent error._\n\n## Introduction & Hypothesis\n**Hypothesis:** ${hyp}\n\n## Variables & Apparatus\n- **Independent Variable:** ${ind ?? ""}\n- **Dependent Variable:** ${dep ?? ""}\n- **Controlled Variables:** ${ctrl ?? ""}\n\n## Data Table\n| Trial | Measurement | Uncertainty (±) |\n| --- | --- | --- |\n| 1 | | |\n| 2 | | |\n\n## Error Analysis & Conclusion\n- Compare experimental mean with accepted theoretical value.\n- Discuss systematic vs random uncertainties.`;
      return {
        ok: true,
        outputText: md,
        outputLabel: "Lab Report Template",
        download: { filename: "lab-report.md", mimeType: "text/markdown", content: md },
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "pico-research-question-builder",
    "PICO Clinical & Academic Question Builder",
    "Structure evidence-based systematic review and thesis research questions using the PICO framework.",
    ["pico", "research question", "thesis", "literature review"],
    [
      {
        key: "p",
        label: "P — Population / Problem",
        type: "text",
        defaultValue: "Undergraduate STEM students",
      },
      {
        key: "i",
        label: "I — Intervention / Exposure",
        type: "text",
        defaultValue: "Active spaced-repetition flashcards",
      },
      {
        key: "c",
        label: "C — Comparison / Control",
        type: "text",
        defaultValue: "Passive textbook rereading",
      },
      {
        key: "o",
        label: "O — Outcome",
        type: "text",
        defaultValue: "Final exam retention scores after 4 weeks",
      },
    ],
    (v) => {
      const p = getStringVal(v, "p", ""),
        i = getStringVal(v, "i", ""),
        c = getStringVal(v, "c", ""),
        o = getStringVal(v, "o", "");
      const q = `In ${p}, how does ${i} compared to ${c} affect ${o}?`;
      const query = `("${p}") AND ("${i}") AND ("${o}")`;
      return {
        ok: true,
        outputText: `Research Question:\n${q}\n\nBoolean Search String (PubMed / Scopus):\n${query}`,
        outputLabel: "PICO Formulation",
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "smart-goal-planner",
    "SMART Goal Structured Planner",
    "Turn vague academic or career ambitions into Specific, Measurable, Achievable, Relevant, and Time-bound action plans.",
    ["smart goal", "study goal", "productivity", "planning"],
    [
      {
        key: "s",
        label: "Specific Objective",
        type: "text",
        defaultValue: "Complete all 12 Calculus II problem sets",
      },
      {
        key: "m",
        label: "Measurable Metric",
        type: "text",
        defaultValue: "100% completion with ≥85% accuracy",
      },
      {
        key: "a",
        label: "Action Plan / Feasibility",
        type: "text",
        defaultValue: "Solve 3 problems every weekday morning",
      },
      {
        key: "r",
        label: "Relevance / Why",
        type: "text",
        defaultValue: "Prepare for midterm mastery",
      },
      { key: "t", label: "Target Deadline", type: "date", defaultValue: "2026-12-15" },
    ],
    (v) => {
      const md = `# SMART Goal Plan\n\n- **Specific:** ${getStringVal(v, "s", "")}\n- **Measurable:** ${getStringVal(v, "m", "")}\n- **Achievable:** ${getStringVal(v, "a", "")}\n- **Relevant:** ${getStringVal(v, "r", "")}\n- **Time-bound:** By ${getStringVal(v, "t", "")}`;
      return { ok: true, outputText: md, outputLabel: "SMART Action Plan" };
    },
    SUB_STUDY,
  ),
  msSpec(
    "assignment-priority-scorer",
    "Assignment Priority & Urgency Scorer",
    "Rank upcoming coursework by grade weight %, days remaining, and estimated effort hours using weighted urgency math.",
    ["assignment scorer", "homework priority", "deadline organizer"],
    [
      {
        key: "tasks",
        label: "Task, GradeWeight%, DaysLeft, EstHours",
        type: "textarea",
        rows: 4,
        defaultValue:
          "Bio Lab Report, 15, 2, 4\nHistory Essay, 25, 6, 10\nMath Problem Set, 5, 1, 2\nCS Capstone Demo, 35, 10, 15",
      },
    ],
    (v) => {
      const rows = getStringVal(v, "tasks", "")
        .split(/\r?\n/)
        .filter(Boolean)
        .map((l) => {
          const [name, w, days, hrs] = l.split(",").map((s) => s.trim());
          const weight = Math.max(1, Number(w) || 1);
          const d = Math.max(0.5, Number(days) || 1);
          const h = Math.max(0.5, Number(hrs) || 1);
          const urgency = (weight * h) / d;
          return { name: name || "Task", weight, d, h, urgency };
        })
        .sort((a, b) => b.urgency - a.urgency);
      return {
        ok: true,
        table: {
          title: "Ranked Highest → Lowest Priority",
          headers: ["Assignment", "Weight %", "Days Left", "Est. Hrs", "Priority Score"],
          rows: rows.map((r) => [
            r.name,
            `${r.weight}%`,
            String(r.d),
            String(r.h),
            r.urgency.toFixed(1),
          ]),
        },
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "reading-page-schedule-planner",
    "Textbook & Thesis Reading Pace Planner",
    "Calculate exact daily pages, reading time per day, and finish pace for assigned books or research papers.",
    ["reading planner", "pages per day", "textbook schedule", "study"],
    [
      { key: "pages", label: "Total Pages to Read", type: "number", defaultValue: 420, min: 1 },
      { key: "read", label: "Pages Already Completed", type: "number", defaultValue: 60, min: 0 },
      { key: "days", label: "Days Until Deadline", type: "number", defaultValue: 18, min: 1 },
      {
        key: "minsPerPage",
        label: "Minutes per Page (Dense Text)",
        type: "number",
        defaultValue: 2.2,
        min: 0.2,
        step: 0.2,
      },
    ],
    (v) => {
      const rem = Math.max(0, getNumberVal(v, "pages", 420) - getNumberVal(v, "read", 60));
      const days = Math.max(1, getNumberVal(v, "days", 18));
      const mpp = Math.max(0.2, getNumberVal(v, "minsPerPage", 2.2));
      const ppd = rem / days;
      return {
        ok: true,
        metrics: [
          { label: "Pages Remaining", value: String(rem) },
          { label: "Daily Target", value: `${Math.ceil(ppd)} pages/day`, tone: "accent" },
          { label: "Daily Time", value: `${Math.round(ppd * mpp)} mins/day` },
          { label: "Total Est. Time", value: `${((rem * mpp) / 60).toFixed(1)} hrs` },
        ],
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "typing-speed-wpm-accuracy",
    "Typing Speed (WPM) & Accuracy Analyzer",
    "Measure Words Per Minute (standard 5-char WPM), character accuracy %, and mistake spots — includes live interactive drill mode.",
    ["typing speed", "wpm", "typing test", "accuracy"],
    [
      {
        key: "prompt",
        label: "Reference Passage",
        type: "textarea",
        rows: 2,
        defaultValue:
          "The quick brown fox jumps over the lazy dog while local browser tools work privately.",
      },
      {
        key: "typed",
        label: "Your Typed Text",
        type: "textarea",
        rows: 2,
        defaultValue:
          "The quick brown fox jumps over the lazy dog while local browser tools work privately.",
      },
      { key: "seconds", label: "Elapsed Seconds", type: "number", defaultValue: 18, min: 1 },
    ],
    (v) => {
      const ref = getStringVal(v, "prompt", "");
      const typed = getStringVal(v, "typed", "");
      const secs = Math.max(1, getNumberVal(v, "seconds", 18));
      let correctChars = 0;
      const len = Math.max(1, Math.max(ref.length, typed.length));
      for (let i = 0; i < Math.min(ref.length, typed.length); i++) {
        if (ref[i] === typed[i]) correctChars++;
      }
      const accuracy = (correctChars / len) * 100;
      const grossWpm = typed.length / 5 / (secs / 60);
      const netWpm = Math.max(0, grossWpm * (accuracy / 100));
      return {
        ok: true,
        metrics: [
          { label: "Net WPM", value: `${Math.round(netWpm)} WPM`, tone: "accent" },
          { label: "Gross WPM", value: `${Math.round(grossWpm)} WPM` },
          {
            label: "Accuracy",
            value: `${accuracy.toFixed(1)}%`,
            tone: accuracy >= 95 ? "accent" : "warn",
          },
        ],
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "multiplication-mental-math-drill",
    "Mental Math Problem & Solution Sheet",
    "Generate reproducible arithmetic practice drills (multiplication, squares, percentages) with answer key CSV/text.",
    ["mental math", "practice sheet", "arithmetic drill", "study"],
    [
      {
        key: "count",
        label: "Number of Questions",
        type: "number",
        defaultValue: 15,
        min: 5,
        max: 50,
      },
      { key: "seed", label: "Drill Seed", type: "number", defaultValue: 101 },
      { key: "showAnswers", label: "Include Answer Key", type: "checkbox", defaultValue: true },
    ],
    (v) => {
      const count = Math.max(5, Math.min(50, Math.round(getNumberVal(v, "count", 15))));
      let s = Math.abs(Math.round(getNumberVal(v, "seed", 101))) || 1;
      const rand = () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
      const qs: string[] = [];
      const ans: string[] = [];
      for (let i = 1; i <= count; i++) {
        const a = Math.floor(rand() * 88) + 12;
        const b = Math.floor(rand() * 24) + 3;
        qs.push(`${i}.  ${a} × ${b} = ______`);
        ans.push(`${i}.  ${a * b}`);
      }
      const text =
        qs.join("\n") +
        (getBoolVal(v, "showAnswers", true) ? `\n\n--- Answer Key ---\n${ans.join("\n")}` : "");
      return { ok: true, outputText: text, outputLabel: "Practice Sheet" };
    },
    SUB_STUDY,
  ),
  msSpec(
    "pomodoro-session-log-csv",
    "Pomodoro Study Log & CSV Exporter",
    "Compute total deep-work focus hours, break balance, and export a formatted study time log CSV.",
    ["pomodoro log", "study log", "csv time tracker", "focus"],
    [
      {
        key: "sessions",
        label: "Subject, FocusMins, Cycles",
        type: "textarea",
        rows: 4,
        defaultValue: "Algorithms, 25, 4\nLinear Algebra, 50, 2\nBiology Reading, 25, 3",
      },
    ],
    (v) => {
      const rows = getStringVal(v, "sessions", "")
        .split(/\r?\n/)
        .filter(Boolean)
        .map((l) => {
          const [subj, mins, cyc] = l.split(",").map((s) => s.trim());
          const m = Math.max(1, Number(mins) || 25);
          const c = Math.max(1, Number(cyc) || 1);
          return { subj: subj || "Study", m, c, totalMin: m * c };
        });
      const grand = rows.reduce((a, b) => a + b.totalMin, 0);
      const csv =
        "subject,minutes_per_cycle,cycles,total_minutes\n" +
        rows.map((r) => `"${r.subj}",${r.m},${r.c},${r.totalMin}`).join("\n");
      return {
        ok: true,
        metrics: [
          {
            label: "Total Focus Time",
            value: `${(grand / 60).toFixed(2)} hrs (${grand} min)`,
            tone: "accent",
          },
          { label: "Total Cycles", value: String(rows.reduce((a, b) => a + b.c, 0)) },
        ],
        download: { filename: "pomodoro-study-log.csv", mimeType: "text/csv", content: csv },
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "thesis-statement-evaluator",
    "Academic Thesis Statement Heuristic Checker",
    "Audit an essay thesis statement for specificity, length, arguable claim connectors, and weak hedging phrases.",
    ["thesis evaluator", "essay writing", "argument", "academic"],
    [
      {
        key: "thesis",
        label: "Draft Thesis Statement",
        type: "textarea",
        rows: 3,
        defaultValue:
          "Although renewable subsidies raise short-term grid costs, accelerated solar deployment lowers municipal energy volatility over a ten-year horizon because storage curves compound.",
      },
    ],
    (v) => {
      const t = getStringVal(v, "thesis", "").trim();
      if (!t) return { ok: false, error: "Enter a thesis statement." };
      const words = t.split(/\s+/).length;
      const hasClaimLogic =
        /\b(because|although|while|since|therefore|consequently|demonstrates|drives)\b/i.test(t);
      const hasHedge = /\b(i think|i believe|in my opinion|maybe|kind of|sort of|a lot)\b/i.test(t);
      const tips: string[] = [];
      if (words < 12)
        tips.push("Expand thesis with specific mechanism/evidence (aim for 18–45 words).");
      if (!hasClaimLogic)
        tips.push(
          "Add causal/contrast connectors (because, although, while) to sharpen the argument.",
        );
      if (hasHedge)
        tips.push(
          "Remove informal hedging ('I think', 'in my opinion') for stronger academic voice.",
        );
      return {
        ok: true,
        metrics: [
          {
            label: "Word Count",
            value: `${words} words`,
            tone: words >= 15 && words <= 55 ? "accent" : "warn",
          },
          {
            label: "Causal Claim Signal",
            value: hasClaimLogic ? "Present" : "Missing",
            tone: hasClaimLogic ? "accent" : "warn",
          },
          {
            label: "Informal Hedging",
            value: hasHedge ? "Detected" : "Clean",
            tone: hasHedge ? "warn" : "accent",
          },
        ],
        steps: tips.length
          ? tips
          : ["Strong, specific, arguable thesis structure with causal reasoning."],
      };
    },
    SUB_STUDY,
  ),
  msSpec(
    "academic-word-list-checker",
    "Academic Vocabulary (AWL) Density Checker",
    "Highlight Coxhead Academic Word List vocabulary usage and lexical variety in essays, abstracts, and papers.",
    ["academic word list", "awl", "essay vocabulary", "lexical diversity"],
    [
      {
        key: "text",
        label: "Essay / Abstract Draft",
        type: "textarea",
        rows: 5,
        defaultValue:
          "Empirical research indicates that consistent methodology and clear theoretical frameworks significantly improve data interpretation across complex policy sectors.",
      },
    ],
    (v) => {
      const words =
        getStringVal(v, "text", "")
          .toLowerCase()
          .match(/[a-z']+/g) ?? [];
      if (words.length === 0) return { ok: false, error: "Enter text to analyze." };
      const hits = new Set<string>();
      let hitCount = 0;
      for (const w of words) {
        if (AWL_SAMPLE.has(w)) {
          hits.add(w);
          hitCount++;
        }
      }
      const uniqueRatio = (new Set(words).size / words.length) * 100;
      return {
        ok: true,
        metrics: [
          { label: "Total Words", value: String(words.length) },
          {
            label: "AWL Hits",
            value: `${hitCount} (${((hitCount / words.length) * 100).toFixed(1)}%)`,
            tone: "accent",
          },
          { label: "Lexical Diversity", value: `${uniqueRatio.toFixed(1)}%` },
        ],
        outputText: hits.size ? Array.from(hits).sort().join(", ") : "No sample AWL terms matched.",
        outputLabel: "Matched Academic Words",
      };
    },
    SUB_STUDY,
  ),
];
