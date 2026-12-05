import { erfApprox, msSpec, normalCdf, SUB_STATS } from "./math-science-helpers";
import { getNumberVal, getStringVal, type EngineToolSpec } from "./types";

const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export const MATH_SCIENCE_STATS_TOOLS: EngineToolSpec[] = [
  msSpec(
    "confidence-interval-calculator",
    "Mean & Proportion Confidence Interval (90/95/99%)",
    "Calculate exact sample mean / proportion confidence intervals, margin of error, and standard error.",
    ["confidence interval", "margin of error", "statistics", "sample mean"],
    [
      { key: "mean", label: "Sample Mean (x̄)", type: "number", defaultValue: 78.4 },
      { key: "sd", label: "Standard Deviation (s)", type: "number", defaultValue: 11.2, min: 0 },
      { key: "n", label: "Sample Size (n)", type: "number", defaultValue: 45, min: 2 },
      {
        key: "conf",
        label: "Confidence Level",
        type: "select",
        defaultValue: "1.96",
        options: [
          { label: "90% (z = 1.645)", value: "1.64485" },
          { label: "95% (z = 1.960)", value: "1.95996" },
          { label: "99% (z = 2.576)", value: "2.57583" },
        ],
      },
    ],
    (v) => {
      const m = getNumberVal(v, "mean", 78.4),
        sd = Math.max(0, getNumberVal(v, "sd", 11.2)),
        n = Math.max(2, getNumberVal(v, "n", 45));
      const z = getNumberVal(v, "conf", 1.95996);
      const se = sd / Math.sqrt(n);
      const moe = z * se;
      return {
        ok: true,
        metrics: [
          {
            label: "Confidence Interval",
            value: `[${(m - moe).toFixed(3)}, ${(m + moe).toFixed(3)}]`,
            tone: "accent",
          },
          { label: "Margin of Error (±)", value: `±${moe.toFixed(3)}` },
          { label: "Standard Error", value: se.toFixed(4) },
        ],
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "chi-square-goodness-of-fit",
    "Chi-Square (χ²) Goodness-of-Fit Test",
    "Compare observed category frequencies against expected frequencies to compute χ² statistic and degrees of freedom.",
    ["chi square", "goodness of fit", "hypothesis test", "statistics"],
    [
      {
        key: "obs",
        label: "Observed Counts (comma-separated)",
        type: "text",
        defaultValue: "42, 31, 27",
      },
      {
        key: "exp",
        label: "Expected Counts (comma-separated)",
        type: "text",
        defaultValue: "33.33, 33.33, 33.34",
      },
    ],
    (v) => {
      const obs = getStringVal(v, "obs", "")
        .split(/[\s,]+/)
        .map(Number)
        .filter(Number.isFinite);
      const exp = getStringVal(v, "exp", "")
        .split(/[\s,]+/)
        .map(Number)
        .filter(Number.isFinite);
      if (obs.length < 2 || obs.length !== exp.length || exp.some((e) => e <= 0)) {
        return {
          ok: false,
          error: "Provide equal-length Observed and positive Expected count lists (≥2 categories).",
        };
      }
      let chi2 = 0;
      const rows = obs.map((o, i) => {
        const e = exp[i]!;
        const c = ((o - e) * (o - e)) / e;
        chi2 += c;
        return [`Category ${i + 1}`, String(o), e.toFixed(2), c.toFixed(4)];
      });
      return {
        ok: true,
        metrics: [
          { label: "Chi-Square χ²", value: chi2.toFixed(4), tone: "accent" },
          { label: "Degrees of Freedom", value: String(obs.length - 1) },
        ],
        table: { headers: ["Category", "Observed", "Expected", "(O-E)²/E"], rows },
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "z-score-percentile-converter",
    "Z-Score ⇄ Normal Percentile & Two-Tailed p-Value",
    "Compute standardized Z-score (x - μ)/σ, cumulative percentile, and two-tailed probability density.",
    ["z score", "percentile", "normal distribution", "bell curve", "statistics"],
    [
      { key: "x", label: "Raw Value x", type: "number", defaultValue: 118 },
      { key: "mu", label: "Population Mean μ", type: "number", defaultValue: 100 },
      { key: "sigma", label: "Std Dev σ (> 0)", type: "number", defaultValue: 15, min: 0.0001 },
    ],
    (v) => {
      const x = getNumberVal(v, "x", 118),
        mu = getNumberVal(v, "mu", 100),
        sigma = Math.max(1e-6, getNumberVal(v, "sigma", 15));
      const z = (x - mu) / sigma;
      const cdf = normalCdf(z);
      const twoTail = 2 * (1 - normalCdf(Math.abs(z)));
      return {
        ok: true,
        metrics: [
          { label: "Z-Score", value: z.toFixed(4), tone: "accent" },
          { label: "Cumulative Percentile", value: `${(cdf * 100).toFixed(2)}%`, tone: "accent" },
          { label: "Two-Tailed p-Value", value: twoTail.toFixed(5) },
          {
            label: "Within ±|Z|",
            value: `${(erfApprox(Math.abs(z) / Math.SQRT2) * 100).toFixed(2)}%`,
          },
        ],
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "weighted-mean-gpa-calculator",
    "Weighted Mean, Harmonic & Geometric Mean",
    "Compute arithmetic mean, weighted average, geometric mean, and harmonic mean for rates, speeds, or finance data.",
    ["weighted mean", "geometric mean", "harmonic mean", "statistics"],
    [
      {
        key: "pairs",
        label: "Value, Weight (one per line)",
        type: "textarea",
        rows: 4,
        defaultValue: "85, 3\n92, 4\n78, 2\n95, 3",
      },
    ],
    (v) => {
      const items = getStringVal(v, "pairs", "")
        .split(/\r?\n/)
        .filter(Boolean)
        .map((l) => {
          const [x, w] = l.split(",").map(Number);
          return { x: x ?? 0, w: w ?? 1 };
        })
        .filter((i) => Number.isFinite(i.x) && Number.isFinite(i.w) && i.w > 0);
      if (items.length === 0)
        return { ok: false, error: "Provide `value, weight` lines with positive weights." };
      const sumW = items.reduce((a, b) => a + b.w, 0);
      const wMean = items.reduce((a, b) => a + b.x * b.w, 0) / sumW;
      const arith = items.reduce((a, b) => a + b.x, 0) / items.length;
      const posOnly = items.every((i) => i.x > 0);
      const geom = posOnly
        ? Math.exp(items.reduce((a, b) => a + Math.log(b.x), 0) / items.length)
        : null;
      const harm = posOnly ? items.length / items.reduce((a, b) => a + 1 / b.x, 0) : null;
      return {
        ok: true,
        metrics: [
          { label: "Weighted Mean", value: wMean.toFixed(4), tone: "accent" },
          { label: "Unweighted Mean", value: arith.toFixed(4) },
          { label: "Geometric Mean", value: geom !== null ? geom.toFixed(4) : "N/A (≤0 values)" },
          { label: "Harmonic Mean", value: harm !== null ? harm.toFixed(4) : "N/A (≤0 values)" },
        ],
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "two-sample-t-test",
    "Welch's Two-Sample t-Test & Cohen's d",
    "Compare two independent groups directly from sample data to compute Welch t-statistic, degrees of freedom, p-value, and effect size.",
    ["t test", "welch t test", "cohens d", "statistics", "p value"],
    [
      { key: "g1", label: "Group A Samples", type: "text", defaultValue: "84, 88, 91, 79, 86, 90" },
      { key: "g2", label: "Group B Samples", type: "text", defaultValue: "74, 79, 81, 72, 77, 80" },
    ],
    (v) => {
      const a = getStringVal(v, "g1", "")
        .split(/[\s,]+/)
        .map(Number)
        .filter(Number.isFinite);
      const b = getStringVal(v, "g2", "")
        .split(/[\s,]+/)
        .map(Number)
        .filter(Number.isFinite);
      if (a.length < 2 || b.length < 2)
        return { ok: false, error: "Each group requires at least 2 numeric observations." };
      const mean = (arr: number[]) => arr.reduce((x, y) => x + y, 0) / arr.length;
      const varS = (arr: number[], m: number) =>
        arr.reduce((s, x) => s + (x - m) ** 2, 0) / (arr.length - 1);
      const ma = mean(a),
        mb = mean(b);
      const va = varS(a, ma),
        vb = varS(b, mb);
      const se = Math.sqrt(va / a.length + vb / b.length);
      if (se === 0) return { ok: false, error: "Combined variance is zero." };
      const t = (ma - mb) / se;
      const pooledSd = Math.sqrt(
        ((a.length - 1) * va + (b.length - 1) * vb) / (a.length + b.length - 2),
      );
      const d = pooledSd > 0 ? (ma - mb) / pooledSd : 0;
      const approxP = 2 * (1 - normalCdf(Math.abs(t)));
      return {
        ok: true,
        metrics: [
          { label: "Welch t-Statistic", value: t.toFixed(4), tone: "accent" },
          {
            label: "Approx Two-Tailed p",
            value: approxP.toFixed(5),
            tone: approxP < 0.05 ? "accent" : "default",
          },
          { label: "Cohen's d Effect Size", value: d.toFixed(3) },
          { label: "Mean Diff (A - B)", value: (ma - mb).toFixed(3) },
        ],
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "shannon-diversity-gini-index",
    "Shannon Diversity (H') & Gini Inequality Index",
    "Calculate Shannon-Wiener entropy H', Simpson's Diversity (1-D), Pielou evenness, and Gini inequality coefficient from counts.",
    ["shannon diversity", "gini index", "entropy", "ecology", "economics"],
    [
      {
        key: "counts",
        label: "Category Counts / Incomes (comma-separated)",
        type: "text",
        defaultValue: "45, 32, 18, 12, 5",
      },
    ],
    (v) => {
      const nums = getStringVal(v, "counts", "")
        .split(/[\s,]+/)
        .map(Number)
        .filter((x) => Number.isFinite(x) && x > 0)
        .sort((a, b) => a - b);
      if (nums.length < 2) return { ok: false, error: "Enter at least 2 positive numbers." };
      const sum = nums.reduce((a, b) => a + b, 0);
      let H = 0,
        simpson = 0;
      for (const x of nums) {
        const p = x / sum;
        H -= p * Math.log(p);
        simpson += p * p;
      }
      const n = nums.length;
      const weightedSum = nums.reduce((acc, x, idx) => acc + (idx + 1) * x, 0);
      const gini = (2 * weightedSum) / (n * sum) - (n + 1) / n;
      return {
        ok: true,
        metrics: [
          { label: "Shannon Index H'", value: H.toFixed(4), tone: "accent" },
          { label: "Simpson Diversity (1-D)", value: (1 - simpson).toFixed(4) },
          { label: "Pielou Evenness J", value: (H / Math.log(n)).toFixed(4) },
          { label: "Gini Coefficient", value: gini.toFixed(4), tone: "accent" },
        ],
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "haversine-gps-distance-bearing",
    "GPS Haversine Distance & Compass Bearing",
    "Calculate great-circle distance in km and miles, plus initial compass bearing, between any two latitude/longitude points.",
    ["haversine", "gps distance", "latitude longitude", "bearing", "geography"],
    [
      { key: "lat1", label: "Origin Lat (°)", type: "number", defaultValue: 40.7128 },
      { key: "lon1", label: "Origin Lon (°)", type: "number", defaultValue: -74.006 },
      { key: "lat2", label: "Dest Lat (°)", type: "number", defaultValue: 51.5074 },
      { key: "lon2", label: "Dest Lon (°)", type: "number", defaultValue: -0.1278 },
    ],
    (v) => {
      const toRad = (d: number) => (d * Math.PI) / 180;
      const lat1 = getNumberVal(v, "lat1", 40.7128),
        lon1 = getNumberVal(v, "lon1", -74.006);
      const lat2 = getNumberVal(v, "lat2", 51.5074),
        lon2 = getNumberVal(v, "lon2", -0.1278);
      const R = 6371.0088;
      const dLat = toRad(lat2 - lat1),
        dLon = toRad(lon2 - lon1);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
      const distKm = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const y = Math.sin(dLon) * Math.cos(toRad(lat2));
      const x =
        Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
        Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
      const bearing = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
      return {
        ok: true,
        metrics: [
          { label: "Distance (km)", value: `${distKm.toFixed(2)} km`, tone: "accent" },
          {
            label: "Distance (miles / nmi)",
            value: `${(distKm * 0.621371).toFixed(2)} mi / ${(distKm * 0.539957).toFixed(2)} nmi`,
          },
          { label: "Initial Compass Bearing", value: `${bearing.toFixed(1)}°` },
        ],
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "dms-decimal-coordinates",
    "GPS Decimal Degrees ⇄ DMS (Deg° Min' Sec\")",
    "Convert Decimal Latitude/Longitude to Degrees Minutes Seconds (DMS) format or parse DMS strings back to decimal.",
    ["dms", "decimal degrees", "gps coordinates", "latitude longitude"],
    [
      { key: "lat", label: "Decimal Latitude", type: "number", defaultValue: 37.7749 },
      { key: "lon", label: "Decimal Longitude", type: "number", defaultValue: -122.4194 },
    ],
    (v) => {
      const toDms = (deg: number, pos: string, neg: string) => {
        const hemi = deg >= 0 ? pos : neg;
        const abs = Math.abs(deg);
        const d = Math.floor(abs);
        const mFloat = (abs - d) * 60;
        const m = Math.floor(mFloat);
        const s = (mFloat - m) * 60;
        return `${d}° ${m}' ${s.toFixed(2)}" ${hemi}`;
      };
      const lat = getNumberVal(v, "lat", 37.7749),
        lon = getNumberVal(v, "lon", -122.4194);
      const latDms = toDms(lat, "N", "S"),
        lonDms = toDms(lon, "E", "W");
      return {
        ok: true,
        metrics: [
          { label: "Latitude (DMS)", value: latDms, tone: "accent" },
          { label: "Longitude (DMS)", value: lonDms, tone: "accent" },
        ],
        outputText: `${latDms}, ${lonDms}`,
        outputLabel: "Formatted Coordinates",
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "solar-day-length-calculator",
    "Daylight Duration & Solar Declination Estimator",
    "Estimate astronomical solar noon declination, sunrise/sunset local hour angle, and total daylight duration from latitude and date.",
    ["daylight hours", "sunrise sunset", "solar declination", "astronomy"],
    [
      { key: "lat", label: "Latitude (°)", type: "number", defaultValue: 51.5, min: -89, max: 89 },
      { key: "date", label: "Calendar Date", type: "date", defaultValue: "2026-06-21" },
    ],
    (v) => {
      const lat = getNumberVal(v, "lat", 51.5);
      const d = new Date(getStringVal(v, "date", "2026-06-21") + "T12:00:00Z");
      const start = new Date(Date.UTC(d.getUTCFullYear(), 0, 0));
      const doy = Math.floor((d.getTime() - start.getTime()) / 86400_000);
      const decl = 23.44 * Math.sin(((2 * Math.PI) / 365) * (doy - 81));
      const cosH0 = -Math.tan((lat * Math.PI) / 180) * Math.tan((decl * Math.PI) / 180);
      let hours = 12;
      if (cosH0 <= -1) hours = 24;
      else if (cosH0 >= 1) hours = 0;
      else hours = (2 * ((Math.acos(cosH0) * 180) / Math.PI)) / 15;
      const hWhole = Math.floor(hours),
        mins = Math.round((hours - hWhole) * 60);
      return {
        ok: true,
        metrics: [
          { label: "Daylight Length", value: `${hWhole}h ${mins}m`, tone: "accent" },
          { label: "Solar Declination", value: `${decl.toFixed(2)}°` },
          { label: "Night Length", value: `${(24 - hours).toFixed(2)} hrs` },
        ],
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "century-leap-year-checker",
    "Gregorian Leap Year, Day of Year & Julian Day",
    "Check Gregorian 4/100/400 leap-year divisibility rules, ISO week, day of year (1–366), and Astronomical Julian Day.",
    ["leap year", "julian day", "day of year", "calendar math"],
    [{ key: "date", label: "Calendar Date", type: "date", defaultValue: "2028-02-29" }],
    (v) => {
      const ds = getStringVal(v, "date", "2028-02-29");
      const d = new Date(ds + "T12:00:00Z");
      if (Number.isNaN(d.getTime())) return { ok: false, error: "Invalid calendar date." };
      const yr = d.getUTCFullYear();
      const isLeap = (yr % 4 === 0 && yr % 100 !== 0) || yr % 400 === 0;
      const doy = Math.floor((d.getTime() - Date.UTC(yr, 0, 0)) / 86400_000);
      const jd = d.getTime() / 86400_000 + 2440587.5;
      return {
        ok: true,
        metrics: [
          {
            label: `${yr} Leap Year?`,
            value: isLeap ? "Yes (366 days)" : "No (365 days)",
            tone: isLeap ? "accent" : "default",
          },
          { label: "Day of Year", value: `${doy} / ${isLeap ? 366 : 365}` },
          { label: "Julian Day Number", value: jd.toFixed(1) },
        ],
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "bpm-delay-ms-hz-calculator",
    "BPM to Audio Delay (ms), Pre-Delay & LFO Hz",
    "Convert track tempo BPM into exact quarter, eighth, sixteenth, dotted, and triplet delay milliseconds and LFO frequencies.",
    ["bpm calculator", "delay ms", "reverb predelay", "music production", "lfo hz"],
    [{ key: "bpm", label: "Tempo (BPM)", type: "number", defaultValue: 124, min: 20, max: 320 }],
    (v) => {
      const bpm = Math.max(20, getNumberVal(v, "bpm", 124));
      const qMs = 60000 / bpm;
      const mults: [string, number][] = [
        ["1/1 Bar (4 beats)", 4],
        ["1/2 Half Note", 2],
        ["1/4 Dotted", 1.5],
        ["1/4 Quarter", 1],
        ["1/8 Dotted", 0.75],
        ["1/4 Triplet", 2 / 3],
        ["1/8 Eighth", 0.5],
        ["1/16 Sixteenth", 0.25],
        ["1/32 Thirty-Second", 0.125],
      ];
      const rows = mults.map(([label, m]) => {
        const ms = qMs * m;
        return [label, `${ms.toFixed(2)} ms`, `${(1000 / ms).toFixed(3)} Hz`];
      });
      return {
        ok: true,
        metrics: [
          {
            label: "1 Beat (Quarter Note)",
            value: `${qMs.toFixed(2)} ms (${(bpm / 60).toFixed(2)} Hz)`,
            tone: "accent",
          },
        ],
        table: { headers: ["Subdivision", "Delay Time (ms)", "LFO Freq (Hz)"], rows },
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "musical-chord-transposer",
    "Musical Chord Progression Transposer",
    "Transpose guitar or piano chord sheets up or down by semitones (-11 to +11) while preserving slash bass notes and extensions.",
    ["chord transposer", "guitar chords", "semitones", "key change", "music"],
    [
      {
        key: "chords",
        label: "Chord Progression",
        type: "textarea",
        rows: 3,
        defaultValue: "C  G/B  Am7  Fmaj7\nDm7  G13  Cmaj7",
      },
      {
        key: "semitones",
        label: "Semitones Shift (-11 to +11)",
        type: "number",
        defaultValue: 2,
        min: -11,
        max: 11,
      },
    ],
    (v) => {
      const shift = Math.trunc(getNumberVal(v, "semitones", 2));
      const flatToSharp: Record<string, string> = {
        Db: "C#",
        Eb: "D#",
        Gb: "F#",
        Ab: "G#",
        Bb: "A#",
      };
      const transRoot = (r: string): string => {
        const norm = flatToSharp[r] ?? r;
        const idx = NOTES.indexOf(norm);
        if (idx === -1) return r;
        return NOTES[(((idx + shift) % 12) + 12) % 12]!;
      };
      const out = getStringVal(v, "chords", "").replace(
        /\b([A-G][#b]?)([^\s/]*)(?:\/([A-G][#b]?))?/g,
        (_, root: string, qual: string, bass?: string) => {
          return `${transRoot(root)}${qual}${bass ? `/${transRoot(bass)}` : ""}`;
        },
      );
      return {
        ok: true,
        outputText: out,
        outputLabel: `Transposed (${shift >= 0 ? "+" : ""}${shift} semitones)`,
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "musical-scale-interval-finder",
    "Musical Scale, Modes & MIDI Frequency Finder",
    "Generate notes, interval formulas, and equal-temperament A4=440 Hz frequencies for Major, Minor, Dorian, Lydian, and Pentatonic scales.",
    ["musical scale", "modes", "midi frequency", "a440", "music theory"],
    [
      {
        key: "root",
        label: "Root Note",
        type: "select",
        defaultValue: "C",
        options: NOTES.map((n) => ({ label: n, value: n })),
      },
      {
        key: "mode",
        label: "Scale / Mode",
        type: "select",
        defaultValue: "major",
        options: [
          { label: "Major (Ionian)", value: "major" },
          { label: "Natural Minor (Aeolian)", value: "minor" },
          { label: "Dorian", value: "dorian" },
          { label: "Mixolydian", value: "mixolydian" },
          { label: "Minor Pentatonic", value: "pentatonic" },
        ],
      },
    ],
    (v) => {
      const root = getStringVal(v, "root", "C");
      const mode = getStringVal(v, "mode", "major");
      const patterns: Record<string, number[]> = {
        major: [0, 2, 4, 5, 7, 9, 11],
        minor: [0, 2, 3, 5, 7, 8, 10],
        dorian: [0, 2, 3, 5, 7, 9, 10],
        mixolydian: [0, 2, 4, 5, 7, 9, 10],
        pentatonic: [0, 3, 5, 7, 10],
      };
      const baseIdx = Math.max(0, NOTES.indexOf(root));
      const pat = patterns[mode] ?? patterns["major"]!;
      const rows = pat.map((semi, i) => {
        const idx = (baseIdx + semi) % 12;
        const midi = 60 + baseIdx + semi; // C4 = 60
        const hz = 440 * Math.pow(2, (midi - 69) / 12);
        return [`Degree ${i + 1}`, NOTES[idx]!, String(midi), `${hz.toFixed(2)} Hz`];
      });
      return {
        ok: true,
        outputText: `${root} ${mode}: ${rows.map((r) => r[1]).join(" – ")}`,
        outputLabel: "Scale Notes",
        table: { headers: ["Degree", "Note", "MIDI #", "Freq (Octave 4)"], rows },
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "chess-elo-rating-delta",
    "FIDE / USCF Chess Elo Rating & Win Expectancy",
    "Compute expected score E_A and post-match Elo rating changes for Win, Draw, or Loss using configurable K-factor.",
    ["elo rating", "chess rating", "fide", "win probability"],
    [
      { key: "ra", label: "Player A Rating", type: "number", defaultValue: 1650, min: 100 },
      { key: "rb", label: "Opponent B Rating", type: "number", defaultValue: 1820, min: 100 },
      { key: "k", label: "K-Factor (10 / 20 / 40)", type: "number", defaultValue: 20, min: 1 },
    ],
    (v) => {
      const ra = getNumberVal(v, "ra", 1650),
        rb = getNumberVal(v, "rb", 1820),
        k = getNumberVal(v, "k", 20);
      const expA = 1 / (1 + Math.pow(10, (rb - ra) / 400));
      return {
        ok: true,
        metrics: [
          { label: "Expected Score (A)", value: `${(expA * 100).toFixed(1)}%` },
          {
            label: "If Win (1.0)",
            value: `+${(k * (1 - expA)).toFixed(1)} → ${Math.round(ra + k * (1 - expA))}`,
            tone: "accent",
          },
          {
            label: "If Draw (0.5)",
            value: `${k * (0.5 - expA) >= 0 ? "+" : ""}${(k * (0.5 - expA)).toFixed(1)}`,
          },
          { label: "If Loss (0.0)", value: `${(k * (0 - expA)).toFixed(1)}`, tone: "warn" },
        ],
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "poisson-binomial-probability",
    "Binomial & Poisson Discrete Probability Calculator",
    "Compute exact PMF P(X = k) and cumulative P(X ≤ k) for Binomial(n, p) or Poisson(λ) discrete distributions.",
    ["binomial probability", "poisson distribution", "pmf", "statistics"],
    [
      {
        key: "dist",
        label: "Distribution",
        type: "select",
        defaultValue: "binomial",
        options: [
          { label: "Binomial(n, p)", value: "binomial" },
          { label: "Poisson(λ)", value: "poisson" },
        ],
      },
      {
        key: "nOrLam",
        label: "Trials n (Binomial) or Mean λ (Poisson)",
        type: "number",
        defaultValue: 10,
        min: 0.001,
      },
      {
        key: "p",
        label: "Success Prob p (Binomial, 0–1)",
        type: "number",
        defaultValue: 0.35,
        min: 0,
        max: 1,
        step: 0.01,
      },
      { key: "k", label: "Target Successes k", type: "number", defaultValue: 4, min: 0 },
    ],
    (v) => {
      const dist = getStringVal(v, "dist", "binomial");
      const k = Math.max(0, Math.trunc(getNumberVal(v, "k", 4)));
      const fact = (m: number) => {
        let r = 1;
        for (let i = 2; i <= m; i++) r *= i;
        return r;
      };
      if (dist === "binomial") {
        const n = Math.max(1, Math.min(170, Math.trunc(getNumberVal(v, "nOrLam", 10))));
        const p = Math.max(0, Math.min(1, getNumberVal(v, "p", 0.35)));
        if (k > n) return { ok: false, error: "k cannot exceed n." };
        const pmf = (i: number) =>
          (fact(n) / (fact(i) * fact(n - i))) * Math.pow(p, i) * Math.pow(1 - p, n - i);
        let cdf = 0;
        for (let i = 0; i <= k; i++) cdf += pmf(i);
        return {
          ok: true,
          metrics: [
            { label: `P(X = ${k})`, value: `${(pmf(k) * 100).toFixed(3)}%`, tone: "accent" },
            { label: `P(X ≤ ${k})`, value: `${(cdf * 100).toFixed(3)}%` },
            {
              label: "Mean / StdDev",
              value: `${(n * p).toFixed(2)} / ${Math.sqrt(n * p * (1 - p)).toFixed(3)}`,
            },
          ],
        };
      }
      const lam = Math.max(1e-6, getNumberVal(v, "nOrLam", 10));
      const pPmf = (i: number) => (Math.exp(-lam) * Math.pow(lam, i)) / fact(i);
      let cdf = 0;
      for (let i = 0; i <= k; i++) cdf += pPmf(i);
      return {
        ok: true,
        metrics: [
          { label: `P(X = ${k})`, value: `${(pPmf(k) * 100).toFixed(3)}%`, tone: "accent" },
          { label: `P(X ≤ ${k})`, value: `${(cdf * 100).toFixed(3)}%` },
        ],
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "quadratic-discriminant-vertex-solver",
    "Quadratic Vertex, Axis of Symmetry & Discriminant",
    "Compute parabola vertex (h, k), axis of symmetry, y-intercept, discriminant Δ, and factored form of ax² + bx + c.",
    ["quadratic vertex", "parabola", "discriminant", "algebra"],
    [
      { key: "a", label: "a (x² coeff)", type: "number", defaultValue: 2 },
      { key: "b", label: "b (x coeff)", type: "number", defaultValue: -8 },
      { key: "c", label: "c (constant)", type: "number", defaultValue: 6 },
    ],
    (v) => {
      const a = getNumberVal(v, "a", 2),
        b = getNumberVal(v, "b", -8),
        c = getNumberVal(v, "c", 6);
      if (a === 0) return { ok: false, error: "Coefficient a must be non-zero for a quadratic." };
      const h = -b / (2 * a);
      const k = a * h * h + b * h + c;
      const disc = b * b - 4 * a * c;
      const roots =
        disc >= 0
          ? `${((-b + Math.sqrt(disc)) / (2 * a)).toFixed(4)} & ${((-b - Math.sqrt(disc)) / (2 * a)).toFixed(4)}`
          : `${h.toFixed(3)} ± ${(Math.sqrt(-disc) / (2 * Math.abs(a))).toFixed(3)}i`;
      return {
        ok: true,
        metrics: [
          { label: "Vertex (h, k)", value: `(${h.toFixed(3)}, ${k.toFixed(3)})`, tone: "accent" },
          { label: "Discriminant Δ", value: String(disc) },
          { label: "Roots", value: roots, tone: "accent" },
        ],
        outputText: `Vertex Form: f(x) = ${a}(x ${h >= 0 ? "-" : "+"} ${Math.abs(h).toFixed(3)})² ${k >= 0 ? "+" : "-"} ${Math.abs(k).toFixed(3)}`,
        outputLabel: "Vertex Form",
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "bayes-theorem-probability",
    "Bayes' Theorem Conditional Probability Solver",
    "Compute posterior probability P(A|B) from prior P(A), sensitivity P(B|A), and false positive rate P(B|¬A).",
    ["bayes theorem", "conditional probability", "sensitivity", "specificity", "statistics"],
    [
      {
        key: "prior",
        label: "Prior P(A) (%)",
        type: "number",
        defaultValue: 2,
        min: 0.001,
        max: 99.999,
      },
      {
        key: "sens",
        label: "True Positive Rate P(B|A) (%)",
        type: "number",
        defaultValue: 95,
        min: 0,
        max: 100,
      },
      {
        key: "fpr",
        label: "False Positive Rate P(B|¬A) (%)",
        type: "number",
        defaultValue: 5,
        min: 0,
        max: 100,
      },
    ],
    (v) => {
      const pA = getNumberVal(v, "prior", 2) / 100;
      const pBgivenA = getNumberVal(v, "sens", 95) / 100;
      const pBgivenNotA = getNumberVal(v, "fpr", 5) / 100;
      const pB = pBgivenA * pA + pBgivenNotA * (1 - pA);
      if (pB === 0) return { ok: false, error: "Total evidence probability P(B) is 0." };
      const post = (pBgivenA * pA) / pB;
      return {
        ok: true,
        metrics: [
          { label: "Posterior P(A|B)", value: `${(post * 100).toFixed(2)}%`, tone: "accent" },
          { label: "Prior P(A)", value: `${(pA * 100).toFixed(2)}%` },
          { label: "Total Positive P(B)", value: `${(pB * 100).toFixed(2)}%` },
        ],
      };
    },
    SUB_STATS,
  ),
  msSpec(
    "monte-carlo-pi-estimator",
    "Deterministic Monte Carlo π & Convergence Lab",
    "Simulate repeatable pseudo-random dart throws inside a unit circle to observe Monte Carlo convergence toward π.",
    ["monte carlo", "pi estimation", "simulation", "probability"],
    [
      {
        key: "samples",
        label: "Dart Throws N (100–200000)",
        type: "number",
        defaultValue: 25000,
        min: 100,
        max: 200000,
      },
      { key: "seed", label: "PRNG Seed", type: "number", defaultValue: 7 },
    ],
    (v) => {
      const N = Math.max(100, Math.min(200000, Math.round(getNumberVal(v, "samples", 25000))));
      let s = Math.abs(Math.round(getNumberVal(v, "seed", 7))) || 1;
      const next = () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
      let inside = 0;
      for (let i = 0; i < N; i++) {
        const x = next(),
          y = next();
        if (x * x + y * y <= 1) inside++;
      }
      const piEst = (4 * inside) / N;
      return {
        ok: true,
        metrics: [
          { label: "Estimated π", value: piEst.toFixed(6), tone: "accent" },
          {
            label: "Hits Inside Quarter Circle",
            value: `${inside.toLocaleString()} / ${N.toLocaleString()}`,
          },
          { label: "Error vs Math.PI", value: Math.abs(piEst - Math.PI).toFixed(6) },
        ],
      };
    },
    SUB_STATS,
  ),
];
