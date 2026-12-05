import type { ToolGuideMap } from "./types";

const STEM_PRIVACY =
  "Study planners, mathematical equations, and physics calculations evaluate strictly inside browser memory without transmitting student inputs or coursework to IJM servers. Hosted deployments load cookie-free analytics and Google Fonts.";

export const STEM_STUDY_MATH_GUIDES: ToolGuideMap = {
  "flashcards-sm2-spaced-repetition": {
    slug: "flashcards-sm2-spaced-repetition",
    summary:
      "Compute SuperMemo SM-2 next review intervals, updated Easiness Factor (`EF`), and retention schedules from repetition count and 0–5 recall quality ratings.",
    whenToUse:
      "Understand or verify Anki-style spaced repetition scheduling math when designing flashcard study routines or tuning deck intervals.",
    steps: [
      "Enter Completed Repetitions (n), Previous Interval (days), Current Easiness Factor (default 2.5), and Recall Quality (0–5).",
      "Inspect updated EF, next scheduled interval in days, and reset logic when recall quality falls below 3.",
    ],
    inputsAndOutputs: [
      "Inputs: Prior reps, interval days, easiness factor, and 0–5 recall score.",
      "Outputs: Next review interval (days), updated EF (floored at 1.3), and 5-step projection.",
    ],
    limitations: [
      "Calculates single-card stateless SM-2 transitions rather than syncing a full persistent flashcard database.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "cornell-notes-builder": {
    slug: "cornell-notes-builder",
    summary:
      "Format lecture topic titles, left-column recall cues, detailed class notes, and bottom synthesis summaries into clean exportable Cornell Notes Markdown.",
    whenToUse:
      "Turn raw lecture scratchpads into structured active-recall study sheets right after class.",
    steps: [
      "Enter Course / Lecture Topic, Cue Questions (one per line), Detailed Notes, and Bottom Summary.",
      "Copy or download the structured Markdown notes.",
    ],
    inputsAndOutputs: [
      "Inputs: Topic header, cue questions list, lecture body notes, and summary.",
      "Output: Organized Cornell Notes Markdown file.",
    ],
    limitations: [
      "Formats user-supplied study prompts structurally without auto-generating questions from transcripts.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "study-hours-weekly-allocator": {
    slug: "study-hours-weekly-allocator",
    summary:
      "Distribute weekly study hours proportionally across enrolled classes weighted by credit load and course difficulty (1–5).",
    whenToUse:
      "Prevent tough STEM or core major courses from getting squeezed out by easy electives during busy midterms.",
    steps: [
      "Enter total Available Study Hours / Week and list classes as `Course, Credits, Difficulty (1-5)`.",
      "Review allocated weekly hours and percentage share per subject.",
    ],
    inputsAndOutputs: [
      "Inputs: Weekly hour budget and `Course, Credits, Difficulty` lines.",
      "Outputs: Per-course weekly hour targets and proportional breakdown table.",
    ],
    limitations: [
      "Static credit x difficulty weighting—bump upcoming exam weeks manually when one midterm approaches.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "college-attendance-calculator": {
    slug: "college-attendance-calculator",
    summary:
      "Calculate your current lecture attendance percentage and find out either how many classes you can miss safely or how many consecutive sessions you must attend to meet a minimum target (such as 75%).",
    whenToUse:
      "Check before taking a sick day or travel day whether attendance stays above university exam-eligibility thresholds.",
    steps: [
      "Enter Classes Attended, Total Classes Held, and Minimum Required (%).",
      "Read current attendance % plus exact Safe Skips Remaining or Consecutive Classes Needed.",
    ],
    inputsAndOutputs: [
      "Inputs: Attended count, total held count, and required % threshold.",
      "Outputs: Current percentage and exact skip-buffer or recovery class count.",
    ],
    limitations: [
      "Treats every upcoming session identically—medical excuses or lab-only attendance rules vary by syllabus.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "gpa-scale-converter": {
    slug: "gpa-scale-converter",
    summary:
      "Convert academic cumulative averages approximately across US 4.0, German 1.0–5.0 Modified Bavarian scale, Indian 10.0 CGPA, Percentage %, and ECTS equivalents.",
    whenToUse:
      "Estimate grade equivalencies cleanly when browsing international master's or exchange admission prerequisites.",
    steps: [
      "Select your Input Scale and enter your Score.",
      "Inspect approximate conversions across all five grading systems.",
    ],
    inputsAndOutputs: [
      "Inputs: Source scale selector and numeric score.",
      "Outputs: Comparative table across US 4.0, German 1.0–5.0, Indian 10.0 CGPA, Percentage, and ECTS grade.",
    ],
    limitations: [
      "Universities and credential agencies (WES, uni-assist) apply institution-specific conversion formulas and strict top/passing cutoffs—treat outputs as planning estimates only.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "course-whatif-grade-matrix": {
    slug: "course-whatif-grade-matrix",
    summary:
      "Compute your exact final course score across every possible final-exam score from 50% to 100% given your pre-final average and syllabus exam weight.",
    whenToUse:
      "See at a glance during finals week what exam score unlocks an A, B, or passing threshold.",
    steps: [
      "Enter Current Grade Before Final (%) and Final Exam Weight (%).",
      "Inspect the complete what-if grade matrix from 50% to 100% plus target grade thresholds.",
    ],
    inputsAndOutputs: [
      "Inputs: Current pre-final average (%) and final exam syllabus weight (%).",
      "Output: Final-score scenario matrix table.",
    ],
    limitations: [
      "Assumes your pre-final grade accurately reflects 100% - Final Weight without ungraded dropped quizzes or curve adjustments.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "weighted-final-exam-breakdown": {
    slug: "weighted-final-exam-breakdown",
    summary:
      "Calculate weighted overall course averages from custom syllabus categories (`Category, Score%, Weight%`) while validating whether syllabus weights sum to 100%.",
    whenToUse:
      "Track mid-semester grades cleanly across homework, lab reports, quizzes, midterms, and participation.",
    steps: [
      "List categories one per line as `Name, Score%, Weight%`.",
      "Review normalized current score, total weight graded so far, and remaining points needed.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line syllabus `Category, Score%, Weight%` rows.",
      "Outputs: Weighted grade metrics and category contribution table.",
    ],
    limitations: [
      "When graded weights sum under 100%, both raw earned points and normalized-to-100% current average are shown cleanly so missing finals aren't misread as zeros.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "multiple-choice-negative-marking": {
    slug: "multiple-choice-negative-marking",
    summary:
      "Simulate total scores on negative-marking competitive exams (JEE, NEET, GATE, UPSC, SAT subjects) from correct, wrong, and unattempted counts with custom positive/penalty marks.",
    whenToUse:
      "Test risk-reward guessing strategies on mock papers and calculate score drop from negative penalties.",
    steps: [
      "Enter Correct Answers, Wrong Answers, Unattempted Questions, Marks per Correct (+), and Penalty per Wrong (-).",
      "Inspect Net Score, Maximum Marks, Gross Positive Marks, Penalty Lost, and Accuracy %.",
    ],
    inputsAndOutputs: [
      "Inputs: Answer counts and positive/negative marking scheme.",
      "Outputs: Net score, percentage score, penalty deducted, and attempt accuracy %.",
    ],
    limitations: [
      "Applies uniform marking across all questions—sections with multi-correct partial credit need scoring per section.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "lab-report-outline-generator": {
    slug: "lab-report-outline-generator",
    summary:
      "Generate a clean IMRAD scientific lab report Markdown scaffold pre-filled with experiment title, testable hypothesis, and Independent/Dependent/Control variables.",
    whenToUse:
      "Bootstrap structured physics, chemistry, or biology lab writeups quickly before filling in trial measurements.",
    steps: [
      "Enter Experiment Title, Hypothesis, and Variables (`Independent / Dependent / Control`).",
      "Copy or download the IMRAD Markdown outline with Apparatus, Data Table, Error Analysis, and References sections.",
    ],
    inputsAndOutputs: [
      "Inputs: Experiment title, hypothesis, and variable definitions.",
      "Output: Ready-to-complete IMRAD Markdown report template.",
    ],
    limitations: [
      "Provides structural headings and table skeletons—always match your instructor's specific lab rubric and citation style.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "pico-research-question-builder": {
    slug: "pico-research-question-builder",
    summary:
      "Structure clinical, nursing, and systematic-review research questions cleanly using the PICO framework (Population, Intervention, Comparison, Outcome) plus starter boolean PubMed query syntax.",
    whenToUse:
      "Clarify literature search criteria before running PubMed, Cochrane, or Google Scholar database queries.",
    steps: [
      "Fill in P (Population/Problem), I (Intervention), C (Comparison), and O (Outcome).",
      "Review the formatted research question sentence and boolean keyword search starter.",
    ],
    inputsAndOutputs: [
      "Inputs: Four PICO text fields.",
      "Outputs: Structured research statement and boolean AND/OR search query template.",
    ],
    limitations: [
      "Constructs literal keyword boolean skeletons—add MeSH terms and synonyms when conducting formal medical systematic reviews.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "smart-goal-planner": {
    slug: "smart-goal-planner",
    summary:
      "Turn broad study or career aims into structured Specific, Measurable, Achievable, Relevant, and Time-bound Markdown action checklists.",
    whenToUse:
      "Break semester goals, thesis milestones, or certification prep targets into concrete weekly deliverables.",
    steps: [
      "Fill in Specific Objective, Measurable Metric, Action Plan / Feasibility, Relevance, and Target Deadline.",
      "Copy or download your formatted SMART Goal plan.",
    ],
    inputsAndOutputs: [
      "Inputs: Five SMART framework fields.",
      "Output: Formatted Markdown goal brief with completion checklist.",
    ],
    limitations: [
      "Organizes your own plan inputs deterministically without external cloud reminders.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "assignment-priority-scorer": {
    slug: "assignment-priority-scorer",
    summary:
      "Rank pending coursework objectively by syllabus grade weight %, days remaining before deadline, and estimated effort hours using a transparent urgency formula.",
    whenToUse:
      "Cut through exam-week overwhelm by ordering deadlines rationally instead of picking easy low-weight busywork first.",
    steps: [
      "Enter tasks one per line as `Task, GradeWeight%, DaysLeft, EstHours`.",
      "Review ranked priority scores and recommended work order.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line `Task, Weight, Days, Hours` entries.",
      "Output: Sorted priority ranking table.",
    ],
    limitations: [
      "Heuristic score favors high-weight, imminent deadlines—check prerequisite task dependencies (such as lab pre-work) separately.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "reading-page-schedule-planner": {
    slug: "reading-page-schedule-planner",
    summary:
      "Calculate exact pages per day and daily reading minutes required to finish textbooks, assigned chapters, or theses cleanly on time.",
    whenToUse:
      "Pace heavy literature reading lists or board-exam textbooks realistically across remaining weeks.",
    steps: [
      "Enter Total Pages to Read, Pages Already Completed, Days Until Deadline, and Minutes per Page.",
      "Inspect remaining pages, daily page quota, and daily study time budget.",
    ],
    inputsAndOutputs: [
      "Inputs: Page counts, days left, and reading speed (min/page).",
      "Outputs: Daily pages target, daily hours/minutes needed, and 7-day buffer suggestion.",
    ],
    limitations: [
      "Assumes steady reading speed across chapters—dense problem-set or proof chapters require extra buffer days.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "typing-speed-wpm-accuracy": {
    slug: "typing-speed-wpm-accuracy",
    summary:
      "Measure Gross WPM (standard 5 characters per word), Net WPM, character accuracy %, and exact mismatch indices between a reference passage and typed input.",
    whenToUse: "Benchmark typing speed and catch habitual keystroke typos cleanly offline.",
    steps: [
      "Enter or keep the Reference Passage, type your attempt in Your Typed Text, and set Elapsed Seconds.",
      "Inspect Gross WPM, Net WPM, character accuracy %, and mismatch report.",
    ],
    inputsAndOutputs: [
      "Inputs: Target text, typed string, and elapsed duration in seconds.",
      "Outputs: Gross/Net WPM metrics, accuracy %, and character mismatch table.",
    ],
    limitations: [
      "Evaluates static submitted text against user-entered Elapsed Seconds cleanly inside deterministic calculations rather than running a hidden keylogger timer.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "multiplication-mental-math-drill": {
    slug: "multiplication-mental-math-drill",
    summary:
      "Generate reproducible arithmetic mental-math drills (2-digit multiplication, squares, and quick percentages) with optional answer keys seeded deterministically.",
    whenToUse:
      "Great for classroom warmups, consulting case-interview prep, or printable parent/tutor worksheets.",
    steps: [
      "Set Number of Questions, Drill Seed, and Include Answer Key toggle.",
      "Generate and copy or download the drill sheet as text/CSV.",
    ],
    inputsAndOutputs: [
      "Inputs: Question count, deterministic numeric seed, and answer-key toggle.",
      "Outputs: Printable problem list and optional answer key.",
    ],
    limitations: [
      "Changing Drill Seed produces fresh deterministic problem sets; identical seeds allow teachers to reprint matching answer keys anytime.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "pomodoro-session-log-csv": {
    slug: "pomodoro-session-log-csv",
    summary:
      "Tally completed Pomodoro deep-work cycles (`Subject, FocusMins, Cycles`), calculate total focus hours plus recommended break minutes, and export a CSV log.",
    whenToUse:
      "Summarize daily study sprints cleanly for personal time-audit spreadsheets without installing tracking software.",
    steps: [
      "List completed sessions as `Subject, FocusMins, Cycles` (one per line).",
      "Inspect total focus hours, cycle counts, and download the formatted study CSV.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line `Subject, FocusMins, Cycles` log.",
      "Outputs: Aggregate focus hours, per-subject breakdown table, and CSV download.",
    ],
    limitations: [
      "Stateless log aggregator—does not run a live countdown clock (use the standalone Pomodoro Timer tool for live bells).",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "thesis-statement-evaluator": {
    slug: "thesis-statement-evaluator",
    summary:
      "Evaluate an essay thesis sentence heuristically for optimal length (15–45 words), arguable causal/contrast connectors (`because`, `although`, `whereas`), and weak hedging phrases.",
    whenToUse:
      "Quick structural self-check on argumentative essay openings before turning in humanities or composition drafts.",
    steps: [
      "Paste your Draft Thesis Statement.",
      "Inspect word count, arguable claim signals, hedged/vague phrase alerts, and revision prompts.",
    ],
    inputsAndOutputs: [
      "Input: Draft thesis sentence or short claim.",
      "Outputs: Word count metrics and deterministic structural rubric checks.",
    ],
    limitations: [
      "Deterministic lexical check rather than semantic essay grading—always verify your claim directly answers your professor's prompt.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "academic-word-list-checker": {
    slug: "academic-word-list-checker",
    summary:
      "Analyze essay or abstract drafts against core Coxhead Academic Word List (AWL) terms to report academic vocabulary count, percentage share, and lexical type-token diversity.",
    whenToUse:
      "Useful for ESL academic writing prep, journal abstract polishing, or checking formal tone balance.",
    steps: [
      "Paste your Essay / Abstract Draft.",
      "Inspect total words, matched academic terms, AWL density %, and top matched vocabulary words.",
    ],
    inputsAndOutputs: [
      "Input: Academic draft text.",
      "Outputs: Word diversity metrics and matched academic vocabulary breakdown.",
    ],
    limitations: [
      "Uses a representative curated Academic Word List core vocabulary set rather than full inflected morphological lemmas.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "exact-fraction-calculator": {
    slug: "exact-fraction-calculator",
    summary:
      "Add, subtract, multiply, and divide integers, improper fractions, and mixed numbers (`1 3/4`) using exact rational GCD reduction without floating-point rounding drift.",
    whenToUse:
      "Handy for carpentry inch-fractions, music-theory ratios, recipe math, and exact algebra homework verification.",
    steps: [
      "Enter Fraction A (e.g., `1 3/4` or `7/8`), pick Operation (`+`, `-`, `*`, `/`), and enter Fraction B.",
      "Inspect exact reduced fraction, mixed-number form, decimal approximation, and step-by-step common-denominator math.",
    ],
    inputsAndOutputs: [
      "Inputs: Two fraction/mixed strings and arithmetic operator.",
      "Outputs: Reduced rational form, mixed number, and decimal value.",
    ],
    limitations: ["Division by zero is blocked cleanly; denominators use safe integer arithmetic."],
    privacyNote: STEM_PRIVACY,
  },
  "ratio-proportion-solver": {
    slug: "ratio-proportion-solver",
    summary:
      "Reduce `A : B` ratios cleanly to lowest integer terms and cross-multiply `A : B = C : D` to solve the missing fourth value `D` alongside percentage split.",
    whenToUse:
      "Fast math for aspect ratios, map scale conversions, concrete/epoxy mix ratios, and cross-multiplication proportions.",
    steps: [
      "Enter numeric values A, B, and C.",
      "Inspect simplified `A:B` integer ratio, solved `D = (B * C) / A`, and percentage share.",
    ],
    inputsAndOutputs: [
      "Inputs: Three numbers A, B, C.",
      "Outputs: Reduced `A:B` ratio, cross-solved `D`, and unit ratio.",
    ],
    limitations: ["Requires non-zero `A` to solve `D` cleanly."],
    privacyNote: STEM_PRIVACY,
  },
  "prime-factorization-gcd-lcm": {
    slug: "prime-factorization-gcd-lcm",
    summary:
      "Compute prime factor decomposition (showing prime exponents), primality check, Greatest Common Divisor (GCD), and Least Common Multiple (LCM) across comma-separated integers.",
    whenToUse:
      "Great for number-theory study, simplifying multi-fraction denominators, and cryptography modulus exercises.",
    steps: [
      "Enter two or more positive integers separated by commas.",
      "Inspect overall GCD, LCM, and per-number prime factorization table.",
    ],
    inputsAndOutputs: [
      "Input: Comma-separated positive integers.",
      "Outputs: Group GCD/LCM metrics and individual prime-factor breakdowns.",
    ],
    limitations: [
      "Trial-division factoring runs instantaneously up to large JavaScript safe integers, whereas giant RSA-scale semiprimes should be avoided.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "modular-arithmetic-inverse": {
    slug: "modular-arithmetic-inverse",
    summary:
      "Compute exact modular exponentiation `a^b mod m` via binary BigInt square-and-multiply and solve modular multiplicative inverse `a^(-1) mod m` using the Extended Euclidean algorithm.",
    whenToUse:
      "Essential for RSA/Diffie-Hellman cryptography homework, discrete math proofs, and hashing period checks.",
    steps: [
      "Enter integer Base `a`, non-negative Exponent `b`, and Modulus `m > 1`.",
      "Inspect `a^b mod m`, `gcd(a, m)`, and `a^(-1) mod m` (when coprime).",
    ],
    inputsAndOutputs: [
      "Inputs: Integer Base, Exponent, and Modulus (> 1).",
      "Outputs: Exact BigInt `a^b mod m`, GCD check, and Extended Euclidean modular inverse.",
    ],
    limitations: [
      "Modular inverse exists strictly when `gcd(a, m) = 1`; non-coprime inputs accurately report No Inverse Exists.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "polynomial-evaluator-derivative": {
    slug: "polynomial-evaluator-derivative",
    summary:
      "Evaluate arbitrary-degree polynomials via Horner's method at any `x`, and generate symbolic first derivative `P'(x)` and indefinite integral strings.",
    whenToUse:
      "Quickly check calculus polynomial differentiation, root-check evaluations, and antiderivative coefficients.",
    steps: [
      "Enter coefficients highest-degree first (e.g., `2, -3, 0, 5` for `2x^3 - 3x^2 + 5`) and target `Evaluate at x =`.",
      "Inspect exact `P(x)`, `P'(x)` value, symbolic derivative expression, and antiderivative `+ C`.",
    ],
    inputsAndOutputs: [
      "Inputs: Comma-separated numeric coefficients and evaluation value `x`.",
      "Outputs: Symbolic polynomial, `P'(x)`, `integral P(x)dx`, and numeric evaluations.",
    ],
    limitations: [
      "Evaluates real univariate polynomials only; enter `0` explicitly for missing intermediate powers.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "complex-number-arithmetic": {
    slug: "complex-number-arithmetic",
    summary:
      "Compute sum, difference, product, exact complex quotient, complex conjugate, magnitude `|z|`, and polar phase angle `theta` for two complex numbers `a+bi` and `c+di`.",
    whenToUse:
      "Useful for AC circuit impedance phasor arithmetic, control-system poles, and linear algebra homework.",
    steps: [
      "Enter real/imaginary parts `a, b` for `z1` and `c, d` for `z2`.",
      "Inspect `z1+z2`, `z1-z2`, `z1*z2`, `z1/z2`, plus magnitude and angle (degrees/radians) of both inputs.",
    ],
    inputsAndOutputs: [
      "Inputs: Four real numbers (`a`, `b`, `c`, `d`).",
      "Outputs: Rectangular and polar coordinates plus all four arithmetic operations.",
    ],
    limitations: ["Division flags `z2 = 0 + 0i` cleanly as undefined."],
    privacyNote: STEM_PRIVACY,
  },
  "vector-2d-3d-operations": {
    slug: "vector-2d-3d-operations",
    summary:
      "Compute magnitudes `|u|` and `|v|`, normalized unit vectors, dot product `u · v`, cross product `u x v`, and angle `theta` between two 3D vectors.",
    whenToUse:
      "Handy for physics torque/work problems, 3D graphics surface normals, and multivariable calculus checks.",
    steps: [
      "Enter comma-separated `x, y, z` components for Vector u and Vector v (use `z = 0` for 2D vectors).",
      "Inspect dot product, 3D cross product, angle in degrees/radians, and orthogonal/parallel checks.",
    ],
    inputsAndOutputs: [
      "Inputs: Two 3-component coordinate strings.",
      "Outputs: Magnitudes, unit vectors, dot product, cross product vector, and angle.",
    ],
    limitations: ["Angle is undefined if either vector is the zero vector `(0, 0, 0)`."],
    privacyNote: STEM_PRIVACY,
  },
  "triangle-sss-sas-asa-solver": {
    slug: "triangle-sss-sas-asa-solver",
    summary:
      "Solve all three internal angles (Law of Cosines), perimeter, Heron's area, inradius, circumradius, and acute/right/obtuse classification from side lengths `a, b, c`.",
    whenToUse:
      "Verify land-lot dimensions, truss gusset angles, and geometry homework triangles cleanly.",
    steps: [
      "Enter Side `a`, Side `b`, and Side `c`.",
      "Inspect triangle-inequality validation, all three angles (degrees), area, inradius, and circumradius.",
    ],
    inputsAndOutputs: [
      "Inputs: Three positive side lengths.",
      "Outputs: Valid triangle verdict, Angles A/B/C, Area, Perimeter, and Radii metrics.",
    ],
    limitations: [
      "Solves Side-Side-Side (SSS) triangles and rejects inputs violating triangle inequality (`a + b <= c`) cleanly.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "circle-sphere-cone-cylinder-mensuration": {
    slug: "circle-sphere-cone-cylinder-mensuration",
    summary:
      "Compute circumference, area, surface area, lateral area, and exact volume for Circles, Spheres, Cylinders, and Right Circular Cones from radius `r` and height `h`.",
    whenToUse:
      "Quick mensuration check for tank volumes, pipe capacities, packaging geometry, and math review.",
    steps: [
      "Choose Shape (Circle, Sphere, Cylinder, or Cone) and enter Radius `r` (plus Height `h` for Cylinder/Cone).",
      "Inspect surface area, cross-sectional area, slant height (for Cone), and volume metrics.",
    ],
    inputsAndOutputs: [
      "Inputs: Shape selector, positive radius, and optional height.",
      "Outputs: Exact decimal geometry formulas evaluated using `Math.PI`.",
    ],
    limitations: [
      "Uses consistent user length units throughout (`units`, `units^2`, `units^3`); right circular geometry assumed.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "polygon-shoelace-area": {
    slug: "polygon-shoelace-area",
    summary:
      "Compute exact enclosed area, total perimeter, and geometric centroid `(Cx, Cy)` for any simple non-self-intersecting 2D polygon using Gauss's Shoelace formula.",
    whenToUse:
      "Ideal for survey plot areas, CAD polygon measurements, and computational geometry exercises.",
    steps: [
      "Enter ordered perimeter vertices `x, y` (one coordinate pair per line, >=3 points).",
      "Inspect exact Shoelace Area, Perimeter, Centroid coordinates, and signed winding orientation (CW vs CCW).",
    ],
    inputsAndOutputs: [
      "Input: Ordered 2D `(x, y)` vertex list.",
      "Outputs: Enclosed area, perimeter, centroid, and vertex count.",
    ],
    limitations: [
      "Assumes vertices trace a simple non-self-intersecting boundary in perimeter order—bowtie/crossed edges yield net signed area differences.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "coordinate-distance-midpoint-slope": {
    slug: "coordinate-distance-midpoint-slope",
    summary:
      "Calculate Euclidean distance, midpoint `(xm, ym)`, slope `m`, line equation `y = mx + b`, and perpendicular bisector equation between two 2D points.",
    whenToUse: "Check analytic geometry homework or game-engine 2D vector distances rapidly.",
    steps: [
      "Enter `x1, y1` and `x2, y2`.",
      "Inspect Distance, Midpoint, Slope, Line Equation, and Perpendicular Bisector cleanly.",
    ],
    inputsAndOutputs: [
      "Inputs: Two Cartesian points.",
      "Outputs: Distance, Midpoint coordinates, Slope/Intercept, and Bisector equation.",
    ],
    limitations: [
      "Handles vertical lines (`x1 = x2`) cleanly by reporting Undefined slope (`x = x1`) instead of `Infinity` glitches.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "pythagorean-theorem-solver": {
    slug: "pythagorean-theorem-solver",
    summary:
      "Solve the missing hypotenuse or missing leg of a right triangle alongside acute angles, triangle perimeter, and area.",
    whenToUse: "Quick trigonometry and carpentry stair/rafter square-cut checks.",
    steps: [
      "Choose whether to Solve For Hypotenuse `c` or Leg `b`.",
      "Enter known side lengths and read the solved side, angles, perimeter, and area.",
    ],
    inputsAndOutputs: [
      "Inputs: Solve mode selector and two positive side lengths.",
      "Outputs: Missing side length, acute angles (deg), area, and perimeter.",
    ],
    limitations: ["When solving for Leg `b`, entered Hypotenuse `c` must strictly exceed Leg `a`."],
    privacyNote: STEM_PRIVACY,
  },
  "logarithm-exponential-solver": {
    slug: "logarithm-exponential-solver",
    summary:
      "Evaluate custom-base logarithm `log_b(x)` via `ln(x)/ln(b)` alongside natural `ln(x)`, base-10 `log10(x)`, binary `log2(x)`, and exponential anti-log checks.",
    whenToUse:
      "Helpful for algorithm Big-O log calculations, decibel/pH checks, and precalculus worksheets.",
    steps: [
      "Enter valid Base (`b > 0, b != 1`) and positive Argument (`x > 0`).",
      "Inspect exact custom-base result plus `ln`, `log10`, `log2`, and step-by-step change-of-base identity.",
    ],
    inputsAndOutputs: [
      "Inputs: Numeric base `b` and positive argument `x`.",
      "Outputs: `log_b(x)`, natural/common/binary logs, and inverse exponent check.",
    ],
    limitations: [
      "Restricted cleanly to real positive domain (`x > 0`, `b > 0`, `b != 1`); complex logarithms of negative numbers are excluded.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "arithmetic-geometric-sequences": {
    slug: "arithmetic-geometric-sequences",
    summary:
      "Compute the `n`-th term `a_n`, partial sum `S_n`, convergent infinite geometric sum `S_inf` (`|r| < 1`), and first sequence terms for Arithmetic or Geometric progressions.",
    whenToUse:
      "Useful for discrete math series verification, loan/annuity series intuition, and recurrence checks.",
    steps: [
      "Pick Arithmetic (AP) or Geometric (GP) Progression Type.",
      "Enter First Term `a1`, Common Difference/Ratio, and Number of Terms `n`.",
      "Inspect `a_n`, `S_n`, infinite series convergence check, and term preview.",
    ],
    inputsAndOutputs: [
      "Inputs: AP/GP selector, `a1`, difference/ratio, and term index `n`.",
      "Outputs: `a_n`, partial sum `S_n`, optional `S_inf`, and first-terms list.",
    ],
    limitations: [
      "Large exponential ratios with big `n` can overflow standard IEEE-754 float64 cleanly above `1e308`.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "permutations-combinations-bigint": {
    slug: "permutations-combinations-bigint",
    summary:
      "Compute exact arbitrary-precision factorials (`n!`), permutations (`nPr`), and combinations (`nCr`, with and without repetition) using native `BigInt` with zero float rounding error.",
    whenToUse:
      "Solve combinatorics probability problems (`52 choose 5` poker hands, lottery odds, committee counts) past standard 53-bit integer precision limits.",
    steps: [
      "Enter Total Items `n` and Chosen Items `r` (`0 <= r <= n`).",
      "Inspect exact BigInt `nCr`, `nPr`, `n!` (within display caps), and repetition variants.",
    ],
    inputsAndOutputs: [
      "Inputs: Non-negative integers `n` and `r`.",
      "Outputs: Exact arbitrary-precision BigInt integer strings for `nCr`, `nPr`, and `n!`.",
    ],
    limitations: [
      "Capped safely at reasonable `n` bounds (e.g., `<= 200`) to avoid multi-megabyte factorial string stalls.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "binomial-expansion-pascals": {
    slug: "binomial-expansion-pascals",
    summary:
      "Expand `(x + y)^n` algebraically for any integer exponent `n` from `0` to `15` and output the complete Pascal's Triangle coefficient row.",
    whenToUse:
      "Handy for precalculus binomial theorem checks and symmetric probability distribution coefficient lookups.",
    steps: [
      "Enter integer Exponent `n` (`0–15`).",
      "Copy the expanded polynomial expression and inspect the `(n choose k)` coefficient table.",
    ],
    inputsAndOutputs: [
      "Input: Integer exponent `0..15`.",
      "Outputs: Expanded algebraic string and Pascal's Triangle coefficient table.",
    ],
    limitations: ["Capped at `n = 15` to keep algebraic terms crisp and readable."],
    privacyNote: STEM_PRIVACY,
  },
  "matrix-3x3-solver-trace": {
    slug: "matrix-3x3-solver-trace",
    summary:
      "Compute exact 3x3 determinant (`det`), trace (`a11+a22+a33`), transpose, cofactor/adjugate, and inverse matrix `A^(-1)`.",
    whenToUse:
      "Verify 3D linear transformations, computer-graphics rotation matrices, and Linear Algebra homework.",
    steps: [
      "Enter 3 rows of 3 numbers each (comma or space separated).",
      "Inspect Determinant, Trace, Invertibility check, Transpose, and Inverse Matrix.",
    ],
    inputsAndOutputs: [
      "Input: 3x3 numeric matrix text.",
      "Outputs: Determinant, trace, transpose matrix, and inverse matrix (when `det != 0`).",
    ],
    limitations: [
      "Strictly fixed to 3x3 square matrices (use Matrix Operations Calculator for variable dimensions); singular matrices (`|det| < 1e-12`) cleanly report non-invertible.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "linear-system-3x3-gaussian": {
    slug: "linear-system-3x3-gaussian",
    summary:
      "Solve 3-equation linear systems (`a1*x + b1*y + c1*z = d1`) using partial-pivot Gaussian elimination with back-substitution and residual check.",
    whenToUse:
      "Quickly solve Kirchhoff loop currents, statics equilibrium equations, or 3-variable algebra problems.",
    steps: [
      "Enter 3 rows of 4 numbers `[a b c d]` representing each equation's coefficients and right-hand side.",
      "Inspect solved `(x, y, z)` vector plus max equation residual verification.",
    ],
    inputsAndOutputs: [
      "Input: 3x4 augmented matrix rows.",
      "Outputs: Unique `(x, y, z)` solution or singular/dependent system notice.",
    ],
    limitations: [
      "Reports singular/dependent or inconsistent systems clearly rather than emitting parametric free-variable families.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "numerical-derivative-calculator": {
    slug: "numerical-derivative-calculator",
    summary:
      "Evaluate safe math expressions `f(x)`, estimate first derivative `f'(x)` and second derivative `f''(x)` via central finite differences, and compute the tangent line equation at `x`.",
    whenToUse:
      "Double-check calculus slope homework or inspect rate-of-change tangent lines locally without CAS software.",
    steps: [
      "Enter a JavaScript/math expression in `x` (such as `x^3 - 4*x + sin(x)`) and evaluation point `x =`.",
      "Inspect `f(x)`, central-difference `f'(x)`, `f''(x)`, and tangent line `y = mx + b`.",
    ],
    inputsAndOutputs: [
      "Inputs: Safe arithmetic/trig expression `f(x)` and numeric point `x`.",
      "Outputs: Evaluated `f(x)`, `f'(x)`, `f''(x)`, and tangent line equation.",
    ],
    limitations: [
      "Uses central finite differences (`h ~ 1e-5`) rather than symbolic algebraic differentiation, so near sharp kinks or vertical asymptotes (`|x|`, `tan(pi/2)`) finite differences approximate slopes numerically.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "numerical-integration-simpson": {
    slug: "numerical-integration-simpson",
    summary:
      "Approximate definite integrals over `[a, b]` numerically using Composite Simpson's 1/3 Rule alongside Trapezoidal Rule comparison.",
    whenToUse:
      "Evaluate tricky definite integrals (like Gaussian bells or non-elementary curves) and verify hand-computed integrals quickly.",
    steps: [
      "Enter Integrand `f(x)`, Lower Limit `a`, Upper Limit `b`, and even Subintervals (e.g., `200`).",
      "Compare Simpson's 1/3 estimate, Trapezoidal estimate, and their numerical delta.",
    ],
    inputsAndOutputs: [
      "Inputs: Math expression `f(x)`, bounds `a, b`, and subinterval count.",
      "Outputs: Simpson integral, Trapezoidal integral, and convergence difference.",
    ],
    limitations: [
      "Integrals across singularities (`1/x` across `0`) or rapid oscillations exceed simple fixed-grid Simpson quadrature accuracy—increase even subintervals or split intervals around discontinuities.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "taylor-maclaurin-series": {
    slug: "taylor-maclaurin-series",
    summary:
      "Compare exact `sin(x)`, `cos(x)`, `e^x`, and `ln(1+x)` function values against `N`-term Maclaurin polynomial partial sums and truncation error at any `x`.",
    whenToUse:
      "Visualize Taylor convergence behavior for Calculus II or numerical analysis coursework.",
    steps: [
      "Select Function (`sin(x)`, `cos(x)`, `e^x`, `ln(1+x)`), enter radians `x`, and set Terms `N` (1–12).",
      "Inspect term-by-term polynomial expansion, exact vs approximate value, and absolute remainder error.",
    ],
    inputsAndOutputs: [
      "Inputs: Function choice, radian input `x`, and term count `N`.",
      "Outputs: Exact value, `N`-term approximation, remainder error, and step convergence table.",
    ],
    limitations: [
      "`ln(1+x)` Maclaurin series converges strictly only on `(-1, 1]`—evaluating outside its radius of convergence shows expected divergence accurately.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "polar-cartesian-spherical-converter": {
    slug: "polar-cartesian-spherical-converter",
    summary:
      "Convert 2D/3D Cartesian coordinates `(x, y, z)` into 2D Polar `(r, theta)`, Cylindrical `(r, theta, z)`, and 3D Physics/ISO Spherical `(rho, theta_azimuth, phi_polar)` coordinates.",
    whenToUse:
      "Verify multivariable calculus coordinate transforms and robotics/antenna angular vectors cleanly.",
    steps: [
      "Enter Cartesian `x`, `y`, and optional `z`.",
      "Inspect 2D Polar radius/angle plus 3D Spherical `rho`, azimuth `theta`, and polar colatitude `phi` in degrees & radians.",
    ],
    inputsAndOutputs: [
      "Inputs: Numeric `x, y` (and optional `z`).",
      "Outputs: Polar, Cylindrical, and Physics-convention Spherical coordinates.",
    ],
    limitations: [
      "Follows physics/ISO 80000-2 spherical convention (`phi` = polar angle from `+Z` axis, `theta` = azimuth in XY plane)—swap symbol labels if your textbook flips `theta` and `phi`.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "unit-circle-trig-exact": {
    slug: "unit-circle-trig-exact",
    summary:
      "Evaluate all six trigonometric functions (`sin`, `cos`, `tan`, `csc`, `sec`, `cot`), quadrant location, reference angle, and simplified `pi`-fraction radian form for any degree angle.",
    whenToUse:
      "Quick trigonometry lookup for homework, shader math, and exact `0/30/45/60/90` degree identity checks.",
    steps: [
      "Enter any signed Angle in Degrees.",
      "Inspect quadrant, exact radian multiple, `(cos, sin)` coordinates, and all six trig values.",
    ],
    inputsAndOutputs: [
      "Input: Angle in degrees.",
      "Outputs: Six trig ratios, normalized `[0, 360)` angle, quadrant, and reference angle.",
    ],
    limitations: [
      "Asymptotic values (such as `tan(90°)` or `csc(0°)`) display Undefined cleanly rather than giant float reciprocals (`1.63e16`).",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "sig-figs-scientific-notation": {
    slug: "sig-figs-scientific-notation",
    summary:
      "Count significant figures in numeric strings using chemistry/physics lab rules (handling leading/trailing zeros and decimal points) and round to `N` target sig figs and scientific notation.",
    whenToUse:
      "Verify lab-report significant digits before turning in general chemistry or physics problem sets.",
    steps: [
      "Enter a Number String (e.g., `0.004520` or `1200.`) and desired Round To N Sig Figs.",
      "Inspect counted sig figs, rounded output, normalized scientific notation, and engineering notation.",
    ],
    inputsAndOutputs: [
      "Inputs: Numeric string and target sig-fig integer.",
      "Outputs: Exact sig-fig count, rounded decimal, and `a x 10^b` scientific notation.",
    ],
    limitations: [
      "Trailing zeros in bare integers without a decimal point (e.g., `1200`) are conservatively treated as non-significant placeholders per standard textbook rules.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "percent-error-change-calculator": {
    slug: "percent-error-change-calculator",
    summary:
      "Calculate Absolute Error, Signed Relative Error, Experimental Percent Error (`|Measured - Accepted| / |Accepted| * 100%`), and symmetric Percent Difference.",
    whenToUse:
      "Compute lab accuracy metrics immediately when writing chemistry/physics lab discussion sections.",
    steps: [
      "Enter Measured / Experimental Value and Accepted / Theoretical Value.",
      "Read Absolute Error, Signed Bias, Percent Error %, and Symmetric Percent Difference %.",
    ],
    inputsAndOutputs: [
      "Inputs: Experimental measurement and accepted reference value.",
      "Outputs: Error magnitude, signed deviation, percent error %, and symmetric % difference.",
    ],
    limitations: [
      "Percent Error is undefined when Accepted Theoretical Value equals `0` (symmetric difference handles non-zero averages cleanly).",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "programmer-bitwise-calculator": {
    slug: "programmer-bitwise-calculator",
    summary:
      "Execute 64-bit signed/unsigned `BigInt` bitwise operations (`AND`, `OR`, `XOR`, `NOT`, `<<`, `>>`) on decimal, `0x` hex, or `0b` binary inputs.",
    whenToUse:
      "Verify bitmasks, feature flag hex constants, protocol headers, and shift offsets accurately without 32-bit JS signed truncation bugs.",
    steps: [
      "Enter Operand A (`decimal`, `0xHEX`, or `0bBIN`), pick a Bitwise Operator, and enter Operand B / Shift count.",
      "Inspect exact result simultaneously across Binary, Octal, Decimal, and Hexadecimal.",
    ],
    inputsAndOutputs: [
      "Inputs: Operand A, bitwise operator, and Operand B.",
      "Outputs: Exact masked 64-bit result in Binary, Octal, Decimal, and Hex.",
    ],
    limitations: [
      "Wraps cleanly to 64-bit two's complement range (`BigInt.asUintN(64, ...)`), matching standard 64-bit CPU registers.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "set-theory-venn-calculator": {
    slug: "set-theory-venn-calculator",
    summary:
      "Compute discrete set Union (`A U B`), Intersection (`A n B`), Set Differences (`A \\ B`, `B \\ A`), Symmetric Difference (`A delta B`), subset checks, and Cartesian product size.",
    whenToUse:
      "Verify discrete math set identities or inspect overlap between small categorical item sets.",
    steps: [
      "Enter comma-separated elements for Set A and Set B.",
      "Inspect all five set-operation outputs, cardinality metrics, and subset/disjoint flags.",
    ],
    inputsAndOutputs: [
      "Inputs: Two comma-separated element sets.",
      "Outputs: Union, Intersection, Differences, Symmetric Difference, and `|A x B|` count.",
    ],
    limitations: [
      "Compares trimmed string tokens case-sensitively and automatically deduplicates repeated entries within Set A and Set B.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "boolean-truth-table-generator": {
    slug: "boolean-truth-table-generator",
    summary:
      "Evaluate propositional logic expressions using variables `A–D` and operators `&`, `|`, `!`, `^`, `->` across all `2^n` input rows and detect Tautologies, Contradictions, or Contingencies.",
    whenToUse:
      "Verify De Morgan identities, digital-gate equivalence, or discrete logic homework proofs cleanly.",
    steps: [
      "Enter a propositional Expression (e.g., `(A & B) -> (A | C)`).",
      "Inspect the generated truth table, Tautology/Contradiction classification, and true-minterm count.",
    ],
    inputsAndOutputs: [
      "Input: Propositional logic expression (`A–D`, `&`, `|`, `!`, `^`, `->`).",
      "Outputs: Complete `2^n` truth table and logical classification.",
    ],
    limitations: [
      "Uses a safe recursive-descent boolean parser limited to variables `A–D` (no arbitrary code `eval`), avoiding injection risks cleanly.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "graph-adjacency-degree-analyzer": {
    slug: "graph-adjacency-degree-analyzer",
    summary:
      "Analyze undirected graph edge lists (`u - v` per line) via BFS traversal to report vertex count, edge count, degree sequence, connected components, edge density, and Eulerian path/circuit eligibility.",
    whenToUse:
      "Check graph-theory homework problems or small network topology connectivity properties instantly.",
    steps: [
      "List undirected edges as `u - v` (one edge per line).",
      "Inspect vertex degree table, BFS component count, density, and Eulerian circuit/path criteria.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line undirected edge list.",
      "Outputs: Graph summary metrics and sorted per-vertex degree table.",
    ],
    limitations: [
      "Treats edges as undirected and simple for density metrics; directed graphs or weighted shortest paths (Dijkstra) require directed-graph solvers.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "fibonacci-lucas-sequence-bigint": {
    slug: "fibonacci-lucas-sequence-bigint",
    summary:
      "Generate exact arbitrary-precision `BigInt` Fibonacci `F(n)` and Lucas `L(n)` terms up to `n = 300` while tracking ratio convergence toward the Golden Ratio `phi`.",
    whenToUse:
      "Inspect huge exact Fibonacci integers well past JavaScript's `Number.MAX_SAFE_INTEGER` (where float64 breaks at `F(79)`).",
    steps: [
      "Enter target integer index `n` (`1–300`).",
      "Inspect exact `F(n)`, `L(n)`, digit length, `F(n)/F(n-1)` ratio delta to `phi`, and sequence list.",
    ],
    inputsAndOutputs: [
      "Input: Index integer `1..300`.",
      "Outputs: Exact `BigInt` strings for `F(n)` and `L(n)` plus trailing terms table.",
    ],
    limitations: [
      "Capped at `n = 300` so multi-hundred-digit sequence tables render instantaneously.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "kinematics-suvat-solver": {
    slug: "kinematics-suvat-solver",
    summary:
      "Solve constant-acceleration 1D kinematics equations (`v = u + at`, `s = ut + 1/2 a t^2`, `v^2 = u^2 + 2as`) from initial velocity `u`, acceleration `a`, and time `t`.",
    whenToUse: "Verify high-school and introductory college physics 1D motion problems cleanly.",
    steps: [
      "Enter Initial Velocity `u` (m/s), Acceleration `a` (m/s^2), and Time `t` (s).",
      "Inspect Final Velocity `v`, Displacement `s`, Average Velocity, and velocity squared identity check.",
    ],
    inputsAndOutputs: [
      "Inputs: `u`, `a`, and `t` in SI metric units.",
      "Outputs: Final velocity `v`, displacement `s`, average speed, and equation trace.",
    ],
    limitations: [
      "Assumes strictly constant linear acceleration in vacuum/ideal conditions (ignores aerodynamic drag).",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "projectile-motion-trajectory": {
    slug: "projectile-motion-trajectory",
    summary:
      "Compute time of flight, horizontal range, maximum apex height, apex time, and impact velocity vector for angled 2D launches from initial elevation `h0`.",
    whenToUse:
      "Verify physics projectile ballistics problems, including asymmetric cliff launches (`h0 > 0`).",
    steps: [
      "Enter Launch Speed `v0` (m/s), Launch Angle `theta` (deg), Initial Height `h0` (m), and Gravity `g` (m/s^2).",
      "Inspect Time of Flight, Max Height, Horizontal Range, and Impact Speed/Angle.",
    ],
    inputsAndOutputs: [
      "Inputs: Launch speed, elevation angle, initial height, and gravitational constant.",
      "Outputs: Flight duration, apex height, horizontal range, and impact velocity breakdown.",
    ],
    limitations: [
      "Ideal parabolic vacuum physics—excludes air resistance, wind, Magnus spin lift, and Earth curvature.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "newtons-second-law-friction": {
    slug: "newtons-second-law-friction",
    summary:
      "Decompose gravity along an inclined ramp (`m*g*sin(theta)`), normal force (`m*g*cos(theta)`), kinetic friction (`mu_k * N`), and net downhill acceleration.",
    whenToUse: "Quickly solve classical mechanics ramp-and-friction free-body diagram exercises.",
    steps: [
      "Enter Mass `m` (kg), Ramp Angle `theta` (deg), and Kinetic Friction Coefficient `mu_k`.",
      "Inspect Normal Force, Parallel Weight, Kinetic Friction Force, and Net Acceleration (`m/s^2`).",
    ],
    inputsAndOutputs: [
      "Inputs: Object mass, ramp slope degrees, and kinetic friction coefficient.",
      "Outputs: Free-body force components (Newtons) and downhill motion status.",
    ],
    limitations: [
      "When friction force meets or exceeds parallel downhill gravity, net downhill acceleration from rest clamps at `0 m/s^2`.",
    ],
    privacyNote: STEM_PRIVACY,
  },
  "work-kinetic-potential-energy": {
    slug: "work-kinetic-potential-energy",
    summary:
      "Calculate translational kinetic energy (`1/2 m v^2`), gravitational potential energy (`mgh`), elastic spring energy (`1/2 k x^2`), total mechanical energy, and Earth escape velocity check.",
    whenToUse:
      "Check conservation-of-energy mechanics homework or spring compression energy totals quickly.",
    steps: [
      "Enter Mass `m` (kg), Speed `v` (m/s), Height `h` (m), Spring Constant `k` (N/m), and Compression `x` (m).",
      "Inspect each mechanical energy component in Joules and total combined energy.",
    ],
    inputsAndOutputs: [
      "Inputs: Mass, velocity, height, spring stiffness, and displacement.",
      "Outputs: Kinetic, gravitational potential, spring potential, and total energy (Joules).",
    ],
    limitations: [
      "Uses standard `g = 9.80665 m/s^2` near Earth's surface and Hookean linear spring assumptions within elastic limits.",
    ],
    privacyNote: STEM_PRIVACY,
  },
};
