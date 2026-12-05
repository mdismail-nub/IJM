import { validateRegexSafety } from "../release1-tools";
import { escapeHtmlText } from "./bold-text";
import {
  getBoolVal,
  getNumberVal,
  getStringVal,
  type EngineRunResult,
  type EngineToolSpec,
  type EngineValues,
} from "./types";

const SUBCATEGORY = "Text & Writing";

// ---------- Shared Text Helpers ----------

function mapRanges(
  text: string,
  upperStart: number,
  lowerStart: number,
  digitStart?: number,
): string {
  const out: string[] = [];
  for (const ch of Array.from(text)) {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) out.push(String.fromCodePoint(upperStart + (c - 65)));
    else if (c >= 97 && c <= 122) out.push(String.fromCodePoint(lowerStart + (c - 97)));
    else if (digitStart !== undefined && c >= 48 && c <= 57)
      out.push(String.fromCodePoint(digitStart + (c - 48)));
    else out.push(ch);
  }
  return out.join("");
}

const SMALL_CAPS_MAP: Record<string, string> = {
  a: "ᴀ",
  b: "ʙ",
  c: "ᴄ",
  d: "ᴅ",
  e: "ᴇ",
  f: "ғ",
  g: "ɢ",
  h: "ʜ",
  i: "ɪ",
  j: "ᴊ",
  k: "ᴋ",
  l: "ʟ",
  m: "ᴍ",
  n: "ɴ",
  o: "ᴏ",
  p: "ᴘ",
  q: "ǫ",
  r: "ʀ",
  s: "s",
  t: "ᴛ",
  u: "ᴜ",
  v: "ᴠ",
  w: "ᴡ",
  x: "x",
  y: "ʏ",
  z: "ᴢ",
};

function combiningOverlay(text: string, mark: string): string {
  return Array.from(text)
    .map((ch) => (ch === "\n" || ch === "\r" || ch === " " ? ch : `${ch}${mark}`))
    .join("");
}

const NATO_MAP: Record<string, string> = {
  A: "Alpha",
  B: "Bravo",
  C: "Charlie",
  D: "Delta",
  E: "Echo",
  F: "Foxtrot",
  G: "Golf",
  H: "Hotel",
  I: "India",
  J: "Juliett",
  K: "Kilo",
  L: "Lima",
  M: "Mike",
  N: "November",
  O: "Oscar",
  P: "Papa",
  Q: "Quebec",
  R: "Romeo",
  S: "Sierra",
  T: "Tango",
  U: "Uniform",
  V: "Victor",
  W: "Whiskey",
  X: "X-ray",
  Y: "Yankee",
  Z: "Zulu",
  "0": "Zero",
  "1": "One",
  "2": "Two",
  "3": "Three",
  "4": "Four",
  "5": "Five",
  "6": "Six",
  "7": "Seven",
  "8": "Eight",
  "9": "Nine",
};

const MORSE_MAP: Record<string, string> = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
  ".": ".-.-.-",
  ",": "--..--",
  "?": "..--..",
  "/": "-..-.",
  "-": "-....-",
  "@": ".--.-.",
};
const MORSE_REV: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_MAP).map(([k, v]) => [v, k]),
);

function countWordSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

function splitIdentifierWords(raw: string): string[] {
  return raw
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_.\-/\\]+/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

function lcsWordDiff(aWords: string[], bWords: string[]): { op: "=" | "-" | "+"; word: string }[] {
  const m = aWords.length;
  const n = bWords.length;
  // Cap DP size to prevent O(N^2) browser hangs on massive pastes
  if (m * n > 250_000) {
    const out: { op: "=" | "-" | "+"; word: string }[] = [];
    const maxLen = Math.max(m, n);
    for (let i = 0; i < maxLen; i++) {
      const aw = aWords[i];
      const bw = bWords[i];
      if (aw === bw && aw !== undefined) out.push({ op: "=", word: aw });
      else {
        if (aw !== undefined) out.push({ op: "-", word: aw });
        if (bw !== undefined) out.push({ op: "+", word: bw });
      }
    }
    return out;
  }

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    const row = dp[i]!;
    const nextRow = dp[i + 1]!;
    for (let j = n - 1; j >= 0; j--) {
      row[j] =
        aWords[i] === bWords[j]
          ? 1 + (nextRow[j + 1] ?? 0)
          : Math.max(nextRow[j] ?? 0, row[j + 1] ?? 0);
    }
  }
  const ops: { op: "=" | "-" | "+"; word: string }[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (aWords[i] === bWords[j]) {
      ops.push({ op: "=", word: aWords[i]! });
      i++;
      j++;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      ops.push({ op: "-", word: aWords[i]! });
      i++;
    } else {
      ops.push({ op: "+", word: bWords[j]! });
      j++;
    }
  }
  while (i < m) ops.push({ op: "-", word: aWords[i++]! });
  while (j < n) ops.push({ op: "+", word: bWords[j++]! });
  return ops;
}

function cryptoRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  if (
    typeof globalThis.crypto === "undefined" ||
    typeof globalThis.crypto.getRandomValues !== "function"
  ) {
    throw new Error(
      "Cryptographically secure random number generator (crypto.getRandomValues) is unavailable.",
    );
  }
  const arr = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
  while (true) {
    globalThis.crypto.getRandomValues(arr);
    if ((arr[0] ?? 0) < limit) return (arr[0] ?? 0) % maxExclusive;
  }
}

// ---------- Spec Builder Helper ----------

function textSpec(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  fields: EngineToolSpec["fields"],
  run: (v: EngineValues) => EngineRunResult,
  extra?: Partial<
    Pick<EngineToolSpec, "inputTypes" | "outputTypes" | "capabilities" | "sampleValues">
  >,
): EngineToolSpec {
  return {
    slug,
    family: "text-extra",
    categorySlug: "data-tools",
    subcategory: SUBCATEGORY,
    name,
    desc,
    keywords,
    inputTypes: extra?.inputTypes ?? ["text"],
    outputTypes: extra?.outputTypes ?? ["text"],
    capabilities: extra?.capabilities ?? ["text-transform"],
    fields,
    ...(extra?.sampleValues ? { sampleValues: extra.sampleValues } : {}),
    run: (values) => run(values),
  };
}

// ---------- 37 Distinct Text & Writing Tools ----------

export const TEXT_SUITE_TOOLS: EngineToolSpec[] = [
  // 1
  textSpec(
    "unicode-text-styler",
    "Unicode Text Styler (Italic / Strike / Mono)",
    "Convert plain text into Unicode Italic, Sans-Serif Italic, Monospace, Strikethrough, Underline, Small Caps, or Circled symbols.",
    [
      "unicode",
      "italic text",
      "strikethrough",
      "underline",
      "small caps",
      "monospace",
      "fancy font",
    ],
    [
      {
        key: "text",
        label: "Input Text",
        type: "textarea",
        defaultValue: "Release Notes v2.4 — Fast Local Tools",
        rows: 4,
      },
      {
        key: "style",
        label: "Unicode Style",
        type: "select",
        defaultValue: "italic-sans",
        options: [
          { label: "Mathematical Sans Italic (𝘪𝘵𝘢𝘭𝘪𝘤)", value: "italic-sans" },
          { label: "Mathematical Serif Italic (𝑖𝑡𝑎𝑙𝑖𝑐)", value: "italic-serif" },
          { label: "Mathematical Monospace (𝚖𝚘𝚗𝚘)", value: "monospace" },
          { label: "Small Caps (ꜱᴍᴀʟʟ ᴄᴀᴘꜱ)", value: "small-caps" },
          { label: "Strikethrough (s̶t̶r̶i̶k̶e̶)", value: "strikethrough" },
          { label: "Underline (u̲n̲d̲e̲r̲l̲i̲n̲e̲)", value: "underline" },
          { label: "Circled Letters (ⓒⓘⓡⓒⓛⓔ)", value: "circled" },
        ],
      },
    ],
    (v) => {
      const text = getStringVal(v, "text");
      const style = getStringVal(v, "style", "italic-sans");
      if (!text.trim()) return { ok: false, error: "Please enter text to style." };
      let output = text;
      if (style === "italic-sans") output = mapRanges(text, 0x1d608, 0x1d622);
      else if (style === "italic-serif") output = mapRanges(text, 0x1d434, 0x1d44e);
      else if (style === "monospace") output = mapRanges(text, 0x1d670, 0x1d68a, 0x1d7f6);
      else if (style === "small-caps") {
        output = Array.from(text)
          .map((ch) => SMALL_CAPS_MAP[ch.toLowerCase()] ?? ch)
          .join("");
      } else if (style === "strikethrough") output = combiningOverlay(text, "\u0336");
      else if (style === "underline") output = combiningOverlay(text, "\u0332");
      else if (style === "circled") {
        output = Array.from(text)
          .map((ch) => {
            const c = ch.charCodeAt(0);
            if (c >= 65 && c <= 90) return String.fromCodePoint(0x24b6 + (c - 65));
            if (c >= 97 && c <= 122) return String.fromCodePoint(0x24d0 + (c - 97));
            if (c >= 49 && c <= 57) return String.fromCodePoint(0x2460 + (c - 49));
            if (c === 48) return "⓪";
            return ch;
          })
          .join("");
      }
      return {
        ok: true,
        outputText: output,
        outputLabel: "Styled Unicode Output",
        warnings: [
          "Unicode symbols are visual glyph substitutions; use Markdown or HTML tags when semantic screen-reader formatting is required.",
        ],
        metrics: [
          { label: "Characters", value: String(Array.from(text).length) },
          { label: "Style", value: style },
        ],
      };
    },
    { capabilities: ["text-transform", "unicode-formatting"] },
  ),

  // 2
  textSpec(
    "word-inline-diff",
    "Word & Phrase Inline Diff",
    "Compare two drafts word-by-word to inspect exact insertions, deletions, and similarity percentage.",
    ["word diff", "inline diff", "compare drafts", "redline", "changes"],
    [
      {
        key: "original",
        label: "Original Text",
        type: "textarea",
        defaultValue: "The quick brown fox jumps over the lazy dog yesterday.",
        rows: 4,
      },
      {
        key: "revised",
        label: "Revised Text",
        type: "textarea",
        defaultValue: "The fast brown fox leaps gracefully over the sleepy dog today.",
        rows: 4,
      },
    ],
    (v) => {
      const a = getStringVal(v, "original").trim();
      const b = getStringVal(v, "revised").trim();
      if (!a && !b) return { ok: false, error: "Enter original and revised text to compare." };
      const aWords = a ? a.split(/\s+/) : [];
      const bWords = b ? b.split(/\s+/) : [];
      const ops = lcsWordDiff(aWords, bWords);
      let same = 0;
      let added = 0;
      let removed = 0;
      const marked = ops
        .map((op) => {
          if (op.op === "=") {
            same++;
            return op.word;
          }
          if (op.op === "+") {
            added++;
            return `[+${op.word}]`;
          }
          removed++;
          return `[-${op.word}]`;
        })
        .join(" ");
      const denom = Math.max(1, same + added + removed);
      const similarity = Math.round((same / denom) * 100);
      return {
        ok: true,
        outputText: marked,
        outputLabel: "Inline Word Diff ([+added] / [-removed])",
        metrics: [
          { label: "Unchanged", value: String(same) },
          { label: "Added", value: `+${added}`, tone: "accent" },
          { label: "Removed", value: `-${removed}`, tone: "warn" },
          { label: "Similarity", value: `${similarity}%` },
        ],
      };
    },
    { capabilities: ["text-analysis", "diff-compare"] },
  ),

  // 3
  textSpec(
    "word-frequency-analyzer",
    "Word & N-Gram Frequency Analyzer",
    "Analyze top recurring words, 2-word bigrams, and 3-word phrases with percentage share and CSV export.",
    ["word frequency", "ngram", "bigram", "trigram", "vocabulary", "count words"],
    [
      {
        key: "text",
        label: "Source Text",
        type: "textarea",
        defaultValue:
          "Browser tools process files locally. Local browser tools protect privacy and speed up everyday workflows.",
        rows: 5,
      },
      {
        key: "ngram",
        label: "Phrase Size",
        type: "select",
        defaultValue: "1",
        options: [
          { label: "Single Words (1-gram)", value: "1" },
          { label: "Two-Word Phrases (Bigram)", value: "2" },
          { label: "Three-Word Phrases (Trigram)", value: "3" },
        ],
      },
      {
        key: "ignoreStopwords",
        label: "Filter common English stopwords",
        type: "checkbox",
        defaultValue: true,
      },
    ],
    (v) => {
      const text = getStringVal(v, "text").trim();
      if (!text) return { ok: false, error: "Please enter text to analyze." };
      const n = Math.min(3, Math.max(1, getNumberVal(v, "ngram", 1)));
      const ignoreStop = getBoolVal(v, "ignoreStopwords", true);
      const stopwords = new Set([
        "the",
        "and",
        "a",
        "an",
        "to",
        "of",
        "in",
        "on",
        "for",
        "is",
        "are",
        "with",
        "by",
        "as",
        "at",
        "be",
        "it",
        "this",
        "that",
      ]);
      const words = (text.toLowerCase().match(/[a-z0-9']+/g) ?? []).filter(
        (w) => n > 1 || !ignoreStop || !stopwords.has(w),
      );
      if (words.length < n) {
        return { ok: false, error: `Need at least ${n} words to compute ${n}-gram frequency.` };
      }
      const counts = new Map<string, number>();
      let totalGrams = 0;
      for (let i = 0; i <= words.length - n; i++) {
        const gram = words.slice(i, i + n).join(" ");
        counts.set(gram, (counts.get(gram) ?? 0) + 1);
        totalGrams++;
      }
      const sorted = Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 30);
      const rows = sorted.map(([term, count], idx) => [
        String(idx + 1),
        term,
        String(count),
        `${((count / totalGrams) * 100).toFixed(1)}%`,
      ]);
      const csv = ["Rank,Term,Count,Share%", ...rows.map((r) => r.join(","))].join("\n");
      return {
        ok: true,
        table: {
          title: `Top ${n}-Gram Frequencies`,
          headers: ["#", "Term", "Count", "Share"],
          rows,
        },
        outputText: csv,
        outputLabel: "CSV Export",
        metrics: [
          { label: "Total Tokens", value: String(words.length) },
          { label: "Unique Terms", value: String(counts.size) },
        ],
        download: {
          filename: `frequency-${n}gram.csv`,
          mimeType: "text/csv;charset=utf-8",
          content: csv,
        },
      };
    },
    { outputTypes: ["table", "csv"], capabilities: ["text-analysis", "csv"] },
  ),

  // 4
  textSpec(
    "readability-checker",
    "Readability Score Checker",
    "Measure Flesch Reading Ease, Flesch-Kincaid Grade Level, SMOG, ARI, and Coleman-Liau reading complexity.",
    ["readability", "flesch kincaid", "grade level", "smog", "writing clarity", "ari"],
    [
      {
        key: "text",
        label: "Article or Essay Text",
        type: "textarea",
        defaultValue:
          "Clear writing helps readers understand complex ideas quickly. Short sentences and familiar words keep technical guides easy to scan.",
        rows: 5,
      },
    ],
    (v) => {
      const text = getStringVal(v, "text").trim();
      if (!text) return { ok: false, error: "Enter text to evaluate readability." };
      const words = text.match(/[a-zA-Z0-9'-]+/g) ?? [];
      if (words.length < 3)
        return { ok: false, error: "Enter at least 3 words for readability metrics." };
      const sentences = Math.max(1, text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length);
      let syllables = 0;
      let polysyllables = 0;
      let letters = 0;
      for (const w of words) {
        const sy = countWordSyllables(w);
        syllables += sy;
        if (sy >= 3) polysyllables++;
        letters += w.replace(/[^a-zA-Z0-9]/g, "").length;
      }
      const W = words.length;
      const S = sentences;
      const fleschEase = 206.835 - 1.015 * (W / S) - 84.6 * (syllables / W);
      const fkGrade = 0.39 * (W / S) + 11.8 * (syllables / W) - 15.59;
      const ari = 4.71 * (letters / W) + 0.5 * (W / S) - 21.43;
      const L = (letters / W) * 100;
      const S100 = (S / W) * 100;
      const colemanLiau = 0.0588 * L - 0.296 * S100 - 15.8;
      const smog = 1.043 * Math.sqrt(polysyllables * (30 / S)) + 3.1291;
      const level =
        fleschEase >= 70
          ? "Easy / Conversational"
          : fleschEase >= 50
            ? "Standard / High School"
            : "Academic / Technical";
      return {
        ok: true,
        summary: `Audience profile: ${level}`,
        metrics: [
          { label: "Flesch Reading Ease", value: fleschEase.toFixed(1), tone: "accent" },
          { label: "Flesch-Kincaid Grade", value: Math.max(0, fkGrade).toFixed(1) },
          { label: "ARI Grade", value: Math.max(0, ari).toFixed(1) },
          { label: "Coleman-Liau", value: Math.max(0, colemanLiau).toFixed(1) },
        ],
        table: {
          title: "Text Statistics",
          headers: ["Metric", "Value"],
          rows: [
            ["Words", String(W)],
            ["Sentences", String(S)],
            ["Estimated Syllables", String(syllables)],
            ["Complex Words (3+ syllables)", String(polysyllables)],
            ["SMOG Index", smog.toFixed(1)],
            ["Avg Words / Sentence", (W / S).toFixed(1)],
          ],
        },
      };
    },
    { outputTypes: ["metrics", "table"], capabilities: ["text-analysis", "education"] },
  ),

  // 5
  textSpec(
    "nato-phonetic-converter",
    "NATO Phonetic Alphabet Converter",
    "Spell words, serial numbers, and confirmation codes in standard NATO radio alphabet (Alpha, Bravo, Charlie).",
    ["nato phonetic", "radio alphabet", "alpha bravo charlie", "spelling code"],
    [
      { key: "text", label: "Text or Code", type: "textarea", defaultValue: "IJM-2026", rows: 3 },
      {
        key: "mode",
        label: "Direction",
        type: "select",
        defaultValue: "encode",
        options: [
          { label: "Text → NATO Phonetic", value: "encode" },
          { label: "NATO Phonetic → Text", value: "decode" },
        ],
      },
    ],
    (v) => {
      const text = getStringVal(v, "text").trim();
      const mode = getStringVal(v, "mode", "encode");
      if (!text) return { ok: false, error: "Please enter text to convert." };
      if (mode === "decode") {
        const rev = Object.fromEntries(
          Object.entries(NATO_MAP).map(([k, val]) => [val.toLowerCase(), k]),
        );
        const decoded = text
          .split(/\s+/)
          .map((tok) => (tok === "/" ? " " : (rev[tok.toLowerCase()] ?? tok)))
          .join("");
        return { ok: true, outputText: decoded, outputLabel: "Decoded Plain Text" };
      }
      const lines = text.split(/\r?\n/).map((line) =>
        Array.from(line.toUpperCase())
          .map((ch) => (ch === " " ? "/" : (NATO_MAP[ch] ?? ch)))
          .join(" "),
      );
      return { ok: true, outputText: lines.join("\n"), outputLabel: "NATO Phonetic Spelling" };
    },
  ),

  // 6
  textSpec(
    "morse-code-translator",
    "Morse Code Translator & Timing",
    "Encode text to International Morse Code or decode dots and dashes back into plain text with dit/dah unit timings.",
    ["morse code", "dit dah", "telegraph", "encode morse", "decode morse"],
    [
      { key: "text", label: "Input", type: "textarea", defaultValue: "SOS HELP 2026", rows: 3 },
      {
        key: "mode",
        label: "Direction",
        type: "select",
        defaultValue: "encode",
        options: [
          { label: "Text → Morse Code", value: "encode" },
          { label: "Morse Code → Text", value: "decode" },
        ],
      },
      {
        key: "wpm",
        label: "Transmission Speed (WPM)",
        type: "number",
        defaultValue: 18,
        min: 5,
        max: 45,
      },
    ],
    (v) => {
      const text = getStringVal(v, "text").trim();
      const mode = getStringVal(v, "mode", "encode");
      const wpm = Math.max(5, Math.min(60, getNumberVal(v, "wpm", 18)));
      if (!text) return { ok: false, error: "Enter text or Morse signals." };
      const dotMs = Math.round(1200 / wpm);
      if (mode === "decode") {
        const words = text.split(/\s*\/\s*|\s{3,}/);
        const decoded = words
          .map((w) =>
            w
              .trim()
              .split(/\s+/)
              .map((sym) => MORSE_REV[sym] ?? "?")
              .join(""),
          )
          .join(" ");
        return { ok: true, outputText: decoded, outputLabel: "Decoded Text" };
      }
      const encoded = text
        .toUpperCase()
        .split(/\s+/)
        .map((w) =>
          Array.from(w)
            .map((ch) => MORSE_MAP[ch] ?? "")
            .filter(Boolean)
            .join(" "),
        )
        .filter(Boolean)
        .join(" / ");
      return {
        ok: true,
        outputText: encoded,
        outputLabel: "International Morse Code ('/' separates words)",
        metrics: [
          { label: "Dit (1 unit)", value: `${dotMs} ms` },
          { label: "Dah (3 units)", value: `${dotMs * 3} ms` },
        ],
      };
    },
  ),

  // 7
  textSpec(
    "caesar-rot13-cipher",
    "Caesar & ROT13 Cipher Tool",
    "Shift alphabetic letters forward or backward by 1–25 positions (including classic ROT13) with brute-force preview.",
    ["caesar cipher", "rot13", "shift cipher", "decrypt", "encrypt"],
    [
      { key: "text", label: "Text", type: "textarea", defaultValue: "Hello World 2026", rows: 3 },
      {
        key: "shift",
        label: "Shift (13 = ROT13)",
        type: "number",
        defaultValue: 13,
        min: -25,
        max: 25,
      },
      {
        key: "mode",
        label: "Action",
        type: "select",
        defaultValue: "encode",
        options: [
          { label: "Encode (+shift)", value: "encode" },
          { label: "Decode (-shift)", value: "decode" },
        ],
      },
    ],
    (v) => {
      const text = getStringVal(v, "text");
      if (!text.trim()) return { ok: false, error: "Enter text to shift." };
      const rawShift = Math.trunc(getNumberVal(v, "shift", 13));
      const mode = getStringVal(v, "mode", "encode");
      const effShift = (((mode === "decode" ? -rawShift : rawShift) % 26) + 26) % 26;
      const shiftFn = (str: string, s: number) =>
        Array.from(str)
          .map((ch) => {
            const c = ch.charCodeAt(0);
            if (c >= 65 && c <= 90) return String.fromCharCode(65 + ((c - 65 + s) % 26));
            if (c >= 97 && c <= 122) return String.fromCharCode(97 + ((c - 97 + s) % 26));
            return ch;
          })
          .join("");
      const output = shiftFn(text, effShift);
      const previewTable = Array.from({ length: 5 }, (_, i) => {
        const k = (effShift + i) % 26 || 13;
        return [`Shift ${k}`, shiftFn(text.slice(0, 60), k)];
      });
      return {
        ok: true,
        outputText: output,
        outputLabel: `Shifted Output (net +${effShift})`,
        table: {
          title: "Quick Shift Reference",
          headers: ["Shift", "Preview"],
          rows: previewTable,
        },
      };
    },
  ),

  // 8
  textSpec(
    "reverse-text-lines",
    "Reverse Text, Words & Lines",
    "Reverse character order, reverse word sequence within lines, or flip line ordering top-to-bottom safely.",
    ["reverse text", "flip lines", "reverse words", "backwards text"],
    [
      {
        key: "text",
        label: "Input Text",
        type: "textarea",
        defaultValue: "First line\nSecond line\nThird line",
        rows: 4,
      },
      {
        key: "mode",
        label: "Reverse Mode",
        type: "select",
        defaultValue: "chars",
        options: [
          { label: "Reverse All Characters", value: "chars" },
          { label: "Reverse Characters Per Line", value: "chars-per-line" },
          { label: "Reverse Word Order Per Line", value: "words" },
          { label: "Reverse Line Order (Bottom-to-Top)", value: "lines" },
        ],
      },
    ],
    (v) => {
      const text = getStringVal(v, "text");
      if (!text) return { ok: false, error: "Enter text to reverse." };
      const mode = getStringVal(v, "mode", "chars");
      let output = "";
      if (mode === "chars") output = Array.from(text).reverse().join("");
      else if (mode === "chars-per-line")
        output = text
          .split(/\r?\n/)
          .map((l) => Array.from(l).reverse().join(""))
          .join("\n");
      else if (mode === "words")
        output = text
          .split(/\r?\n/)
          .map((l) => l.trim().split(/\s+/).reverse().join(" "))
          .join("\n");
      else output = text.split(/\r?\n/).reverse().join("\n");
      return { ok: true, outputText: output, outputLabel: "Reversed Output" };
    },
  ),

  // 9
  textSpec(
    "line-numberer-prefix-suffix",
    "Add Line Numbers, Prefix & Suffix",
    "Prepend zero-padded line numbers and wrap every line with custom prefixes and suffixes for code or lists.",
    ["line numbers", "add prefix", "add suffix", "wrap lines", "prepend"],
    [
      {
        key: "text",
        label: "Lines",
        type: "textarea",
        defaultValue: "alpha\nbeta\ngamma",
        rows: 5,
      },
      { key: "addNumbers", label: "Prepend line numbers", type: "checkbox", defaultValue: true },
      { key: "startAt", label: "Start Number", type: "number", defaultValue: 1, min: 0 },
      {
        key: "padWidth",
        label: "Zero-Pad Digits",
        type: "number",
        defaultValue: 2,
        min: 1,
        max: 6,
      },
      { key: "numberSep", label: "Number Separator", type: "text", defaultValue: ". " },
      { key: "prefix", label: "Line Prefix", type: "text", defaultValue: "" },
      { key: "suffix", label: "Line Suffix", type: "text", defaultValue: "" },
      {
        key: "skipEmpty",
        label: "Skip numbering blank lines",
        type: "checkbox",
        defaultValue: true,
      },
    ],
    (v) => {
      const text = getStringVal(v, "text");
      if (!text.trim()) return { ok: false, error: "Enter at least one line." };
      const addNumbers = getBoolVal(v, "addNumbers", true);
      let num = Math.trunc(getNumberVal(v, "startAt", 1));
      const padWidth = Math.max(1, Math.min(8, Math.trunc(getNumberVal(v, "padWidth", 2))));
      const numberSep = getStringVal(v, "numberSep", ". ");
      const prefix = getStringVal(v, "prefix", "");
      const suffix = getStringVal(v, "suffix", "");
      const skipEmpty = getBoolVal(v, "skipEmpty", true);
      const out = text
        .split(/\r?\n/)
        .map((line) => {
          if (skipEmpty && !line.trim()) return line;
          const numStr = addNumbers ? `${String(num++).padStart(padWidth, "0")}${numberSep}` : "";
          return `${numStr}${prefix}${line}${suffix}`;
        })
        .join("\n");
      return { ok: true, outputText: out, outputLabel: "Formatted Lines" };
    },
  ),

  // 10
  textSpec(
    "extract-emails-urls-phones",
    "Extract Emails, URLs, Phones & IPs",
    "Pull deduplicated email addresses, HTTP/HTTPS URLs, phone numbers, IPv4 addresses, or hashtags from raw text.",
    ["extract emails", "extract urls", "phone extractor", "ip extractor", "scrape text"],
    [
      {
        key: "text",
        label: "Raw Text",
        type: "textarea",
        defaultValue:
          "Contact support@example.org or sales@company.co.uk. Visit https://example.org/docs?ref=home. Server 192.168.1.10, backup +1 (555) 234-5678 #release",
        rows: 5,
      },
      {
        key: "kind",
        label: "Entity to Extract",
        type: "select",
        defaultValue: "emails",
        options: [
          { label: "Email Addresses", value: "emails" },
          { label: "URLs (http/https)", value: "urls" },
          { label: "Phone Numbers", value: "phones" },
          { label: "IPv4 Addresses", value: "ips" },
          { label: "Hashtags (#tag)", value: "hashtags" },
        ],
      },
      { key: "dedupe", label: "Remove duplicates", type: "checkbox", defaultValue: true },
    ],
    (v) => {
      const text = getStringVal(v, "text");
      if (!text.trim()) return { ok: false, error: "Paste text containing entities to extract." };
      const kind = getStringVal(v, "kind", "emails");
      const dedupe = getBoolVal(v, "dedupe", true);
      const patterns: Record<string, RegExp> = {
        emails: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
        urls: /https?:\/\/[^\s<>"')\]]+/g,
        phones: /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g,
        ips: /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g,
        hashtags: /#[a-zA-Z0-9_]+/g,
      };
      const matches = text.match(patterns[kind] ?? patterns["emails"]!) ?? [];
      const items = dedupe ? Array.from(new Set(matches.map((m) => m.trim()))) : matches;
      return {
        ok: true,
        outputText: items.join("\n"),
        outputLabel: `Extracted ${kind} (${items.length})`,
        metrics: [{ label: "Matches Found", value: String(items.length), tone: "accent" }],
        warnings: items.length === 0 ? [`No ${kind} matched in the provided text.`] : [],
      };
    },
    { capabilities: ["text-analysis", "extract"] },
  ),

  // 11
  textSpec(
    "invisible-char-cleaner",
    "Invisible Character & Unicode Cleaner",
    "Detect and strip zero-width spaces (ZWSP), BOM, non-breaking spaces, soft hyphens, and bidi control characters.",
    ["invisible characters", "zero width space", "zwsp", "bom", "nbsp", "clean hidden characters"],
    [
      {
        key: "text",
        label: "Text to Inspect & Clean",
        type: "textarea",
        defaultValue: "\uFEFFHello\u200B World\u00A0from\u200D local\u00AD tools",
        rows: 4,
      },
      {
        key: "convertNbsp",
        label: "Convert NBSP (U+00A0) to regular space",
        type: "checkbox",
        defaultValue: true,
      },
    ],
    (v) => {
      const text = getStringVal(v, "text");
      if (!text) return { ok: false, error: "Paste text to inspect for hidden characters." };
      const convertNbsp = getBoolVal(v, "convertNbsp", true);
      const hiddenDefs: [RegExp, string][] = [
        [/\u200B/g, "Zero-Width Space (U+200B)"],
        [/\u200C/g, "Zero-Width Non-Joiner (U+200C)"],
        [/\u200D/g, "Zero-Width Joiner (U+200D)"],
        [/\uFEFF/g, "Byte Order Mark (U+FEFF)"],
        [/\u00AD/g, "Soft Hyphen (U+00AD)"],
        [/[\u202A-\u202E\u2066-\u2069]/g, "Bidi Directional Control"],
        [/\u00A0/g, "Non-Breaking Space (U+00A0)"],
      ];
      const rows: string[][] = [];
      let totalFound = 0;
      for (const [re, label] of hiddenDefs) {
        const count = (text.match(re) ?? []).length;
        if (count > 0) {
          rows.push([label, String(count)]);
          totalFound += count;
        }
      }
      let cleaned = text.replace(
        /[\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF\u00AD]/g,
        "",
      );
      if (convertNbsp) cleaned = cleaned.replace(/\u00A0/g, " ");
      return {
        ok: true,
        outputText: cleaned,
        outputLabel: "Cleaned Text",
        metrics: [
          {
            label: "Hidden Chars Found",
            value: String(totalFound),
            tone: totalFound > 0 ? "warn" : "accent",
          },
        ],
        ...(rows.length > 0
          ? {
              table: {
                title: "Detected Invisible Characters",
                headers: ["Character", "Count"],
                rows,
              },
            }
          : { summary: "No invisible formatting or directional control characters detected." }),
      };
    },
  ),

  // 12
  textSpec(
    "ascii-table-formatter",
    "ASCII & Box Table Formatter",
    "Format CSV, TSV, or pipe-separated rows into neatly aligned monospace ASCII or Unicode box-drawing tables.",
    ["ascii table", "monospace table", "unicode table", "align columns", "readme table"],
    [
      {
        key: "input",
        label: "CSV / TSV / Pipe Data",
        type: "textarea",
        defaultValue:
          "Tool,Category,Speed\nBold Text,Data,Instant\nImage Resize,File,Local\nJSON Lint,Developer,Instant",
        rows: 5,
      },
      {
        key: "boxStyle",
        label: "Border Style",
        type: "select",
        defaultValue: "ascii",
        options: [
          { label: "Classic ASCII (+---+---+)", value: "ascii" },
          { label: "Unicode Box (┌───┬───┐)", value: "unicode" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim();
      if (!raw) return { ok: false, error: "Enter comma, tab, or pipe-separated rows." };
      const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
      const delim = lines[0]?.includes("\t") ? "\t" : lines[0]?.includes("|") ? "|" : ",";
      const grid = lines.map((l) => l.split(delim).map((c) => c.trim()));
      const colCount = Math.max(...grid.map((r) => r.length));
      const widths = Array.from({ length: colCount }, (_, ci) =>
        Math.max(1, ...grid.map((r) => (r[ci] ?? "").length)),
      );
      const boxStyle = getStringVal(v, "boxStyle", "ascii");
      const padRow = (r: string[], sep: string) =>
        `${sep} ${widths.map((w, i) => (r[i] ?? "").padEnd(w, " ")).join(` ${sep} `)} ${sep}`;
      if (boxStyle === "unicode") {
        const top = `┌─${widths.map((w) => "─".repeat(w)).join("─┬─")}─┐`;
        const mid = `├─${widths.map((w) => "─".repeat(w)).join("─┼─")}─┤`;
        const bot = `└─${widths.map((w) => "─".repeat(w)).join("─┴─")}─┘`;
        const linesOut = [top, padRow(grid[0] ?? [], "│")];
        if (grid.length > 1) {
          linesOut.push(mid);
          for (let i = 1; i < grid.length; i++) linesOut.push(padRow(grid[i]!, "│"));
        }
        linesOut.push(bot);
        return { ok: true, outputText: linesOut.join("\n"), outputLabel: "Unicode Table" };
      }
      const rule = `+-${widths.map((w) => "-".repeat(w)).join("-+-")}-+`;
      const linesOut = [rule, padRow(grid[0] ?? [], "|"), rule];
      for (let i = 1; i < grid.length; i++) linesOut.push(padRow(grid[i]!, "|"));
      linesOut.push(rule);
      return { ok: true, outputText: linesOut.join("\n"), outputLabel: "ASCII Table" };
    },
    { inputTypes: ["csv", "text"], outputTypes: ["text"], capabilities: ["formatting"] },
  ),

  // 13
  textSpec(
    "markdown-table-builder",
    "Markdown Table Generator",
    "Convert CSV or tab-separated spreadsheet paste into a clean GitHub-Flavored Markdown table with column alignment.",
    ["markdown table", "gfm table", "csv to markdown", "align markdown"],
    [
      {
        key: "input",
        label: "Spreadsheet / CSV Rows",
        type: "textarea",
        defaultValue: "Feature,Status,Plan\nLocal PDFs,Ready,Free\nBold Generator,Ready,Free",
        rows: 5,
      },
      {
        key: "align",
        label: "Alignment",
        type: "select",
        defaultValue: "left",
        options: [
          { label: "Left (:---)", value: "left" },
          { label: "Center (:---:)", value: "center" },
          { label: "Right (---:)", value: "right" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "input").trim();
      if (!raw) return { ok: false, error: "Paste CSV or TSV rows first." };
      const lines = raw.split(/\r?\n/).filter((l) => l.trim());
      const delim = lines[0]?.includes("\t") ? "\t" : ",";
      const grid = lines.map((l) => l.split(delim).map((c) => c.trim().replace(/\|/g, "\\|")));
      const cols = Math.max(...grid.map((r) => r.length));
      const widths = Array.from({ length: cols }, (_, ci) =>
        Math.max(3, ...grid.map((r) => (r[ci] ?? "").length)),
      );
      const align = getStringVal(v, "align", "left");
      const sepCell = (w: number) =>
        align === "center"
          ? `:${"-".repeat(Math.max(1, w - 2))}:`
          : align === "right"
            ? `${"-".repeat(Math.max(2, w - 1))}:`
            : `:${"-".repeat(Math.max(2, w - 1))}`;
      const fmt = (r: string[]) =>
        `| ${widths.map((w, i) => (r[i] ?? "").padEnd(w, " ")).join(" | ")} |`;
      const out = [
        fmt(grid[0] ?? []),
        `| ${widths.map((w) => sepCell(w)).join(" | ")} |`,
        ...grid.slice(1).map(fmt),
      ];
      return { ok: true, outputText: out.join("\n"), outputLabel: "GFM Markdown Table" };
    },
    {
      inputTypes: ["csv", "text"],
      outputTypes: ["markdown"],
      capabilities: ["markdown", "formatting"],
    },
  ),

  // 14
  textSpec(
    "list-to-delimited-formatter",
    "List to SQL IN / JSON / CSV Converter",
    "Turn a multi-line list of IDs, emails, or items into an SQL IN clause, JSON string array, quoted CSV, or Markdown bullets.",
    ["list converter", "sql in clause", "lines to json", "comma separated", "quotes"],
    [
      {
        key: "text",
        label: "Newline List",
        type: "textarea",
        defaultValue: "ORD-101\nORD-102\nORD-103",
        rows: 5,
      },
      {
        key: "format",
        label: "Target Format",
        type: "select",
        defaultValue: "sql-in",
        options: [
          { label: "SQL IN ('a', 'b', 'c')", value: "sql-in" },
          { label: 'JSON Array (["a", "b"])', value: "json" },
          { label: "Comma-Separated Single Quotes", value: "csv-single" },
          { label: "Comma-Separated Double Quotes", value: "csv-double" },
          { label: "Markdown Bullet List", value: "bullets" },
        ],
      },
      { key: "dedupe", label: "Deduplicate items", type: "checkbox", defaultValue: true },
    ],
    (v) => {
      const itemsRaw = getStringVal(v, "text")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (itemsRaw.length === 0) return { ok: false, error: "Enter at least one non-empty line." };
      const items = getBoolVal(v, "dedupe", true) ? Array.from(new Set(itemsRaw)) : itemsRaw;
      const fmt = getStringVal(v, "format", "sql-in");
      let output = "";
      if (fmt === "sql-in") {
        output = `IN (${items.map((x) => `'${x.replace(/'/g, "''")}'`).join(", ")})`;
      } else if (fmt === "json") {
        output = JSON.stringify(items, null, 2);
      } else if (fmt === "csv-single") {
        output = items.map((x) => `'${x.replace(/'/g, "''")}'`).join(", ");
      } else if (fmt === "csv-double") {
        output = items.map((x) => `"${x.replace(/"/g, '\\"')}"`).join(", ");
      } else {
        output = items.map((x) => `- ${x}`).join("\n");
      }
      return {
        ok: true,
        outputText: output,
        outputLabel: "Formatted Output",
        metrics: [{ label: "Items", value: String(items.length) }],
      };
    },
  ),

  // 15
  textSpec(
    "random-line-shuffler-picker",
    "Random Line Shuffler & Winner Picker",
    "Shuffle any list using cryptographically unbiased Fisher-Yates randomization and optionally draw N unique winners.",
    ["random picker", "shuffle lines", "raffle draw", "randomize list", "fisher yates"],
    [
      {
        key: "text",
        label: "List Items (one per line)",
        type: "textarea",
        defaultValue: "Alice\nBob\nCharlie\nDiana\nEthan",
        rows: 5,
      },
      {
        key: "pickCount",
        label: "Pick N Items (0 = return all shuffled)",
        type: "number",
        defaultValue: 2,
        min: 0,
        max: 1000,
      },
    ],
    (v) => {
      const items = getStringVal(v, "text")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (items.length === 0) return { ok: false, error: "Enter at least one item to shuffle." };
      const arr = [...items];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = cryptoRandomInt(i + 1);
        const tmp = arr[i]!;
        arr[i] = arr[j]!;
        arr[j] = tmp;
      }
      const pick = Math.trunc(getNumberVal(v, "pickCount", 0));
      const finalItems = pick > 0 ? arr.slice(0, Math.min(pick, arr.length)) : arr;
      return {
        ok: true,
        outputText: finalItems.join("\n"),
        outputLabel: pick > 0 ? `Picked ${finalItems.length} Winner(s)` : "Shuffled List",
        metrics: [
          { label: "Total Pool", value: String(items.length) },
          { label: "Selected", value: String(finalItems.length), tone: "accent" },
        ],
      };
    },
  ),

  // 16
  textSpec(
    "list-set-operations",
    "List Comparison & Set Operations",
    "Compare List A and List B to compute Intersection (in both), Union (all unique), A Only, B Only, or Symmetric Difference.",
    ["list compare", "set operations", "intersection", "union", "diff lists", "a minus b"],
    [
      {
        key: "listA",
        label: "List A",
        type: "textarea",
        defaultValue: "apple\nbanana\ncherry\ndate",
        rows: 4,
      },
      {
        key: "listB",
        label: "List B",
        type: "textarea",
        defaultValue: "banana\ndate\nelderberry\nfig",
        rows: 4,
      },
      {
        key: "op",
        label: "Set Operation",
        type: "select",
        defaultValue: "intersection",
        options: [
          { label: "Intersection (A ∩ B)", value: "intersection" },
          { label: "Union (A ∪ B)", value: "union" },
          { label: "Only in A (A \\ B)", value: "a-only" },
          { label: "Only in B (B \\ A)", value: "b-only" },
          { label: "Symmetric Difference (A △ B)", value: "sym-diff" },
        ],
      },
      {
        key: "caseSensitive",
        label: "Case-sensitive matching",
        type: "checkbox",
        defaultValue: false,
      },
    ],
    (v) => {
      const parseList = (raw: string) =>
        raw
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);
      const a = parseList(getStringVal(v, "listA"));
      const b = parseList(getStringVal(v, "listB"));
      if (a.length === 0 && b.length === 0)
        return { ok: false, error: "Provide items in List A or List B." };
      const cs = getBoolVal(v, "caseSensitive", false);
      const norm = (s: string) => (cs ? s : s.toLowerCase());
      const mapA = new Map<string, string>();
      const mapB = new Map<string, string>();
      for (const x of a) if (!mapA.has(norm(x))) mapA.set(norm(x), x);
      for (const x of b) if (!mapB.has(norm(x))) mapB.set(norm(x), x);
      const op = getStringVal(v, "op", "intersection");
      let res: string[] = [];
      if (op === "intersection") {
        res = Array.from(mapA.entries())
          .filter(([k]) => mapB.has(k))
          .map(([, val]) => val);
      } else if (op === "union") {
        const combined = new Map([...mapA.entries()]);
        for (const [k, val] of mapB.entries()) if (!combined.has(k)) combined.set(k, val);
        res = Array.from(combined.values());
      } else if (op === "a-only") {
        res = Array.from(mapA.entries())
          .filter(([k]) => !mapB.has(k))
          .map(([, val]) => val);
      } else if (op === "b-only") {
        res = Array.from(mapB.entries())
          .filter(([k]) => !mapA.has(k))
          .map(([, val]) => val);
      } else {
        const onlyA = Array.from(mapA.entries())
          .filter(([k]) => !mapB.has(k))
          .map(([, val]) => val);
        const onlyB = Array.from(mapB.entries())
          .filter(([k]) => !mapA.has(k))
          .map(([, val]) => val);
        res = [...onlyA, ...onlyB];
      }
      return {
        ok: true,
        outputText: res.join("\n"),
        outputLabel: `Result (${res.length} unique items)`,
        metrics: [
          { label: "List A Unique", value: String(mapA.size) },
          { label: "List B Unique", value: String(mapB.size) },
          { label: "Result Count", value: String(res.length), tone: "accent" },
        ],
      };
    },
  ),

  // 17
  textSpec(
    "anagram-palindrome-checker",
    "Anagram & Palindrome Checker",
    "Test whether two phrases are exact anagrams and check whether a string reads identically forwards and backwards.",
    ["anagram checker", "palindrome checker", "wordplay", "letter frequency"],
    [
      { key: "textA", label: "First Text / Phrase", type: "text", defaultValue: "Dormitory" },
      {
        key: "textB",
        label: "Second Text (for anagram check)",
        type: "text",
        defaultValue: "Dirty room",
      },
      {
        key: "ignoreSpacesPunct",
        label: "Ignore spaces & punctuation",
        type: "checkbox",
        defaultValue: true,
      },
    ],
    (v) => {
      const a = getStringVal(v, "textA").trim();
      const b = getStringVal(v, "textB").trim();
      if (!a) return { ok: false, error: "Enter at least the first phrase." };
      const strip = getBoolVal(v, "ignoreSpacesPunct", true);
      const clean = (s: string) =>
        strip ? s.toLowerCase().replace(/[^a-z0-9]/g, "") : s.toLowerCase();
      const ca = clean(a);
      const cb = clean(b);
      const isPalA = ca.length > 0 && ca === Array.from(ca).reverse().join("");
      const sortedA = Array.from(ca).sort().join("");
      const sortedB = Array.from(cb).sort().join("");
      const isAnagram = Boolean(cb) && sortedA === sortedB;
      return {
        ok: true,
        summary: b
          ? isAnagram
            ? `"${a}" and "${b}" ARE exact anagrams.`
            : `"${a}" and "${b}" are NOT anagrams.`
          : `"${a}" is ${isPalA ? "a palindrome" : "not a palindrome"}.`,
        metrics: [
          {
            label: "Is Palindrome (Text 1)",
            value: isPalA ? "Yes" : "No",
            tone: isPalA ? "accent" : "default",
          },
          {
            label: "Are Anagrams",
            value: b ? (isAnagram ? "Yes" : "No") : "N/A",
            tone: isAnagram ? "accent" : "default",
          },
          { label: "Normalized Length", value: String(ca.length) },
        ],
      };
    },
  ),

  // 18
  textSpec(
    "unicode-codepoint-inspector",
    "Unicode Codepoint & UTF-8 Inspector",
    "Inspect every Unicode character's U+XXXX codepoint, UTF-8 hex byte sequence, and UTF-16 code units.",
    ["unicode inspector", "codepoint", "utf8 bytes", "utf16", "character hex"],
    [{ key: "text", label: "Text or Emoji", type: "text", defaultValue: "Hi 🚀 — Café" }],
    (v) => {
      const text = getStringVal(v, "text");
      if (!text) return { ok: false, error: "Enter at least one character to inspect." };
      const encoder = new TextEncoder();
      const chars = Array.from(text).slice(0, 120);
      const rows = chars.map((ch, i) => {
        const cp = ch.codePointAt(0) ?? 0;
        const utf8 = Array.from(encoder.encode(ch))
          .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
          .join(" ");
        const utf16 = Array.from({ length: ch.length }, (_, idx) =>
          ch.charCodeAt(idx).toString(16).toUpperCase().padStart(4, "0"),
        ).join(" ");
        return [
          String(i + 1),
          ch === " " ? "␣ (space)" : ch,
          `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`,
          utf8,
          utf16,
        ];
      });
      return {
        ok: true,
        table: {
          title: "Character Breakdown",
          headers: ["#", "Char", "Codepoint", "UTF-8 Hex", "UTF-16 Units"],
          rows,
        },
        metrics: [
          { label: "Codepoints", value: String(Array.from(text).length) },
          { label: "UTF-8 Bytes", value: String(encoder.encode(text).length) },
          { label: "JS UTF-16 Length", value: String(text.length) },
        ],
      };
    },
    { outputTypes: ["table"] },
  ),

  // 19
  textSpec(
    "html-entity-codec",
    "HTML Entity Encoder / Decoder",
    "Safely encode reserved HTML characters into entities or decode &amp;, &lt;, numeric, and hex entities back to plain text.",
    ["html entities", "escape html", "unescape html", "entity decoder"],
    [
      {
        key: "text",
        label: "Input",
        type: "textarea",
        defaultValue: `<p class="lead">Fast & "Private" < 1ms</p>`,
        rows: 4,
      },
      {
        key: "mode",
        label: "Mode",
        type: "select",
        defaultValue: "encode",
        options: [
          { label: "Encode HTML Entities", value: "encode" },
          { label: "Decode HTML Entities", value: "decode" },
        ],
      },
    ],
    (v) => {
      const text = getStringVal(v, "text");
      if (!text) return { ok: false, error: "Enter text or HTML entities." };
      const mode = getStringVal(v, "mode", "encode");
      if (mode === "encode") {
        return { ok: true, outputText: escapeHtmlText(text), outputLabel: "Encoded HTML Entities" };
      }
      const named: Record<string, string> = {
        amp: "&",
        lt: "<",
        gt: ">",
        quot: '"',
        apos: "'",
        nbsp: "\u00A0",
        copy: "©",
        reg: "®",
        trade: "™",
        mdash: "—",
        ndash: "–",
        hellip: "…",
      };
      const decoded = text
        .replace(/&#(\d+);/g, (_, dec) => {
          const cp = Number(dec);
          return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : _;
        })
        .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
          const cp = parseInt(hex, 16);
          return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : _;
        })
        .replace(/&([a-zA-Z]+);/g, (m, name) => named[name.toLowerCase()] ?? m);
      return { ok: true, outputText: decoded, outputLabel: "Decoded Plain Text" };
    },
  ),

  // 20
  textSpec(
    "smart-quotes-converter",
    "Smart Quotes ⇄ Straight Quotes Converter",
    "Convert curly typographic quotes, dashes, and ellipses to clean ASCII punctuation or vice versa.",
    ["smart quotes", "curly quotes", "straight quotes", "typography", "clean punctuation"],
    [
      {
        key: "text",
        label: "Text",
        type: "textarea",
        defaultValue: "“Wait,” she said — “isn’t it 100% local…”",
        rows: 4,
      },
      {
        key: "direction",
        label: "Conversion",
        type: "select",
        defaultValue: "to-straight",
        options: [
          { label: "Smart Curly Quotes → Straight ASCII", value: "to-straight" },
          { label: "Straight ASCII → Smart Typographic", value: "to-smart" },
        ],
      },
    ],
    (v) => {
      const text = getStringVal(v, "text");
      if (!text) return { ok: false, error: "Enter text to normalize punctuation." };
      const dir = getStringVal(v, "direction", "to-straight");
      if (dir === "to-straight") {
        const out = text
          .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
          .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
          .replace(/\u2026/g, "...")
          .replace(/[\u2013\u2014]/g, (m) => (m === "\u2014" ? "--" : "-"));
        return { ok: true, outputText: out, outputLabel: "Straight ASCII Output" };
      }
      const out = text
        .replace(/---/g, "—")
        .replace(/--/g, "—")
        .replace(/\.\.\./g, "…")
        .replace(/(^|[\s([{])"/g, "$1“")
        .replace(/"/g, "”")
        .replace(/(^|[\s([{])'/g, "$1‘")
        .replace(/'/g, "’");
      return { ok: true, outputText: out, outputLabel: "Smart Typographic Output" };
    },
  ),

  // 21
  textSpec(
    "text-truncator-social-preview",
    "Smart Text Truncator & Social Limits",
    "Truncate copy cleanly at word boundaries to any character limit and compare against X, LinkedIn, Instagram, and SEO meta limits.",
    ["truncate text", "character limit", "social media length", "tweet length", "ellipsis"],
    [
      {
        key: "text",
        label: "Copy / Post",
        type: "textarea",
        defaultValue:
          "Build fast, privacy-first browser utilities that process files, spreadsheets, and text locally with zero server uploads.",
        rows: 4,
      },
      {
        key: "limit",
        label: "Max Characters",
        type: "number",
        defaultValue: 80,
        min: 10,
        max: 5000,
      },
      { key: "suffix", label: "Ellipsis Suffix", type: "text", defaultValue: "…" },
    ],
    (v) => {
      const text = getStringVal(v, "text").trim();
      if (!text) return { ok: false, error: "Enter text to truncate." };
      const limit = Math.max(5, Math.trunc(getNumberVal(v, "limit", 80)));
      const suffix = getStringVal(v, "suffix", "…");
      let truncated = text;
      if (text.length > limit) {
        const cutLen = Math.max(1, limit - suffix.length);
        const slice = text.slice(0, cutLen);
        const lastSpace = slice.lastIndexOf(" ");
        truncated = `${(lastSpace > cutLen * 0.5 ? slice.slice(0, lastSpace) : slice).trimEnd()}${suffix}`;
      }
      const platforms = [
        ["SEO Meta Title", "60", text.length <= 60 ? "Fits" : `+${text.length - 60} over`],
        ["SEO Meta Description", "155", text.length <= 155 ? "Fits" : `+${text.length - 155} over`],
        ["X / Twitter Post", "280", text.length <= 280 ? "Fits" : `+${text.length - 280} over`],
        ["LinkedIn Post", "3000", text.length <= 3000 ? "Fits" : `+${text.length - 3000} over`],
      ];
      return {
        ok: true,
        outputText: truncated,
        outputLabel: `Truncated Output (${truncated.length}/${limit} chars)`,
        table: {
          title: "Platform Limit Check (Original)",
          headers: ["Platform", "Max", "Status"],
          rows: platforms,
        },
      };
    },
  ),

  // 22
  textSpec(
    "sentence-splitter",
    "Sentence Splitter & Length Analyzer",
    "Split paragraphs into individual numbered sentences without breaking common abbreviations (Dr., Mr., e.g., i.e., v1.2).",
    ["sentence splitter", "break sentences", "sentence length", "prose"],
    [
      {
        key: "text",
        label: "Paragraphs",
        type: "textarea",
        defaultValue:
          "Dr. Smith tested v2.4 today. It ran locally (e.g. without uploads)! Did every check pass? Yes, all 100% passed.",
        rows: 4,
      },
    ],
    (v) => {
      const text = getStringVal(v, "text").trim();
      if (!text) return { ok: false, error: "Enter text to split into sentences." };
      const protectedText = text.replace(
        /\b(Dr|Mr|Mrs|Ms|Prof|Inc|Ltd|St|vs|etc|e\.g|i\.e)\./gi,
        (m) => m.slice(0, -1) + "\uE000",
      );
      const sentences = protectedText
        .split(/(?<=[.!?])\s+(?=[A-Z0-9"“([])/)
        .map((s) => s.replace(/\uE000/g, ".").trim())
        .filter(Boolean);
      const rows = sentences.map((s, i) => [String(i + 1), String(s.split(/\s+/).length), s]);
      return {
        ok: true,
        outputText: sentences.map((s, i) => `${i + 1}. ${s}`).join("\n"),
        outputLabel: "Numbered Sentences",
        table: { title: "Sentence Lengths", headers: ["#", "Words", "Sentence"], rows },
        metrics: [{ label: "Sentences", value: String(sentences.length), tone: "accent" }],
      };
    },
  ),

  // 23
  textSpec(
    "bulk-identifier-converter",
    "Bulk Code Identifier Case Converter",
    "Convert multi-line variable names, headers, or labels into camelCase, PascalCase, snake_case, CONSTANT_CASE, or kebab-case.",
    ["bulk case", "camelcase", "snake_case", "pascalcase", "kebab-case", "variable names"],
    [
      {
        key: "text",
        label: "Identifiers (one per line)",
        type: "textarea",
        defaultValue: "userFirstName\norder_total_amount\nshipping-address-line-1",
        rows: 4,
      },
      {
        key: "target",
        label: "Target Convention",
        type: "select",
        defaultValue: "snake_case",
        options: [
          { label: "snake_case", value: "snake_case" },
          { label: "camelCase", value: "camelCase" },
          { label: "PascalCase", value: "PascalCase" },
          { label: "CONSTANT_CASE", value: "CONSTANT_CASE" },
          { label: "kebab-case", value: "kebab-case" },
        ],
      },
    ],
    (v) => {
      const lines = getStringVal(v, "text")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (lines.length === 0) return { ok: false, error: "Enter at least one identifier." };
      const target = getStringVal(v, "target", "snake_case");
      const convert = (item: string) => {
        const w = splitIdentifierWords(item);
        if (w.length === 0) return item;
        if (target === "snake_case") return w.join("_");
        if (target === "CONSTANT_CASE") return w.join("_").toUpperCase();
        if (target === "kebab-case") return w.join("-");
        if (target === "PascalCase")
          return w.map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join("");
        return (
          w[0]! +
          w
            .slice(1)
            .map((x) => x.charAt(0).toUpperCase() + x.slice(1))
            .join("")
        );
      };
      const out = lines.map(convert);
      return {
        ok: true,
        outputText: out.join("\n"),
        outputLabel: `Converted (${target})`,
      };
    },
  ),

  // 24
  textSpec(
    "regex-match-extractor",
    "Regex Match & Capture Group Extractor",
    "Run a custom RegExp pattern across text and export all matches or specific capture groups cleanly.",
    ["regex extract", "capture group", "grep text", "extract pattern"],
    [
      {
        key: "text",
        label: "Input Text",
        type: "textarea",
        defaultValue: "Order #A-104 ($42.50)\nOrder #B-209 ($18.00)\nOrder #A-104 ($42.50)",
        rows: 4,
      },
      {
        key: "pattern",
        label: "RegExp Pattern",
        type: "text",
        defaultValue: "#([A-Z]-\\d+)\\s+\\(\\$([\\d.]+)\\)",
      },
      {
        key: "group",
        label: "Capture Group (0 = full match)",
        type: "number",
        defaultValue: 1,
        min: 0,
        max: 10,
      },
      { key: "dedupe", label: "Unique matches only", type: "checkbox", defaultValue: true },
    ],
    (v) => {
      const text = getStringVal(v, "text");
      const pattern = getStringVal(v, "pattern");
      if (!pattern) return { ok: false, error: "Enter a regular expression pattern." };
      const safetyCheck = validateRegexSafety(pattern);
      if (!safetyCheck.ok) return { ok: false, error: safetyCheck.error };
      let re: RegExp;
      try {
        re = new RegExp(pattern, "gm");
      } catch (err) {
        return {
          ok: false,
          error: `Invalid regex: ${err instanceof Error ? err.message : "syntax error"}`,
        };
      }
      const groupIdx = Math.max(0, Math.trunc(getNumberVal(v, "group", 0)));
      const found: string[] = [];
      for (const m of text.matchAll(re)) {
        const val = m[groupIdx];
        if (val !== undefined) found.push(val);
        if (found.length >= 10000) break;
      }
      const result = getBoolVal(v, "dedupe", true) ? Array.from(new Set(found)) : found;
      return {
        ok: true,
        outputText: result.join("\n"),
        outputLabel: `Extracted Matches (${result.length})`,
        metrics: [{ label: "Matches", value: String(result.length), tone: "accent" }],
      };
    },
  ),

  // 25
  textSpec(
    "speed-reader-tokenizer",
    "RSVP Speed Reading Pacing Planner",
    "Break any passage into timed RSVP reading frames with Optimal Recognition Point (ORP) pivot indices and WPM pacing.",
    ["speed reading", "rsvp", "wpm", "reading pace", "orp"],
    [
      {
        key: "text",
        label: "Passage",
        type: "textarea",
        defaultValue:
          "Focused reading accelerates comprehension when pauses occur cleanly at punctuation.",
        rows: 4,
      },
      {
        key: "wpm",
        label: "Target Speed (WPM)",
        type: "number",
        defaultValue: 300,
        min: 100,
        max: 1000,
      },
    ],
    (v) => {
      const words = getStringVal(v, "text").trim().split(/\s+/).filter(Boolean);
      if (words.length === 0) return { ok: false, error: "Enter text to pace." };
      const wpm = Math.max(100, Math.min(1200, getNumberVal(v, "wpm", 300)));
      const baseMs = Math.round(60000 / wpm);
      let totalMs = 0;
      const rows = words.slice(0, 60).map((w, idx) => {
        const extra = /[.!?]$/.test(w) ? 1.8 : /[,;:]$/.test(w) ? 1.35 : w.length > 9 ? 1.25 : 1;
        const ms = Math.round(baseMs * extra);
        totalMs += ms;
        const pivot = Math.min(w.length - 1, Math.floor(w.length * 0.35));
        const highlighted = `${w.slice(0, pivot)}[${w.charAt(pivot)}]${w.slice(pivot + 1)}`;
        return [String(idx + 1), highlighted, `${ms} ms`];
      });
      const estSeconds = Math.round((words.length / wpm) * 60);
      return {
        ok: true,
        summary: `${words.length} words at ${wpm} WPM ≈ ${estSeconds}s reading time.`,
        table: {
          title: "Paced Token Schedule (first 60 words)",
          headers: ["#", "ORP Pivot", "Delay"],
          rows,
        },
        metrics: [
          { label: "Total Words", value: String(words.length) },
          { label: "Est. Time", value: `${estSeconds}s`, tone: "accent" },
        ],
      };
    },
  ),

  // 26
  textSpec(
    "essay-outline-builder",
    "Essay & Article Outline Builder",
    "Generate a structured Markdown essay outline from your thesis statement, key arguments, and counterargument.",
    ["essay outline", "article outline", "thesis", "academic writing", "structure"],
    [
      {
        key: "title",
        label: "Working Title",
        type: "text",
        defaultValue: "Why Local-First Software Protects User Privacy",
      },
      {
        key: "thesis",
        label: "Thesis Statement",
        type: "textarea",
        defaultValue:
          "Running tools directly in the client browser eliminates third-party data exposure while reducing latency.",
        rows: 2,
      },
      {
        key: "points",
        label: "Main Arguments (one per line)",
        type: "textarea",
        defaultValue:
          "Zero server file transfers reduce breach surface\nOffline/instant feedback improves productivity\nTransparent browser sandboxing builds user trust",
        rows: 3,
      },
      {
        key: "counter",
        label: "Counterargument & Rebuttal",
        type: "text",
        defaultValue:
          "Large workloads need hardware, yet WebAssembly and modern JS handle everyday files effortlessly.",
      },
    ],
    (v) => {
      const title = getStringVal(v, "title").trim();
      const thesis = getStringVal(v, "thesis").trim();
      const points = getStringVal(v, "points")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const counter = getStringVal(v, "counter").trim();
      if (!title || !thesis || points.length === 0) {
        return { ok: false, error: "Provide a title, thesis, and at least one main argument." };
      }
      const md = [
        `# ${title}`,
        ``,
        `## I. Introduction`,
        `- **Hook:** Context and relevance of ${title.toLowerCase()}`,
        `- **Thesis Statement:** ${thesis}`,
        ``,
        ...points.map(
          (p, i) =>
            `## ${["II", "III", "IV", "V", "VI"][i] ?? `Section ${i + 2}`}. Argument ${i + 1}: ${p}\n- Topic sentence connecting back to thesis\n- Supporting evidence / concrete example\n- Analysis & transition`,
        ),
        ...(counter ? [``, `## Counterargument & Rebuttal`, `- ${counter}`] : []),
        ``,
        `## Conclusion`,
        `- Restate thesis in fresh phrasing`,
        `- Synthesize ${points.length} core arguments and closing takeaway`,
      ].join("\n");
      return {
        ok: true,
        outputText: md,
        outputLabel: "Markdown Essay Outline",
        download: {
          filename: "essay-outline.md",
          mimeType: "text/markdown;charset=utf-8",
          content: md,
        },
      };
    },
    { outputTypes: ["markdown"] },
  ),

  // 27
  textSpec(
    "meeting-notes-action-extractor",
    "Meeting Notes & Action Items Parser",
    "Extract TODO action items, owners (@name), decisions, and open questions from unstructured meeting notes.",
    ["meeting notes", "action items", "todo extractor", "decisions", "minutes"],
    [
      {
        key: "notes",
        label: "Raw Meeting Notes",
        type: "textarea",
        defaultValue:
          "DECISION: Ship v3 on Friday.\nTODO @Sam finalize sitemap by Thursday\nACTION @Maya run Playwright regression tests\nQuestion: Do we need extra redirects?\nNote: Keep all processing local.",
        rows: 6,
      },
    ],
    (v) => {
      const lines = getStringVal(v, "notes")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length === 0) return { ok: false, error: "Paste meeting notes to parse." };
      const actions: string[] = [];
      const decisions: string[] = [];
      const questions: string[] = [];
      for (const line of lines) {
        if (/^(todo|action|\[\s*\]|-\s*\[\s*\])/i.test(line) || /@\w+/.test(line)) {
          actions.push(line.replace(/^(todo|action):?\s*/i, ""));
        } else if (/^(decision|decided|agreed):?/i.test(line)) {
          decisions.push(line.replace(/^(decision|decided|agreed):?\s*/i, ""));
        } else if (line.endsWith("?") || /^question:?/i.test(line)) {
          questions.push(line.replace(/^question:?\s*/i, ""));
        }
      }
      const md = [
        `## Action Items (${actions.length})`,
        ...(actions.length ? actions.map((a) => `- [ ] ${a}`) : ["- None detected"]),
        ``,
        `## Decisions (${decisions.length})`,
        ...(decisions.length ? decisions.map((d) => `- ${d}`) : ["- None detected"]),
        ``,
        `## Open Questions (${questions.length})`,
        ...(questions.length ? questions.map((q) => `- ${q}`) : ["- None detected"]),
      ].join("\n");
      return {
        ok: true,
        outputText: md,
        outputLabel: "Structured Meeting Summary",
        metrics: [
          { label: "Action Items", value: String(actions.length), tone: "accent" },
          { label: "Decisions", value: String(decisions.length) },
          { label: "Questions", value: String(questions.length) },
        ],
      };
    },
  ),

  // 28
  textSpec(
    "changelog-generator",
    "Keep-a-Changelog Release Generator",
    "Group commit or release bullet lines (feat:, fix:, docs:, breaking:) into a clean Keep-a-Changelog Markdown section.",
    ["changelog", "release notes", "keep a changelog", "conventional commits"],
    [
      { key: "version", label: "Version", type: "text", defaultValue: "1.4.0" },
      { key: "date", label: "Release Date", type: "date", defaultValue: "2026-04-01" },
      {
        key: "entries",
        label: "Commits / Changes (one per line)",
        type: "textarea",
        defaultValue:
          "feat: Add Bold Text Generator with HTML escaping\nfeat: Add Smart Image Recommendations\nfix: Guard SSR footer hydration timestamp\ndocs: Update README tool inventory",
        rows: 5,
      },
    ],
    (v) => {
      const version = getStringVal(v, "version").trim() || "1.0.0";
      const date = getStringVal(v, "date").trim() || "2026-01-01";
      const lines = getStringVal(v, "entries")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (lines.length === 0) return { ok: false, error: "Enter at least one change entry." };
      const added: string[] = [];
      const fixed: string[] = [];
      const changed: string[] = [];
      for (const l of lines) {
        if (/^(feat|add|added)[:(\s]/i.test(l)) added.push(l.replace(/^[^:]+:\s*/, ""));
        else if (/^(fix|bug|hotfix)[:(\s]/i.test(l)) fixed.push(l.replace(/^[^:]+:\s*/, ""));
        else changed.push(l.replace(/^[^:]+:\s*/, ""));
      }
      const sections = [`## [${version}] - ${date}`];
      if (added.length) sections.push("", "### Added", ...added.map((x) => `- ${x}`));
      if (changed.length) sections.push("", "### Changed", ...changed.map((x) => `- ${x}`));
      if (fixed.length) sections.push("", "### Fixed", ...fixed.map((x) => `- ${x}`));
      const out = sections.join("\n");
      return {
        ok: true,
        outputText: out,
        outputLabel: "CHANGELOG.md Entry",
        download: {
          filename: `CHANGELOG-${version}.md`,
          mimeType: "text/markdown;charset=utf-8",
          content: out,
        },
      };
    },
    { outputTypes: ["markdown"] },
  ),

  // 29
  textSpec(
    "readme-markdown-generator",
    "Project README.md Generator",
    "Generate a complete GitHub README.md template with badges, installation steps, usage examples, and license block.",
    ["readme generator", "github readme", "documentation template", "markdown"],
    [
      { key: "project", label: "Project Name", type: "text", defaultValue: "my-local-toolkit" },
      {
        key: "tagline",
        label: "One-Line Description",
        type: "text",
        defaultValue: "Fast, privacy-first CLI and web utilities.",
      },
      {
        key: "installCmd",
        label: "Install Command",
        type: "text",
        defaultValue: "npm install my-local-toolkit",
      },
      {
        key: "usageCode",
        label: "Usage Snippet",
        type: "textarea",
        defaultValue: "npx my-local-toolkit --input file.csv",
        rows: 2,
      },
      { key: "license", label: "License", type: "text", defaultValue: "MIT" },
    ],
    (v) => {
      const name = getStringVal(v, "project").trim();
      if (!name) return { ok: false, error: "Enter a project name." };
      const tagline = getStringVal(v, "tagline").trim();
      const installCmd = getStringVal(v, "installCmd").trim() || `npm install ${name}`;
      const usage = getStringVal(v, "usageCode").trim();
      const license = getStringVal(v, "license").trim() || "MIT";
      const md = [
        `# ${name}`,
        ``,
        tagline,
        ``,
        `## Installation`,
        ``,
        "```bash",
        installCmd,
        "```",
        ``,
        `## Usage`,
        ``,
        "```bash",
        usage || `${name} --help`,
        "```",
        ``,
        `## License`,
        ``,
        `Distributed under the ${license} License.`,
      ].join("\n");
      return {
        ok: true,
        outputText: md,
        outputLabel: "README.md",
        download: { filename: "README.md", mimeType: "text/markdown;charset=utf-8", content: md },
      };
    },
    { outputTypes: ["markdown"] },
  ),

  // 30
  textSpec(
    "bibtex-ris-converter",
    "BibTeX ⇄ RIS & CSL-JSON Converter",
    "Parse BibTeX academic references and convert them into RIS (EndNote/Zotero) or structured CSL-JSON records.",
    ["bibtex", "ris", "zotero", "endnote", "academic citation", "csl json"],
    [
      {
        key: "bibtex",
        label: "BibTeX Entry",
        type: "textarea",
        defaultValue: `@article{knuth1984,\n  author = {Donald E. Knuth},\n  title = {Literate Programming},\n  journal = {The Computer Journal},\n  year = {1984},\n  volume = {27},\n  pages = {97--111}\n}`,
        rows: 6,
      },
      {
        key: "target",
        label: "Output Format",
        type: "select",
        defaultValue: "ris",
        options: [
          { label: "RIS (.ris)", value: "ris" },
          { label: "CSL-JSON", value: "csl-json" },
        ],
      },
    ],
    (v) => {
      const raw = getStringVal(v, "bibtex").trim();
      const headerMatch = raw.match(/@(\w+)\s*\{\s*([^,]+),([\s\S]*)\}/);
      if (!headerMatch)
        return {
          ok: false,
          error: "Invalid BibTeX syntax. Expected @type{key, field={value}, ...}.",
        };
      const [, bibType = "article", key = "ref", body = ""] = headerMatch;
      const fields: Record<string, string> = {};
      for (const m of body.matchAll(/(\w+)\s*=\s*(?:\{([^{}]*)\}|"([^"]*)")/g)) {
        if (m[1]) fields[m[1].toLowerCase()] = (m[2] ?? m[3] ?? "").trim();
      }
      const target = getStringVal(v, "target", "ris");
      if (target === "csl-json") {
        const authors = (fields["author"] ?? "")
          .split(/\s+and\s+/i)
          .filter(Boolean)
          .map((a) => ({ literal: a.trim() }));
        const csl = [
          {
            id: key.trim(),
            type: bibType.toLowerCase() === "book" ? "book" : "article-journal",
            title: fields["title"] ?? "",
            author: authors,
            "container-title": fields["journal"] ?? fields["booktitle"] ?? "",
            issued: fields["year"] ? { "date-parts": [[Number(fields["year"])]] } : undefined,
            volume: fields["volume"],
            page: fields["pages"],
          },
        ];
        return { ok: true, outputText: JSON.stringify(csl, null, 2), outputLabel: "CSL-JSON" };
      }
      const risLines = [
        `TY  - ${bibType.toLowerCase() === "book" ? "BOOK" : "JOUR"}`,
        `ID  - ${key.trim()}`,
        ...(fields["author"] ?? "")
          .split(/\s+and\s+/i)
          .filter(Boolean)
          .map((a) => `AU  - ${a.trim()}`),
        ...(fields["title"] ? [`TI  - ${fields["title"]}`] : []),
        ...(fields["journal"] ? [`JO  - ${fields["journal"]}`] : []),
        ...(fields["year"] ? [`PY  - ${fields["year"]}`] : []),
        ...(fields["volume"] ? [`VL  - ${fields["volume"]}`] : []),
        ...(fields["pages"] ? [`SP  - ${fields["pages"]}`] : []),
        "ER  - ",
      ];
      return {
        ok: true,
        outputText: risLines.join("\n"),
        outputLabel: "RIS Format",
        download: {
          filename: `${key.trim()}.ris`,
          mimeType: "application/x-research-info-systems",
          content: risLines.join("\n"),
        },
      };
    },
    { outputTypes: ["text", "json"] },
  ),

  // 31
  textSpec(
    "syllable-haiku-counter",
    "Syllable & Haiku (5-7-5) Checker",
    "Count syllables per line and word, and test whether three-line poems match the classic 5-7-5 Haiku structure.",
    ["syllable counter", "haiku checker", "5 7 5", "poetry meter"],
    [
      {
        key: "text",
        label: "Poem or Lines",
        type: "textarea",
        defaultValue: "Silent autumn wind\nLeaves drift softly to the ground\nWinter waits nearby",
        rows: 4,
      },
    ],
    (v) => {
      const lines = getStringVal(v, "text")
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0);
      if (lines.length === 0) return { ok: false, error: "Enter lines to count syllables." };
      const counts = lines.map((line) => {
        const words = line.match(/[a-zA-Z]+/g) ?? [];
        const sum = words.reduce((acc, w) => acc + countWordSyllables(w), 0);
        return { line, sum, words: words.length };
      });
      const isHaiku =
        counts.length === 3 && counts[0]?.sum === 5 && counts[1]?.sum === 7 && counts[2]?.sum === 5;
      const pattern = counts.map((c) => c.sum).join("-");
      return {
        ok: true,
        summary:
          counts.length === 3
            ? isHaiku
              ? "Valid 5-7-5 Haiku pattern."
              : `Pattern is ${pattern} (classic Haiku is 5-7-5).`
            : `Syllable pattern: ${pattern}`,
        table: {
          title: "Line-by-Line Syllables",
          headers: ["Line", "Syllables", "Words", "Text"],
          rows: counts.map((c, i) => [String(i + 1), String(c.sum), String(c.words), c.line]),
        },
        metrics: [
          { label: "Pattern", value: pattern, tone: isHaiku ? "accent" : "default" },
          { label: "Total Syllables", value: String(counts.reduce((a, b) => a + b.sum, 0)) },
        ],
      };
    },
  ),

  // 32
  textSpec(
    "remove-diacritics-accents",
    "Remove Accents & Diacritics (ASCII Fold)",
    "Normalize accented Unicode letters (é, ü, ñ, ç, ł, ø) into clean ASCII equivalents for slugs, imports, and search.",
    ["remove accents", "strip diacritics", "ascii fold", "unicode normalize"],
    [
      {
        key: "text",
        label: "Text with Accents",
        type: "textarea",
        defaultValue: "Crème brûlée, São Paulo, Łódź, København, naïve façade",
        rows: 4,
      },
    ],
    (v) => {
      const text = getStringVal(v, "text");
      if (!text.trim()) return { ok: false, error: "Enter text to fold to ASCII." };
      const extraMap: Record<string, string> = {
        ł: "l",
        Ł: "L",
        ø: "o",
        Ø: "O",
        đ: "d",
        Đ: "D",
        ß: "ss",
        æ: "ae",
        Æ: "AE",
        œ: "oe",
        Œ: "OE",
      };
      const out = text
        .replace(/[łŁøØđĐßæÆœŒ]/g, (m) => extraMap[m] ?? m)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return { ok: true, outputText: out, outputLabel: "ASCII-Folded Output" };
    },
  ),

  // 33
  textSpec(
    "homoglyph-confusable-detector",
    "Homoglyph & Lookalike Spoof Detector",
    "Detect non-ASCII Cyrillic or Greek lookalike characters (e.g. Cyrillic 'а' vs Latin 'a') hidden inside domains or identifiers.",
    ["homoglyph", "confusable", "spoof domain", "idn", "cyrillic lookalike"],
    [{ key: "text", label: "Domain or Identifier", type: "text", defaultValue: "аpple.com" }],
    (v) => {
      const text = getStringVal(v, "text");
      if (!text.trim())
        return { ok: false, error: "Enter a domain, email, or identifier to inspect." };
      const confusables: Record<string, string> = {
        "\u0430": "Latin a (Cyrillic а U+0430)",
        "\u0435": "Latin e (Cyrillic е U+0435)",
        "\u043E": "Latin o (Cyrillic о U+043E)",
        "\u0440": "Latin p (Cyrillic р U+0440)",
        "\u0441": "Latin c (Cyrillic с U+0441)",
        "\u0443": "Latin y (Cyrillic у U+0443)",
        "\u0445": "Latin x (Cyrillic х U+0445)",
        "\u0456": "Latin i (Cyrillic і U+0456)",
        "\u03BF": "Latin o (Greek ο U+03BF)",
        "\u03B1": "Latin a (Greek α U+03B1)",
      };
      const hits: string[][] = [];
      Array.from(text).forEach((ch, idx) => {
        const code = ch.codePointAt(0) ?? 0;
        if (code > 127) {
          hits.push([
            String(idx + 1),
            ch,
            `U+${code.toString(16).toUpperCase().padStart(4, "0")}`,
            confusables[ch] ?? "Non-ASCII Unicode char",
          ]);
        }
      });
      return {
        ok: true,
        summary:
          hits.length > 0
            ? `Warning: Found ${hits.length} non-ASCII character(s)!`
            : "All characters are pure ASCII.",
        metrics: [
          {
            label: "Non-ASCII Chars",
            value: String(hits.length),
            tone: hits.length > 0 ? "warn" : "accent",
          },
        ],
        ...(hits.length > 0
          ? {
              table: {
                title: "Suspect Characters",
                headers: ["Pos", "Char", "Codepoint", "Note"],
                rows: hits,
              },
            }
          : {}),
      };
    },
    { capabilities: ["security", "text-analysis"] },
  ),

  // 34
  textSpec(
    "fake-test-data-generator",
    "Synthetic Test Dataset Generator",
    "Generate clean synthetic user/order test rows in CSV or JSON format for local prototyping, QA, and seeding.",
    ["fake data", "mock data", "seed csv", "test users", "sample json"],
    [
      { key: "count", label: "Rows (1–100)", type: "number", defaultValue: 10, min: 1, max: 100 },
      {
        key: "format",
        label: "Output Format",
        type: "select",
        defaultValue: "csv",
        options: [
          { label: "CSV", value: "csv" },
          { label: "JSON", value: "json" },
        ],
      },
    ],
    (v) => {
      const count = Math.max(1, Math.min(100, Math.trunc(getNumberVal(v, "count", 10))));
      const format = getStringVal(v, "format", "csv");
      const firstNames = [
        "Maya",
        "Liam",
        "Noah",
        "Sofia",
        "Aria",
        "Ethan",
        "Zara",
        "Lucas",
        "Nadia",
        "Owen",
      ];
      const lastNames = [
        "Patel",
        "Chen",
        "Silva",
        "Brooks",
        "Khan",
        "Meyer",
        "Kim",
        "Diaz",
        "Ross",
        "Vega",
      ];
      const roles = ["Analyst", "Designer", "Engineer", "Manager", "Researcher"];
      const records = Array.from({ length: count }, (_, i) => {
        const fn = firstNames[cryptoRandomInt(firstNames.length)]!;
        const ln = lastNames[cryptoRandomInt(lastNames.length)]!;
        const role = roles[cryptoRandomInt(roles.length)]!;
        return {
          id: i + 1001,
          name: `${fn} ${ln}`,
          email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i + 1}@example.test`,
          role,
          score: 65 + cryptoRandomInt(35),
        };
      });
      const out =
        format === "json"
          ? JSON.stringify(records, null, 2)
          : [
              "id,name,email,role,score",
              ...records.map((r) => `${r.id},${r.name},${r.email},${r.role},${r.score}`),
            ].join("\n");
      return {
        ok: true,
        outputText: out,
        outputLabel: `Synthetic ${format.toUpperCase()} (${count} rows)`,
        download: {
          filename: `test-data.${format}`,
          mimeType: format === "json" ? "application/json" : "text/csv;charset=utf-8",
          content: out,
        },
      };
    },
    { outputTypes: ["csv", "json"] },
  ),

  // 35
  textSpec(
    "pii-text-redactor",
    "PII Redactor (Emails / Phones / Cards / IPs)",
    "Scrub emails, phone numbers, IPv4 addresses, and card-like digit sequences locally before sharing logs or transcripts.",
    ["redact pii", "anonymize text", "mask email", "scrub logs", "privacy redactor"],
    [
      {
        key: "text",
        label: "Text or Support Log",
        type: "textarea",
        defaultValue:
          "User alice@company.com called from 555-394-1122 (IP 10.24.8.19). Refund note sent.",
        rows: 4,
      },
      { key: "redactEmails", label: "Redact emails", type: "checkbox", defaultValue: true },
      { key: "redactPhones", label: "Redact phone numbers", type: "checkbox", defaultValue: true },
      { key: "redactIps", label: "Redact IPv4 addresses", type: "checkbox", defaultValue: true },
    ],
    (v) => {
      let text = getStringVal(v, "text");
      if (!text.trim()) return { ok: false, error: "Paste text or logs to redact." };
      let count = 0;
      if (getBoolVal(v, "redactEmails", true)) {
        text = text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, () => {
          count++;
          return "[REDACTED_EMAIL]";
        });
      }
      if (getBoolVal(v, "redactIps", true)) {
        text = text.replace(
          /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g,
          () => {
            count++;
            return "[REDACTED_IP]";
          },
        );
      }
      if (getBoolVal(v, "redactPhones", true)) {
        text = text.replace(
          /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/g,
          () => {
            count++;
            return "[REDACTED_PHONE]";
          },
        );
      }
      return {
        ok: true,
        outputText: text,
        outputLabel: "Redacted Output",
        metrics: [{ label: "Items Redacted", value: String(count), tone: "accent" }],
      };
    },
    { capabilities: ["privacy", "security"] },
  ),

  // 36
  textSpec(
    "keyword-density-checker",
    "SEO Keyword Density Checker",
    "Check exact target keyword count, density percentage, and recommended SEO range (0.5%–2.5%) for any article.",
    ["keyword density", "seo copy", "keyword count", "content optimization"],
    [
      {
        key: "text",
        label: "Article Copy",
        type: "textarea",
        defaultValue:
          "Local PDF tools let you merge PDFs privately. Because local PDF tools run in your browser, your PDF files never leave your computer.",
        rows: 4,
      },
      {
        key: "keyword",
        label: "Target Keyword / Phrase",
        type: "text",
        defaultValue: "local pdf tools",
      },
    ],
    (v) => {
      const text = getStringVal(v, "text").trim();
      const kw = getStringVal(v, "keyword").trim().toLowerCase();
      if (!text || !kw)
        return { ok: false, error: "Provide both article text and a target keyword." };
      const totalWords = (text.match(/[a-zA-Z0-9'-]+/g) ?? []).length;
      const escapedKw = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const matches = text.toLowerCase().match(new RegExp(`\\b${escapedKw}\\b`, "g")) ?? [];
      const kwWords = kw.split(/\s+/).length;
      const density = totalWords > 0 ? ((matches.length * kwWords) / totalWords) * 100 : 0;
      return {
        ok: true,
        summary:
          density > 3.5
            ? "High density — consider varying phrasing so copy reads naturally."
            : density >= 0.5
              ? "Balanced keyword density for natural SEO readability."
              : "Low density — target phrase appears infrequently.",
        metrics: [
          { label: "Exact Matches", value: String(matches.length), tone: "accent" },
          { label: "Keyword Density", value: `${density.toFixed(2)}%` },
          { label: "Total Words", value: String(totalWords) },
        ],
      };
    },
  ),

  // 37
  textSpec(
    "text-prompt-chunker",
    "Document & Prompt Text Chunker",
    "Split long documents into fixed-size character or approximate-token chunks with configurable overlap.",
    ["text chunker", "split document", "overlap chunks", "token splitter"],
    [
      {
        key: "text",
        label: "Long Text",
        type: "textarea",
        defaultValue:
          "Paragraph one explains the data pipeline. Paragraph two covers validation rules and schema integrity. Paragraph three verifies outputs across test cases.",
        rows: 5,
      },
      {
        key: "chunkSize",
        label: "Chunk Size (characters)",
        type: "number",
        defaultValue: 90,
        min: 20,
        max: 20000,
      },
      {
        key: "overlap",
        label: "Overlap (characters)",
        type: "number",
        defaultValue: 15,
        min: 0,
        max: 5000,
      },
    ],
    (v) => {
      const text = getStringVal(v, "text").trim();
      if (!text) return { ok: false, error: "Enter text to chunk." };
      const size = Math.max(20, Math.trunc(getNumberVal(v, "chunkSize", 90)));
      const overlap = Math.max(0, Math.min(size - 5, Math.trunc(getNumberVal(v, "overlap", 15))));
      const chunks: string[] = [];
      let start = 0;
      const step = Math.max(1, size - overlap);
      while (start < text.length && chunks.length < 500) {
        chunks.push(text.slice(start, start + size));
        if (start + size >= text.length) break;
        start += step;
      }
      const out = chunks
        .map((c, i) => `--- Chunk ${i + 1} (${c.length} chars) ---\n${c}`)
        .join("\n\n");
      return {
        ok: true,
        outputText: out,
        outputLabel: `Generated ${chunks.length} Chunks`,
        metrics: [
          { label: "Total Chunks", value: String(chunks.length), tone: "accent" },
          { label: "Est. Tokens / Chunk", value: `~${Math.round(size / 4)}` },
        ],
      };
    },
  ),
];
