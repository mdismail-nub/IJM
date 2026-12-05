import QRCode from "qrcode";
import { buildZipArchive } from "../release2-tools";
import { escapeHtmlText } from "./bold-text";
import {
  getBoolVal,
  getNumberVal,
  getStringVal,
  type EngineRunResult,
  type EngineToolSpec,
  type EngineValues,
} from "./types";

const SUB_DESIGN = "Design, Color & CSS";
const SUB_SEO = "SEO & Marketing Ops";

function dsSpec(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  fields: EngineToolSpec["fields"],
  run: (v: EngineValues) => EngineRunResult | Promise<EngineRunResult>,
  subcategory = SUB_DESIGN,
  extra?: Partial<EngineToolSpec>,
): EngineToolSpec {
  return {
    slug,
    family: "dev-extra",
    categorySlug: "developer-tools",
    subcategory,
    name,
    desc,
    keywords,
    inputTypes: extra?.inputTypes ?? ["color", "text"],
    outputTypes: extra?.outputTypes ?? ["css", "svg", "text"],
    capabilities: extra?.capabilities ?? ["design", "css"],
    fields,
    run: (v) => run(v),
  };
}

// ============================================================================
// COLOR MATH, WCAG & OKLCH HELPERS
// ============================================================================

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

export function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = parseInt(clean[0]! + clean[0]!, 16);
    const g = parseInt(clean[1]! + clean[1]!, 16);
    const b = parseInt(clean[2]! + clean[2]!, 16);
    return [r, g, b];
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  throw new Error(`Invalid HEX color "${hex}". Use #RRGGBB or #RGB.`);
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [(h / 6) * 360, s * 100, l * 100];
}

export function hslToRgb(hDeg: number, sPct: number, lPct: number): [number, number, number] {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  const s = clamp01(sPct / 100);
  const l = clamp01(lPct / 100);
  if (s === 0) {
    const v = clampByte(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t: number): number => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return [
    clampByte(hue2rgb(h + 1 / 3) * 255),
    clampByte(hue2rgb(h) * 255),
    clampByte(hue2rgb(h - 1 / 3) * 255),
  ];
}

function srgbToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb(v: number): number {
  const clamped = clamp01(v);
  const s = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return clampByte(s * 255);
}

export function relativeLuminance(rgb: [number, number, number]): number {
  return (
    0.2126 * srgbToLinear(rgb[0]) + 0.7152 * srgbToLinear(rgb[1]) + 0.0722 * srgbToLinear(rgb[2])
  );
}

export function wcagContrastRatio(
  a: [number, number, number],
  b: [number, number, number],
): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

export function rgbToOklch(r: number, g: number, b: number): [number, number, number] {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return [L, C, C < 1e-5 ? 0 : H];
}

export function oklchToRgb(L: number, C: number, H: number): [number, number, number] {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const lr = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [linearToSrgb(lr), linearToSrgb(lg), linearToSrgb(lb)];
}

// Code 39 encoding table (each char has 9 elements: 5 bars + 4 spaces; 'w' = wide 3u, 'n' = narrow 1u)
const CODE39_MAP: Record<string, string> = {
  "0": "nnnwwnwnn",
  "1": "wnnwnnnnw",
  "2": "nnwwnnnnw",
  "3": "wnwwnnnnn",
  "4": "nnnwwnnnw",
  "5": "wnnwwnnnn",
  "6": "nnwwwnnnn",
  "7": "nnnwnnwnw",
  "8": "wnnwnnwnn",
  "9": "nnwwnnwnn",
  A: "wnnnnwnnw",
  B: "nnwnnwnnw",
  C: "wnwnnwnnn",
  D: "nnnnwwnnw",
  E: "wnnnwwnnn",
  F: "nnwnwwnnn",
  G: "nnnnnwwnw",
  H: "wnnnnwwnn",
  I: "nnwnnwwnn",
  J: "nnnnwwwnn",
  K: "wnnnnnnww",
  L: "nnwnnnnww",
  M: "wnwnnnnwn",
  N: "nnnnwnnww",
  O: "wnnnwnnwn",
  P: "nnwnwnnwn",
  Q: "nnnnnnwww",
  R: "wnnnnnwwn",
  S: "nnwnnnwwn",
  T: "nnnnwnwwn",
  U: "wwnnnnnnw",
  V: "nwwnnnnnw",
  W: "wwwnnnnnn",
  X: "nwnnwnnnw",
  Y: "wwnnwnnnn",
  Z: "nwwnwnnnn",
  "-": "nwnnnnwnw",
  ".": "wwnnnnwnn",
  " ": "nwwnnnwnn",
  $: "nwnwnwnnn",
  "/": "nwnwnnnwn",
  "+": "nwnnnwnwn",
  "%": "nnnwnwnwn",
  "*": "nwnnwnwnn",
};

function renderCode39Svg(text: string): string {
  const upper = text.toUpperCase().trim();
  const full = `*${upper}*`;
  const narrow = 2;
  const wide = 5;
  let x = 16;
  const bars: string[] = [];
  for (const ch of full) {
    const pat = CODE39_MAP[ch];
    if (!pat)
      throw new Error(
        `Unsupported Code-39 character: "${ch}". Supported: 0-9, A-Z, space, - . $ / + %`,
      );
    for (let i = 0; i < pat.length; i++) {
      const w = pat[i] === "w" ? wide : narrow;
      if (i % 2 === 0) {
        bars.push(`<rect x="${x}" y="12" width="${w}" height="68" fill="#141418" />`);
      }
      x += w;
    }
    x += narrow; // inter-character gap
  }
  const width = x + 14;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 102" width="${width}" height="102"><rect width="${width}" height="102" fill="#FFFFFF" rx="8" />${bars.join("")}<text x="${width / 2}" y="94" text-anchor="middle" font-family="monospace" font-size="12" fill="#141418">${escapeHtmlText(upper)}</text></svg>`;
}

// ============================================================================
// 44 TOOLS: DESIGN / COLOR / CSS (24) + SEO / MARKETING OPS (20)
// ============================================================================

export const DESIGN_SEO_SUITE_TOOLS: EngineToolSpec[] = [
  // --- DESIGN, COLOR & CSS (24) ---
  dsSpec(
    "harmonious-color-palette",
    "Harmonious Color Palette Generator",
    "Generate complementary, analogous, triadic, split-complementary, and tetradic CSS color palettes from a seed color.",
    ["color palette", "complementary", "triadic", "analogous", "scheme"],
    [
      { key: "hex", label: "Seed Color", type: "color", defaultValue: "#D6F538" },
      {
        key: "harmony",
        label: "Harmony Rule",
        type: "select",
        defaultValue: "triadic",
        options: [
          { label: "Analogous (±30°)", value: "analogous" },
          { label: "Complementary (180°)", value: "complementary" },
          { label: "Split Complementary", value: "split" },
          { label: "Triadic (120°)", value: "triadic" },
          { label: "Tetradic (90°)", value: "tetradic" },
        ],
      },
    ],
    (v) => {
      try {
        const rgb = parseHexRgb(getStringVal(v, "hex", "#D6F538"));
        const [h, s, l] = rgbToHsl(...rgb);
        const harmony = getStringVal(v, "harmony", "triadic");
        const offsets =
          harmony === "analogous"
            ? [-30, -15, 0, 15, 30]
            : harmony === "complementary"
              ? [0, 180]
              : harmony === "split"
                ? [0, 150, 210]
                : harmony === "tetradic"
                  ? [0, 90, 180, 270]
                  : [0, 120, 240];
        const swatches = offsets.map((off, idx) => {
          const hex = rgbToHex(...hslToRgb(h + off, s, l));
          const contrastDark = wcagContrastRatio(parseHexRgb(hex), [20, 20, 24]);
          return {
            label: idx === 0 ? "Primary Seed" : `Harmony +${((off % 360) + 360) % 360}°`,
            hex,
            sublabel: `vs #141418: ${contrastDark.toFixed(1)}:1`,
          };
        });
        const cssVars = `:root {\n${swatches.map((sw, i) => `  --palette-${i + 1}: ${sw.hex};`).join("\n")}\n}`;
        return { ok: true, swatches, outputText: cssVars, outputLabel: "CSS Custom Properties" };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
  ),
  dsSpec(
    "tailwind-shade-scale-50-950",
    "Tailwind 50–950 Shade Scale Generator",
    "Generate a complete 11-step (50–950) design-system color ramp using perceptual OKLCH lightness scaling.",
    ["tailwind", "shades", "50-950", "design system", "oklch"],
    [
      { key: "name", label: "Token Name", type: "text", defaultValue: "brand" },
      { key: "hex", label: "Base Color (500)", type: "color", defaultValue: "#4F46E5" },
    ],
    (v) => {
      try {
        const name =
          getStringVal(v, "name", "brand")
            .trim()
            .replace(/[^a-zA-Z0-9_-]/g, "") || "brand";
        const rgb = parseHexRgb(getStringVal(v, "hex", "#4F46E5"));
        const [, c, h] = rgbToOklch(...rgb);
        const steps: [string, number, number][] = [
          ["50", 0.97, 0.16],
          ["100", 0.93, 0.3],
          ["200", 0.87, 0.52],
          ["300", 0.78, 0.75],
          ["400", 0.68, 0.92],
          ["500", 0.58, 1.0],
          ["600", 0.5, 0.96],
          ["700", 0.42, 0.86],
          ["800", 0.34, 0.7],
          ["900", 0.27, 0.55],
          ["950", 0.19, 0.4],
        ];
        const swatches = steps.map(([step, L, cMult]) => {
          const hex = rgbToHex(...oklchToRgb(L, c * cMult, h));
          return { label: `${name}-${step}`, hex, sublabel: `L=${L.toFixed(2)}` };
        });
        const css = `:root {\n${swatches.map((s) => `  --color-${s.label}: ${s.hex};`).join("\n")}\n}`;
        return { ok: true, swatches, outputText: css, outputLabel: "CSS Variables" };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
  ),
  dsSpec(
    "wcag-contrast-shade-fixer",
    "WCAG AA/AAA Contrast Shade Fixer",
    "Check foreground/background contrast ratio and automatically suggest the closest hue-preserving accessible AA (4.5:1) and AAA (7.0:1) shades.",
    ["wcag", "accessibility", "contrast", "a11y", "fixer"],
    [
      { key: "fg", label: "Text / Foreground", type: "color", defaultValue: "#8C919E" },
      { key: "bg", label: "Background", type: "color", defaultValue: "#FFFFFF" },
      {
        key: "target",
        label: "Target Ratio",
        type: "select",
        defaultValue: "4.5",
        options: [
          { label: "WCAG AA Normal (4.5:1)", value: "4.5" },
          { label: "WCAG AAA Normal (7.0:1)", value: "7.0" },
          { label: "WCAG AA Large (3.0:1)", value: "3.0" },
        ],
      },
    ],
    (v) => {
      try {
        const fg = parseHexRgb(getStringVal(v, "fg", "#8C919E"));
        const bg = parseHexRgb(getStringVal(v, "bg", "#FFFFFF"));
        const target = getNumberVal(v, "target", 4.5);
        const current = wcagContrastRatio(fg, bg);
        const [h, s, origL] = rgbToHsl(...fg);
        const bgLum = relativeLuminance(bg);
        // Binary search darker or lighter depending on background luminance
        const goDarker = bgLum > 0.18;
        let lo = goDarker ? 0 : origL;
        let hi = goDarker ? origL : 100;
        let fixed = fg;
        for (let i = 0; i < 24; i++) {
          const mid = (lo + hi) / 2;
          const candidate = hslToRgb(h, s, mid);
          const ratio = wcagContrastRatio(candidate, bg);
          if (goDarker) {
            if (ratio >= target) {
              fixed = candidate;
              lo = mid;
            } else hi = mid;
          } else {
            if (ratio >= target) {
              fixed = candidate;
              hi = mid;
            } else lo = mid;
          }
        }
        const fixedHex = rgbToHex(...fixed);
        const fixedRatio = wcagContrastRatio(fixed, bg);
        return {
          ok: true,
          metrics: [
            {
              label: "Current Ratio",
              value: `${current.toFixed(2)}:1`,
              tone: current >= target ? "accent" : "warn",
            },
            { label: "Suggested Shade", value: fixedHex, tone: "accent" },
            {
              label: "New Ratio",
              value: `${fixedRatio.toFixed(2)}:1`,
              tone: fixedRatio >= target ? "accent" : "warn",
            },
          ],
          swatches: [
            { label: "Original FG", hex: rgbToHex(...fg), sublabel: `${current.toFixed(2)}:1` },
            { label: "Accessible FG", hex: fixedHex, sublabel: `${fixedRatio.toFixed(2)}:1` },
            { label: "Background", hex: rgbToHex(...bg) },
          ],
          outputText: `/* Accessible replacement (${fixedRatio.toFixed(2)}:1 vs ${rgbToHex(...bg)}) */\ncolor: ${fixedHex};\nbackground-color: ${rgbToHex(...bg)};`,
          outputLabel: "Accessible CSS",
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
  ),
  dsSpec(
    "colorblind-vision-simulator",
    "Colorblind Vision Simulator",
    "Simulate how any HEX color appears under Protanopia, Deuteranopia, Tritanopia, and Achromatopsia color vision deficiencies.",
    ["colorblind", "protanopia", "deuteranopia", "tritanopia", "accessibility"],
    [{ key: "hex", label: "Input Color", type: "color", defaultValue: "#E11D48" }],
    (v) => {
      try {
        const [r, g, b] = parseHexRgb(getStringVal(v, "hex", "#E11D48"));
        const lr = srgbToLinear(r),
          lg = srgbToLinear(g),
          lb = srgbToLinear(b);
        const sim = (m: number[]): string =>
          rgbToHex(
            linearToSrgb(m[0]! * lr + m[1]! * lg + m[2]! * lb),
            linearToSrgb(m[3]! * lr + m[4]! * lg + m[5]! * lb),
            linearToSrgb(m[6]! * lr + m[7]! * lg + m[8]! * lb),
          );
        const swatches = [
          { label: "Original Trichromat", hex: rgbToHex(r, g, b) },
          {
            label: "Protanopia (No Red)",
            hex: sim([0.152, 1.053, -0.205, 0.115, 0.786, 0.099, -0.004, -0.048, 1.052]),
          },
          {
            label: "Deuteranopia (No Green)",
            hex: sim([0.367, 0.861, -0.228, 0.28, 0.673, 0.047, -0.012, 0.043, 0.969]),
          },
          {
            label: "Tritanopia (No Blue)",
            hex: sim([1.256, -0.077, -0.179, -0.078, 0.931, 0.148, 0.005, 0.691, 0.304]),
          },
          {
            label: "Achromatopsia (Mono)",
            hex: rgbToHex(
              ...(() => {
                const y = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
                return [y, y, y];
              })(),
            ),
          },
        ];
        return {
          ok: true,
          swatches,
          outputText: swatches.map((s) => `${s.label}: ${s.hex}`).join("\n"),
          outputLabel: "Simulated HEX Values",
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
  ),
  dsSpec(
    "oklch-hex-rgb-hsl-converter",
    "OKLCH ⇄ HEX / RGB / HSL Converter",
    "Convert modern CSS OKLCH perceptual colors to sRGB HEX, RGB, and HSL or convert any HEX color to CSS Color 4 oklch().",
    ["oklch", "css color 4", "hex", "rgb", "hsl"],
    [
      { key: "hex", label: "sRGB Color", type: "color", defaultValue: "#D6F538" },
      {
        key: "useOklch",
        label: "Override with OKLCH (L C H)",
        type: "text",
        defaultValue: "",
        placeholder: "Optional e.g. 0.91 0.21 118",
      },
    ],
    (v) => {
      try {
        const override = getStringVal(v, "useOklch", "").trim();
        let rgb: [number, number, number];
        let lch: [number, number, number];
        if (override) {
          const parts = override.split(/[\s,]+/).map(Number);
          if (parts.length < 3 || parts.some((n) => !Number.isFinite(n))) {
            return { ok: false, error: "Enter OKLCH as three numbers: L C H (e.g. 0.7 0.18 250)." };
          }
          lch = [parts[0]!, parts[1]!, parts[2]!];
          rgb = oklchToRgb(lch[0], lch[1], lch[2]);
        } else {
          rgb = parseHexRgb(getStringVal(v, "hex", "#D6F538"));
          lch = rgbToOklch(...rgb);
        }
        const hex = rgbToHex(...rgb);
        const [h, s, l] = rgbToHsl(...rgb);
        return {
          ok: true,
          swatches: [{ label: "Resolved Color", hex }],
          outputText: [
            `oklch(${(lch[0] * 100).toFixed(2)}% ${lch[1].toFixed(4)} ${lch[2].toFixed(1)}deg)`,
            `hex: ${hex}`,
            `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`,
            `hsl(${Math.round(h)}deg ${Math.round(s)}% ${Math.round(l)}%)`,
          ].join("\n"),
          outputLabel: "CSS Color 4 Formats",
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
  ),
  dsSpec(
    "cmyk-rgb-print-converter",
    "CMYK ⇄ RGB / HEX Print Converter",
    "Convert between screen RGB/HEX and CMYK ink coverage percentages with total ink limit checks for print production.",
    ["cmyk", "rgb", "print", "ink", "prepress"],
    [
      {
        key: "mode",
        label: "Direction",
        type: "select",
        defaultValue: "rgb2cmyk",
        options: [
          { label: "HEX / RGB → CMYK", value: "rgb2cmyk" },
          { label: "CMYK → RGB / HEX", value: "cmyk2rgb" },
        ],
      },
      { key: "hex", label: "HEX Color (for RGB → CMYK)", type: "color", defaultValue: "#141418" },
      {
        key: "cmyk",
        label: "C, M, Y, K % (for CMYK → RGB)",
        type: "text",
        defaultValue: "0, 75, 100, 0",
      },
    ],
    (v) => {
      try {
        if (getStringVal(v, "mode", "rgb2cmyk") === "rgb2cmyk") {
          const [r, g, b] = parseHexRgb(getStringVal(v, "hex", "#141418"));
          const rn = r / 255,
            gn = g / 255,
            bn = b / 255;
          const k = 1 - Math.max(rn, gn, bn);
          const c = k >= 1 ? 0 : (1 - rn - k) / (1 - k);
          const m = k >= 1 ? 0 : (1 - gn - k) / (1 - k);
          const y = k >= 1 ? 0 : (1 - bn - k) / (1 - k);
          const tic = Math.round((c + m + y + k) * 100);
          return {
            ok: true,
            swatches: [{ label: rgbToHex(r, g, b), hex: rgbToHex(r, g, b) }],
            metrics: [
              {
                label: "Total Ink Coverage",
                value: `${tic}%`,
                tone: tic > 300 ? "warn" : "accent",
              },
            ],
            outputText: `cmyk(${Math.round(c * 100)}%, ${Math.round(m * 100)}%, ${Math.round(y * 100)}%, ${Math.round(k * 100)}%)`,
            outputLabel: "CMYK Values",
          };
        }
        const vals = getStringVal(v, "cmyk", "")
          .split(/[\s,]+/)
          .map(Number);
        if (vals.length < 4 || vals.some((n) => !Number.isFinite(n) || n < 0 || n > 100)) {
          return { ok: false, error: "Enter 4 CMYK percentages (0–100) separated by commas." };
        }
        const [c, m, y, k] = vals.map((x) => x / 100) as [number, number, number, number];
        const r = Math.round(255 * (1 - c) * (1 - k));
        const g = Math.round(255 * (1 - m) * (1 - k));
        const b = Math.round(255 * (1 - y) * (1 - k));
        const hex = rgbToHex(r, g, b);
        return {
          ok: true,
          swatches: [{ label: "Converted Screen Preview", hex }],
          outputText: `HEX: ${hex}\nRGB: rgb(${r}, ${g}, ${b})`,
          outputLabel: "RGB / HEX",
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
  ),
  dsSpec(
    "color-mixer-blender",
    "Multi-Step Color Mixer & Blender",
    "Blend two colors across 3 to 12 uniform intermediate steps in sRGB or perceptual OKLCH space.",
    ["color mixer", "color-mix", "blend", "gradient stops", "steps"],
    [
      { key: "start", label: "Start Color", type: "color", defaultValue: "#D6F538" },
      { key: "end", label: "End Color", type: "color", defaultValue: "#141418" },
      { key: "steps", label: "Total Swatches", type: "number", defaultValue: 7, min: 3, max: 15 },
    ],
    (v) => {
      try {
        const a = parseHexRgb(getStringVal(v, "start", "#D6F538"));
        const b = parseHexRgb(getStringVal(v, "end", "#141418"));
        const steps = Math.max(3, Math.min(15, Math.round(getNumberVal(v, "steps", 7))));
        const swatches = Array.from({ length: steps }, (_, i) => {
          const t = i / (steps - 1);
          const hex = rgbToHex(
            a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t,
            a[2] + (b[2] - a[2]) * t,
          );
          return { label: `${Math.round(t * 100)}%`, hex };
        });
        return {
          ok: true,
          swatches,
          outputText: swatches.map((s) => `${s.label}: ${s.hex}`).join("\n"),
          outputLabel: "Blended Hex Stops",
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
  ),
  dsSpec(
    "css-linear-radial-gradient",
    "CSS Gradient Code Generator",
    "Compose multi-stop CSS linear, radial, or conic gradients with SVG visual preview and copyable CSS rule.",
    ["css gradient", "linear-gradient", "radial-gradient", "conic-gradient"],
    [
      {
        key: "kind",
        label: "Gradient Type",
        type: "select",
        defaultValue: "linear",
        options: [
          { label: "Linear", value: "linear" },
          { label: "Radial", value: "radial" },
          { label: "Conic", value: "conic" },
        ],
      },
      { key: "angle", label: "Angle (deg)", type: "number", defaultValue: 135, min: 0, max: 360 },
      { key: "c1", label: "Stop 1", type: "color", defaultValue: "#D6F538" },
      { key: "c2", label: "Stop 2", type: "color", defaultValue: "#10B981" },
      { key: "c3", label: "Stop 3", type: "color", defaultValue: "#141418" },
    ],
    (v) => {
      const kind = getStringVal(v, "kind", "linear");
      const angle = getNumberVal(v, "angle", 135);
      const c1 = escapeHtmlText(getStringVal(v, "c1", "#D6F538"));
      const c2 = escapeHtmlText(getStringVal(v, "c2", "#10B981"));
      const c3 = escapeHtmlText(getStringVal(v, "c3", "#141418"));
      const rule =
        kind === "radial"
          ? `radial-gradient(circle at center, ${c1} 0%, ${c2} 50%, ${c3} 100%)`
          : kind === "conic"
            ? `conic-gradient(from ${angle}deg at 50% 50%, ${c1}, ${c2}, ${c3}, ${c1})`
            : `linear-gradient(${angle}deg, ${c1} 0%, ${c2} 50%, ${c3} 100%)`;
      const svg =
        kind === "radial"
          ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 120"><defs><radialGradient id="g"><stop offset="0%" stop-color="${c1}"/><stop offset="50%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></radialGradient></defs><rect width="360" height="120" rx="16" fill="url(#g)"/></svg>`
          : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 120"><defs><linearGradient id="g" gradientTransform="rotate(${angle} 0.5 0.5)"><stop offset="0%" stop-color="${c1}"/><stop offset="50%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient></defs><rect width="360" height="120" rx="16" fill="url(#g)"/></svg>`;
      return {
        ok: true,
        previewSvg: svg,
        outputText: `background: ${c1};\nbackground-image: ${rule};`,
        outputLabel: "Generated CSS Gradient",
      };
    },
  ),
  dsSpec(
    "css-box-shadow-generator",
    "Layered CSS Box-Shadow Builder",
    "Create smooth single or multi-layered elevation shadows with configurable offset, blur, spread, color opacity, and inset toggle.",
    ["box-shadow", "elevation", "shadow css", "drop shadow"],
    [
      { key: "x", label: "Horizontal Offset (px)", type: "number", defaultValue: 0 },
      { key: "y", label: "Vertical Offset (px)", type: "number", defaultValue: 16 },
      { key: "blur", label: "Blur Radius (px)", type: "number", defaultValue: 32, min: 0 },
      { key: "spread", label: "Spread (px)", type: "number", defaultValue: -8 },
      {
        key: "opacity",
        label: "Shadow Opacity (0–1)",
        type: "number",
        defaultValue: 0.18,
        min: 0,
        max: 1,
        step: 0.02,
      },
      {
        key: "layers",
        label: "Elevation Layers (1–3)",
        type: "number",
        defaultValue: 2,
        min: 1,
        max: 3,
      },
      { key: "inset", label: "Inset Shadow", type: "checkbox", defaultValue: false },
    ],
    (v) => {
      const x = getNumberVal(v, "x", 0),
        y = getNumberVal(v, "y", 16);
      const blur = Math.max(0, getNumberVal(v, "blur", 32));
      const spread = getNumberVal(v, "spread", -8);
      const op = clamp01(getNumberVal(v, "opacity", 0.18));
      const count = Math.max(1, Math.min(3, Math.round(getNumberVal(v, "layers", 2))));
      const prefix = getBoolVal(v, "inset", false) ? "inset " : "";
      const list = Array.from({ length: count }, (_, i) => {
        const m = 1 / Math.pow(2, i);
        return `${prefix}${Math.round(x * m)}px ${Math.round(y * m)}px ${Math.round(blur * m)}px ${Math.round(spread * m)}px rgba(20, 20, 24, ${(op * (1 - i * 0.25)).toFixed(2)})`;
      });
      return {
        ok: true,
        outputText: `box-shadow: ${list.join(",\n  ")};`,
        outputLabel: "CSS Box Shadow",
      };
    },
  ),
  dsSpec(
    "css-border-radius-visualizer",
    "Fancy CSS Border-Radius Builder",
    "Create asymmetric 8-value organic CSS border-radius shapes with live SVG visual preview.",
    ["border-radius", "blob shape", "corners", "css"],
    [
      { key: "tl", label: "Top-Left %", type: "number", defaultValue: 32, min: 0, max: 100 },
      { key: "tr", label: "Top-Right %", type: "number", defaultValue: 68, min: 0, max: 100 },
      { key: "br", label: "Bottom-Right %", type: "number", defaultValue: 54, min: 0, max: 100 },
      { key: "bl", label: "Bottom-Left %", type: "number", defaultValue: 24, min: 0, max: 100 },
    ],
    (v) => {
      const tl = getNumberVal(v, "tl", 32),
        tr = getNumberVal(v, "tr", 68);
      const br = getNumberVal(v, "br", 54),
        bl = getNumberVal(v, "bl", 24);
      const val = `${tl}% ${100 - tl}% ${100 - br}% ${br}% / ${bl}% ${tr}% ${100 - tr}% ${100 - bl}%`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><rect x="40" y="16" width="160" height="128" rx="${Math.round((tl + tr) / 2)}" ry="${Math.round((bl + br) / 2)}" fill="#D6F538" stroke="#141418" stroke-width="4"/></svg>`;
      return {
        ok: true,
        previewSvg: svg,
        outputText: `border-radius: ${val};`,
        outputLabel: "CSS Border-Radius Rule",
      };
    },
  ),
  dsSpec(
    "css-glassmorphism-generator",
    "CSS Glassmorphism Card Generator",
    "Build backdrop-filter frosted glass CSS cards with RGBA tint, blur radius, and crisp translucent border.",
    ["glassmorphism", "backdrop-filter", "frosted glass", "css"],
    [
      { key: "tint", label: "Tint Color", type: "color", defaultValue: "#FFFFFF" },
      {
        key: "alpha",
        label: "Fill Opacity (0–1)",
        type: "number",
        defaultValue: 0.22,
        min: 0,
        max: 1,
        step: 0.02,
      },
      { key: "blur", label: "Blur (px)", type: "number", defaultValue: 16, min: 0, max: 60 },
    ],
    (v) => {
      try {
        const [r, g, b] = parseHexRgb(getStringVal(v, "tint", "#FFFFFF"));
        const alpha = clamp01(getNumberVal(v, "alpha", 0.22));
        const blur = Math.max(0, getNumberVal(v, "blur", 16));
        return {
          ok: true,
          outputText: [
            ".glass-surface {",
            `  background: rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)});`,
            `  backdrop-filter: blur(${blur}px) saturate(160%);`,
            `  -webkit-backdrop-filter: blur(${blur}px) saturate(160%);`,
            `  border: 1px solid rgba(${r}, ${g}, ${b}, ${Math.min(1, alpha + 0.18).toFixed(2)});`,
            "  border-radius: 1.5rem;",
            "}",
          ].join("\n"),
          outputLabel: "Glassmorphism CSS",
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
  ),
  dsSpec(
    "css-flexbox-playground",
    "CSS Flexbox Layout Generator",
    "Generate clean CSS Flexbox container properties and Tailwind equivalents for direction, wrap, justify, align, and gap.",
    ["flexbox", "css flex", "justify-content", "align-items"],
    [
      {
        key: "dir",
        label: "Direction",
        type: "select",
        defaultValue: "row",
        options: [
          { label: "row", value: "row" },
          { label: "column", value: "column" },
          { label: "row-reverse", value: "row-reverse" },
        ],
      },
      {
        key: "justify",
        label: "justify-content",
        type: "select",
        defaultValue: "space-between",
        options: [
          { label: "flex-start", value: "flex-start" },
          { label: "center", value: "center" },
          { label: "space-between", value: "space-between" },
          { label: "space-around", value: "space-around" },
        ],
      },
      {
        key: "align",
        label: "align-items",
        type: "select",
        defaultValue: "center",
        options: [
          { label: "stretch", value: "stretch" },
          { label: "flex-start", value: "flex-start" },
          { label: "center", value: "center" },
          { label: "flex-end", value: "flex-end" },
        ],
      },
      { key: "gap", label: "Gap (px)", type: "number", defaultValue: 16, min: 0 },
      { key: "wrap", label: "flex-wrap: wrap", type: "checkbox", defaultValue: true },
    ],
    (v) => {
      const dir = getStringVal(v, "dir", "row");
      const justify = getStringVal(v, "justify", "space-between");
      const align = getStringVal(v, "align", "center");
      const gap = getNumberVal(v, "gap", 16);
      const wrap = getBoolVal(v, "wrap", true);
      return {
        ok: true,
        outputText: `.flex-container {\n  display: flex;\n  flex-direction: ${dir};\n  flex-wrap: ${wrap ? "wrap" : "nowrap"};\n  justify-content: ${justify};\n  align-items: ${align};\n  gap: ${gap}px;\n}`,
        outputLabel: "Flexbox CSS",
      };
    },
  ),
  dsSpec(
    "css-grid-template-builder",
    "CSS Grid Template Builder",
    "Generate responsive auto-fit minmax() or fixed-track CSS Grid layouts with configurable gaps.",
    ["css grid", "grid-template-columns", "minmax", "responsive grid"],
    [
      {
        key: "mode",
        label: "Track Strategy",
        type: "select",
        defaultValue: "autofit",
        options: [
          { label: "Responsive auto-fit minmax()", value: "autofit" },
          { label: "Fixed Equal Columns (fr)", value: "fixed" },
        ],
      },
      {
        key: "cols",
        label: "Columns (Fixed mode)",
        type: "number",
        defaultValue: 3,
        min: 1,
        max: 12,
      },
      { key: "minPx", label: "Min Card Width (px)", type: "number", defaultValue: 260, min: 120 },
      { key: "gap", label: "Grid Gap (px)", type: "number", defaultValue: 20, min: 0 },
    ],
    (v) => {
      const mode = getStringVal(v, "mode", "autofit");
      const cols = Math.max(1, Math.round(getNumberVal(v, "cols", 3)));
      const minPx = Math.max(80, getNumberVal(v, "minPx", 260));
      const gap = Math.max(0, getNumberVal(v, "gap", 20));
      const tracks =
        mode === "autofit"
          ? `repeat(auto-fit, minmax(min(100%, ${minPx}px), 1fr))`
          : `repeat(${cols}, minmax(0, 1fr))`;
      return {
        ok: true,
        outputText: `.grid-layout {\n  display: grid;\n  grid-template-columns: ${tracks};\n  gap: ${gap}px;\n}`,
        outputLabel: "CSS Grid Rule",
      };
    },
  ),
  dsSpec(
    "css-fluid-clamp-calculator",
    "Fluid CSS clamp() Typography Calculator",
    "Compute exact linear-interpolated CSS clamp(min, preferred, max) rules between two viewport widths in rem.",
    ["clamp", "fluid typography", "responsive css", "viewport"],
    [
      { key: "minPx", label: "Min Size (px)", type: "number", defaultValue: 24 },
      { key: "maxPx", label: "Max Size (px)", type: "number", defaultValue: 56 },
      { key: "minVw", label: "Min Viewport (px)", type: "number", defaultValue: 375 },
      { key: "maxVw", label: "Max Viewport (px)", type: "number", defaultValue: 1280 },
    ],
    (v) => {
      const minPx = getNumberVal(v, "minPx", 24),
        maxPx = getNumberVal(v, "maxPx", 56);
      const minVw = getNumberVal(v, "minVw", 375),
        maxVw = getNumberVal(v, "maxVw", 1280);
      if (maxVw <= minVw)
        return { ok: false, error: "Max viewport must be greater than min viewport." };
      const slope = (maxPx - minPx) / (maxVw - minVw);
      const yAxisRem = (minPx - slope * minVw) / 16;
      const clampExpr = `clamp(${(minPx / 16).toFixed(3)}rem, ${yAxisRem.toFixed(4)}rem + ${(slope * 100).toFixed(4)}vw, ${(maxPx / 16).toFixed(3)}rem)`;
      return {
        ok: true,
        metrics: [
          { label: "Min (rem)", value: `${(minPx / 16).toFixed(3)}rem` },
          { label: "Max (rem)", value: `${(maxPx / 16).toFixed(3)}rem` },
        ],
        outputText: `font-size: ${clampExpr};`,
        outputLabel: "Fluid CSS Clamp Rule",
      };
    },
  ),
  dsSpec(
    "modular-type-scale-generator",
    "Modular Typography Scale Generator",
    "Generate harmonic heading-to-body type scales (Minor Third, Major Third, Perfect Fourth, Golden Ratio) in px and rem.",
    ["type scale", "typography", "golden ratio", "modular scale"],
    [
      {
        key: "base",
        label: "Base Font Size (px)",
        type: "number",
        defaultValue: 16,
        min: 10,
        max: 32,
      },
      {
        key: "ratio",
        label: "Scale Ratio",
        type: "select",
        defaultValue: "1.25",
        options: [
          { label: "1.125 — Major Second", value: "1.125" },
          { label: "1.200 — Minor Third", value: "1.2" },
          { label: "1.250 — Major Third", value: "1.25" },
          { label: "1.333 — Perfect Fourth", value: "1.333" },
          { label: "1.618 — Golden Ratio", value: "1.618" },
        ],
      },
    ],
    (v) => {
      const base = Math.max(8, getNumberVal(v, "base", 16));
      const ratio = getNumberVal(v, "ratio", 1.25);
      const levels = [
        ["h1", 5],
        ["h2", 4],
        ["h3", 3],
        ["h4", 2],
        ["h5", 1],
        ["body", 0],
        ["small", -1],
      ] as const;
      const rows = levels.map(([tag, exp]) => {
        const px = base * Math.pow(ratio, exp);
        return [tag.toUpperCase(), `${px.toFixed(1)} px`, `${(px / 16).toFixed(3)} rem`];
      });
      return {
        ok: true,
        table: { headers: ["Step", "Pixels", "REM"], rows },
        outputText: rows
          .map(([t, px, rem]) => `--text-${t.toLowerCase()}: ${rem}; /* ${px} */`)
          .join("\n"),
        outputLabel: "CSS Type Scale Variables",
      };
    },
  ),
  dsSpec(
    "css-clip-path-polygon",
    "CSS Clip-Path Polygon Generator",
    "Generate crisp geometric clip-path polygon rules for banners, chevrons, hexagons, diamonds, and diagonal cards.",
    ["clip-path", "polygon", "chevron", "hexagon", "css"],
    [
      {
        key: "shape",
        label: "Polygon Preset",
        type: "select",
        defaultValue: "diagonal",
        options: [
          { label: "Diagonal Bottom Banner", value: "diagonal" },
          { label: "Right Chevron", value: "chevron" },
          { label: "Regular Hexagon", value: "hexagon" },
          { label: "Diamond", value: "diamond" },
          { label: "Ticket Notch", value: "ticket" },
        ],
      },
    ],
    (v) => {
      const s = getStringVal(v, "shape", "diagonal");
      const map: Record<string, string> = {
        diagonal: "polygon(0 0, 100% 0, 100% 85%, 0 100%)",
        chevron: "polygon(0% 0%, 82% 0%, 100% 50%, 82% 100%, 0% 100%, 18% 50%)",
        hexagon: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
        diamond: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
        ticket:
          "polygon(0 0, 100% 0, 100% 42%, 95% 50%, 100% 58%, 100% 100%, 0 100%, 0 58%, 5% 50%, 0 42%)",
      };
      const poly = map[s] ?? map["diagonal"]!;
      const pts = poly
        .replace(/^polygon\(|\)$/g, "")
        .split(",")
        .map((pair) => {
          const [x, y] = pair
            .trim()
            .split(/\s+/)
            .map((n) => parseFloat(n));
          return `${((x ?? 0) * 2.4).toFixed(1)},${((y ?? 0) * 1.4).toFixed(1)}`;
        })
        .join(" ");
      return {
        ok: true,
        previewSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140"><polygon points="${pts}" fill="#D6F538" stroke="#141418" stroke-width="3"/></svg>`,
        outputText: `clip-path: ${poly};`,
        outputLabel: "CSS Clip-Path Rule",
      };
    },
  ),
  dsSpec(
    "css-keyframe-animation-builder",
    "CSS @keyframes Animation Generator",
    "Generate reusable CSS @keyframes rules for fade-up, pulse, float, slide-in, and bounce UI micro-interactions.",
    ["keyframes", "animation css", "fade", "microinteraction"],
    [
      {
        key: "preset",
        label: "Animation Preset",
        type: "select",
        defaultValue: "fadeUp",
        options: [
          { label: "Fade Up", value: "fadeUp" },
          { label: "Soft Pulse", value: "pulse" },
          { label: "Gentle Float", value: "float" },
          { label: "Slide In Right", value: "slideRight" },
        ],
      },
      { key: "duration", label: "Duration (ms)", type: "number", defaultValue: 450, min: 50 },
      { key: "infinite", label: "Loop Infinitely", type: "checkbox", defaultValue: false },
    ],
    (v) => {
      const p = getStringVal(v, "preset", "fadeUp");
      const dur = Math.max(50, getNumberVal(v, "duration", 450));
      const inf = getBoolVal(v, "infinite", false);
      const frames: Record<string, string> = {
        fadeUp: `@keyframes fadeUp {\n  from { opacity: 0; transform: translateY(14px); }\n  to { opacity: 1; transform: translateY(0); }\n}`,
        pulse: `@keyframes softPulse {\n  0%, 100% { transform: scale(1); }\n  50% { transform: scale(1.04); }\n}`,
        float: `@keyframes gentleFloat {\n  0%, 100% { transform: translateY(0); }\n  50% { transform: translateY(-8px); }\n}`,
        slideRight: `@keyframes slideInRight {\n  from { opacity: 0; transform: translateX(24px); }\n  to { opacity: 1; transform: translateX(0); }\n}`,
      };
      const nameMap: Record<string, string> = {
        fadeUp: "fadeUp",
        pulse: "softPulse",
        float: "gentleFloat",
        slideRight: "slideInRight",
      };
      return {
        ok: true,
        outputText: `${frames[p] ?? frames["fadeUp"]}\n\n.animated {\n  animation: ${nameMap[p] ?? "fadeUp"} ${dur}ms cubic-bezier(0.22, 1, 0.36, 1) ${inf ? "infinite" : "both"};\n}`,
        outputLabel: "CSS Animation",
      };
    },
  ),
  dsSpec(
    "css-filter-generator",
    "CSS Image Filter Chain Builder",
    "Combine CSS blur, brightness, contrast, saturation, grayscale, hue-rotate, and sepia filter functions.",
    ["css filter", "blur", "brightness", "grayscale", "hue-rotate"],
    [
      { key: "blur", label: "Blur (px)", type: "number", defaultValue: 0, min: 0 },
      { key: "bright", label: "Brightness (%)", type: "number", defaultValue: 105, min: 0 },
      { key: "contrast", label: "Contrast (%)", type: "number", defaultValue: 110, min: 0 },
      { key: "sat", label: "Saturate (%)", type: "number", defaultValue: 115, min: 0 },
      { key: "gray", label: "Grayscale (%)", type: "number", defaultValue: 0, min: 0, max: 100 },
      { key: "hue", label: "Hue Rotate (deg)", type: "number", defaultValue: 0 },
    ],
    (v) => {
      const parts: string[] = [];
      const b = getNumberVal(v, "blur", 0);
      if (b > 0) parts.push(`blur(${b}px)`);
      const br = getNumberVal(v, "bright", 105);
      if (br !== 100) parts.push(`brightness(${br}%)`);
      const c = getNumberVal(v, "contrast", 110);
      if (c !== 100) parts.push(`contrast(${c}%)`);
      const s = getNumberVal(v, "sat", 115);
      if (s !== 100) parts.push(`saturate(${s}%)`);
      const g = getNumberVal(v, "gray", 0);
      if (g > 0) parts.push(`grayscale(${g}%)`);
      const h = getNumberVal(v, "hue", 0);
      if (h !== 0) parts.push(`hue-rotate(${h}deg)`);
      return {
        ok: true,
        outputText: `filter: ${parts.length > 0 ? parts.join(" ") : "none"};`,
        outputLabel: "CSS Filter Rule",
      };
    },
  ),
  dsSpec(
    "css-specificity-calculator",
    "CSS Selector Specificity Calculator",
    "Compare CSS selectors side-by-side and compute exact (A, B, C) specificity weights.",
    ["css specificity", "selector weight", "cascade", "debugger"],
    [
      {
        key: "selectors",
        label: "CSS Selectors (one per line)",
        type: "textarea",
        rows: 5,
        defaultValue:
          "nav a\n.header .nav-link:hover\n#main-nav > ul li.active::after\n[data-theme='dark'] button.primary",
      },
    ],
    (v) => {
      const lines = getStringVal(v, "selectors", "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length === 0) return { ok: false, error: "Enter at least one CSS selector." };
      const rows = lines
        .map((sel) => {
          const cleaned = sel
            .replace(/::[a-zA-Z-]+/g, " _PE_ ")
            .replace(/:not\(([^)]*)\)/g, " $1 ");
          const ids = (cleaned.match(/#[a-zA-Z_-][\w-]*/g) ?? []).length;
          const classes = (cleaned.match(/\.[a-zA-Z_-][\w-]*/g) ?? []).length;
          const attrs = (cleaned.match(/\[[^\]]+\]/g) ?? []).length;
          const pseudoCls = (cleaned.match(/:[a-zA-Z-]+/g) ?? []).length;
          const pseudoEl = (sel.match(/::[a-zA-Z-]+/g) ?? []).length;
          const stripped = cleaned
            .replace(/#[a-zA-Z_-][\w-]*/g, " ")
            .replace(/\.[a-zA-Z_-][\w-]*/g, " ")
            .replace(/\[[^\]]+\]/g, " ")
            .replace(/:[a-zA-Z-]+/g, " ")
            .replace(/_PE_/g, " ")
            .replace(/[>+~*(),]/g, " ");
          const tags = stripped.trim() ? stripped.trim().split(/\s+/).length : 0;
          const B = classes + attrs + pseudoCls;
          const C = tags + pseudoEl;
          const score = ids * 10000 + B * 100 + C;
          return { sel, spec: `(${ids}, ${B}, ${C})`, score };
        })
        .sort((a, b) => b.score - a.score);
      return {
        ok: true,
        table: {
          title: "Sorted Highest → Lowest Specificity",
          headers: ["Selector", "Specificity (ID, Class, Type)"],
          rows: rows.map((r) => [r.sel, r.spec]),
        },
        outputText: rows.map((r) => `${r.spec.padEnd(12)} ${r.sel}`).join("\n"),
        outputLabel: "Specificity Ranking",
      };
    },
  ),
  dsSpec(
    "svg-wave-divider-generator",
    "SVG Section Wave Divider Generator",
    "Generate lightweight responsive SVG wave dividers for landing page section transitions.",
    ["svg wave", "section divider", "hero wave", "svg"],
    [
      { key: "color", label: "Wave Fill Color", type: "color", defaultValue: "#D6F538" },
      { key: "waves", label: "Wave Cycles", type: "number", defaultValue: 3, min: 1, max: 8 },
      {
        key: "amp",
        label: "Wave Height (px)",
        type: "number",
        defaultValue: 48,
        min: 10,
        max: 110,
      },
    ],
    (v) => {
      const color = escapeHtmlText(getStringVal(v, "color", "#D6F538"));
      const waves = Math.max(1, Math.min(8, Math.round(getNumberVal(v, "waves", 3))));
      const amp = Math.max(10, Math.min(110, getNumberVal(v, "amp", 48)));
      const w = 1440,
        h = 120,
        mid = h / 2;
      const step = w / waves;
      let d = `M0 ${mid}`;
      for (let i = 0; i < waves; i++) {
        const x1 = i * step + step * 0.25;
        const x2 = i * step + step * 0.75;
        const end = (i + 1) * step;
        d += ` C ${x1.toFixed(0)} ${mid - amp}, ${x2.toFixed(0)} ${mid + amp}, ${end.toFixed(0)} ${mid}`;
      }
      d += ` L ${w} ${h} L 0 ${h} Z`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${d}" fill="${color}"/></svg>`;
      return {
        ok: true,
        previewSvg: svg,
        outputText: svg,
        outputLabel: "SVG Markup",
        download: { filename: "wave-divider.svg", mimeType: "image/svg+xml", content: svg },
      };
    },
  ),
  dsSpec(
    "svg-organic-blob-generator",
    "SVG Organic Blob Shape Generator",
    "Generate smooth closed cubic-Bezier SVG blob vectors from seed, point count, and irregularity.",
    ["svg blob", "organic shape", "vector", "background"],
    [
      { key: "color", label: "Blob Color", type: "color", defaultValue: "#D6F538" },
      {
        key: "points",
        label: "Control Vertices (5–12)",
        type: "number",
        defaultValue: 8,
        min: 5,
        max: 12,
      },
      { key: "seed", label: "Shape Seed", type: "number", defaultValue: 42 },
    ],
    (v) => {
      const color = escapeHtmlText(getStringVal(v, "color", "#D6F538"));
      const n = Math.max(5, Math.min(12, Math.round(getNumberVal(v, "points", 8))));
      let s = Math.abs(Math.round(getNumberVal(v, "seed", 42))) || 1;
      const next = () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
      const pts: [number, number][] = [];
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2;
        const rad = 52 + next() * 28;
        pts.push([100 + Math.cos(ang) * rad, 100 + Math.sin(ang) * rad]);
      }
      let d = "";
      for (let i = 0; i < n; i++) {
        const p0 = pts[i]!;
        const p1 = pts[(i + 1) % n]!;
        const mx = (p0[0] + p1[0]) / 2;
        const my = (p0[1] + p1[1]) / 2;
        if (i === 0) {
          const prev = pts[n - 1]!;
          d += `M ${((prev[0] + p0[0]) / 2).toFixed(1)} ${((prev[1] + p0[1]) / 2).toFixed(1)} `;
        }
        d += `Q ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)} `;
      }
      d += "Z";
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path d="${d}" fill="${color}"/></svg>`;
      return {
        ok: true,
        previewSvg: svg,
        outputText: svg,
        outputLabel: "SVG Blob Code",
        download: { filename: "blob.svg", mimeType: "image/svg+xml", content: svg },
      };
    },
  ),
  dsSpec(
    "svg-pattern-background-maker",
    "CSS & SVG Repeatable Pattern Maker",
    "Generate crisp repeatable dot, grid, or diagonal stripe SVG data-URI backgrounds for CSS cards.",
    ["svg pattern", "dot grid", "css background", "tile"],
    [
      {
        key: "pattern",
        label: "Pattern Type",
        type: "select",
        defaultValue: "dots",
        options: [
          { label: "Polka Dots", value: "dots" },
          { label: "Blueprint Grid", value: "grid" },
          { label: "Diagonal Stripes", value: "stripes" },
        ],
      },
      { key: "size", label: "Tile Size (px)", type: "number", defaultValue: 20, min: 8, max: 80 },
      { key: "stroke", label: "Ink Color", type: "color", defaultValue: "#141418" },
      {
        key: "opacity",
        label: "Ink Opacity",
        type: "number",
        defaultValue: 0.14,
        min: 0.02,
        max: 1,
        step: 0.02,
      },
    ],
    (v) => {
      const p = getStringVal(v, "pattern", "dots");
      const sz = Math.max(8, Math.min(80, Math.round(getNumberVal(v, "size", 20))));
      const stroke = escapeHtmlText(getStringVal(v, "stroke", "#141418"));
      const op = clamp01(getNumberVal(v, "opacity", 0.14));
      const inner =
        p === "grid"
          ? `<path d="M ${sz} 0 L 0 0 0 ${sz}" fill="none" stroke="${stroke}" stroke-opacity="${op}" stroke-width="1"/>`
          : p === "stripes"
            ? `<path d="M 0 ${sz} L ${sz} 0 M -2 2 L 2 -2 M ${sz - 2} ${sz + 2} L ${sz + 2} ${sz - 2}" stroke="${stroke}" stroke-opacity="${op}" stroke-width="1.5"/>`
            : `<circle cx="${sz / 2}" cy="${sz / 2}" r="1.8" fill="${stroke}" fill-opacity="${op}"/>`;
      const tileSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}">${inner}</svg>`;
      const previewSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120"><defs><pattern id="pat" width="${sz}" height="${sz}" patternUnits="userSpaceOnUse">${inner}</pattern></defs><rect width="240" height="120" fill="#FFFFFF"/><rect width="240" height="120" fill="url(#pat)"/></svg>`;
      const dataUri = `url("data:image/svg+xml;utf8,${encodeURIComponent(tileSvg)}")`;
      return {
        ok: true,
        previewSvg,
        outputText: `background-image: ${dataUri};\nbackground-repeat: repeat;`,
        outputLabel: "CSS Background Rule",
      };
    },
  ),
  dsSpec(
    "pwa-manifest-json-generator",
    "PWA site.webmanifest Generator",
    "Generate a clean Progressive Web App manifest JSON with icons, display mode, theme color, and start URL.",
    ["pwa", "webmanifest", "manifest.json", "mobile web"],
    [
      { key: "name", label: "App Name", type: "text", defaultValue: "IJM Utility Dock" },
      { key: "shortName", label: "Short Name", type: "text", defaultValue: "IJM" },
      { key: "startUrl", label: "Start URL", type: "text", defaultValue: "/" },
      { key: "themeColor", label: "Theme Color", type: "color", defaultValue: "#D6F538" },
      { key: "bgColor", label: "Background Color", type: "color", defaultValue: "#F8F7F4" },
      {
        key: "display",
        label: "Display Mode",
        type: "select",
        defaultValue: "standalone",
        options: [
          { label: "standalone", value: "standalone" },
          { label: "minimal-ui", value: "minimal-ui" },
          { label: "fullscreen", value: "fullscreen" },
        ],
      },
    ],
    (v) => {
      const obj = {
        name: getStringVal(v, "name", "IJM"),
        short_name: getStringVal(v, "shortName", "IJM"),
        start_url: getStringVal(v, "startUrl", "/"),
        display: getStringVal(v, "display", "standalone"),
        background_color: getStringVal(v, "bgColor", "#F8F7F4"),
        theme_color: getStringVal(v, "themeColor", "#D6F538"),
        icons: [
          { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
          {
            src: "/android-chrome-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      };
      const out = JSON.stringify(obj, null, 2);
      return {
        ok: true,
        outputText: out,
        outputLabel: "site.webmanifest",
        download: {
          filename: "site.webmanifest",
          mimeType: "application/manifest+json",
          content: out,
        },
      };
    },
  ),
  dsSpec(
    "font-pairing-previewer",
    "UI Font Pairing & CSS Stack Generator",
    "Select curated editorial, geometric, technical, and brutalist display + body + mono font stacks with CSS variables.",
    ["font pairing", "typography", "font-family", "google fonts"],
    [
      {
        key: "pair",
        label: "Curated Font Pairing",
        type: "select",
        defaultValue: "editorial",
        options: [
          { label: "Editorial Display — Fraunces + Inter", value: "editorial" },
          { label: "Modern Geometric — Space Grotesk + Plus Jakarta Sans", value: "geometric" },
          { label: "Developer Docs — Satoshi / Inter + JetBrains Mono", value: "dev" },
          { label: "Swiss Clean — System UI Sans + SF Mono", value: "system" },
        ],
      },
    ],
    (v) => {
      const p = getStringVal(v, "pair", "editorial");
      const stacks: Record<string, { h: string; b: string; m: string }> = {
        editorial: {
          h: "'Fraunces', Georgia, serif",
          b: "'Inter', system-ui, sans-serif",
          m: "'JetBrains Mono', monospace",
        },
        geometric: {
          h: "'Space Grotesk', system-ui, sans-serif",
          b: "'Plus Jakarta Sans', system-ui, sans-serif",
          m: "'Fira Code', monospace",
        },
        dev: {
          h: "'Inter', -apple-system, sans-serif",
          b: "'Inter', system-ui, sans-serif",
          m: "'JetBrains Mono', ui-monospace, monospace",
        },
        system: {
          h: "system-ui, -apple-system, 'Segoe UI', sans-serif",
          b: "system-ui, -apple-system, sans-serif",
          m: "ui-monospace, SFMono-Regular, Menlo, monospace",
        },
      };
      const st = stacks[p] ?? stacks["editorial"]!;
      return {
        ok: true,
        outputText: `:root {\n  --font-display: ${st.h};\n  --font-sans: ${st.b};\n  --font-mono: ${st.m};\n}`,
        outputLabel: "CSS Font Variables",
      };
    },
  ),

  // --- SEO & MARKETING OPS (20) ---
  dsSpec(
    "json-ld-schema-generator",
    "JSON-LD Structured Data Generator",
    "Generate valid Schema.org JSON-LD scripts for Article, Product, SoftwareApplication, Organization, or FAQPage rich results.",
    ["json-ld", "schema.org", "seo", "structured data", "rich snippets"],
    [
      {
        key: "type",
        label: "Schema Type",
        type: "select",
        defaultValue: "SoftwareApplication",
        options: [
          { label: "SoftwareApplication", value: "SoftwareApplication" },
          { label: "Article", value: "Article" },
          { label: "Product", value: "Product" },
          { label: "Organization", value: "Organization" },
          { label: "FAQPage", value: "FAQPage" },
        ],
      },
      {
        key: "name",
        label: "Title / Name",
        type: "text",
        defaultValue: "IJM Browser Utility Dock",
      },
      {
        key: "url",
        label: "Canonical URL",
        type: "text",
        defaultValue: "https://example.com/tools",
      },
      {
        key: "desc",
        label: "Description / FAQ Pairs (Q|A per line)",
        type: "textarea",
        rows: 4,
        defaultValue: "Private client-side tools for PDFs, data, and developers.",
      },
    ],
    (v) => {
      const type = getStringVal(v, "type", "SoftwareApplication");
      const name = getStringVal(v, "name", "");
      const url = getStringVal(v, "url", "");
      const desc = getStringVal(v, "desc", "");
      let payload: Record<string, unknown>;
      if (type === "FAQPage") {
        const items = desc
          .split(/\r?\n/)
          .filter(Boolean)
          .map((line) => {
            const [q, a] = line.split("|").map((s) => s.trim());
            return {
              "@type": "Question",
              name: q || line,
              acceptedAnswer: { "@type": "Answer", text: a || q || "" },
            };
          });
        payload = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items };
      } else if (type === "Article") {
        payload = {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: name,
          description: desc,
          mainEntityOfPage: url,
        };
      } else if (type === "Product") {
        payload = {
          "@context": "https://schema.org",
          "@type": "Product",
          name,
          description: desc,
          url,
        };
      } else if (type === "Organization") {
        payload = {
          "@context": "https://schema.org",
          "@type": "Organization",
          name,
          url,
          description: desc,
        };
      } else {
        payload = {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any",
          url,
          description: desc,
        };
      }
      const script = `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`;
      return { ok: true, outputText: script, outputLabel: "JSON-LD Script Tag" };
    },
    SUB_SEO,
  ),
  dsSpec(
    "social-og-card-previewer",
    "OpenGraph & X Social Card Previewer",
    "Preview how your title, description, domain, and image render in social link cards alongside copyable HTML tags.",
    ["opengraph", "social card", "twitter card", "og:image", "seo"],
    [
      {
        key: "title",
        label: "Page Title",
        type: "text",
        defaultValue: "IJM — Browser-First Utility Dock",
      },
      {
        key: "desc",
        label: "Description",
        type: "textarea",
        rows: 2,
        defaultValue: "500+ private browser utilities for PDFs, data, finance, and code.",
      },
      { key: "url", label: "Canonical URL", type: "text", defaultValue: "https://ijm.example.com" },
      {
        key: "image",
        label: "OG Image URL",
        type: "text",
        defaultValue: "https://ijm.example.com/og-cover.png",
      },
    ],
    (v) => {
      const title = escapeHtmlText(getStringVal(v, "title", ""));
      const desc = escapeHtmlText(getStringVal(v, "desc", ""));
      const url = escapeHtmlText(getStringVal(v, "url", ""));
      const img = escapeHtmlText(getStringVal(v, "image", ""));
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 150"><rect width="420" height="150" rx="14" fill="#141418"/><rect x="16" y="16" width="388" height="118" rx="10" fill="#F8F7F4"/><text x="30" y="48" font-family="sans-serif" font-size="11" fill="#6B7280">${url.slice(0, 52)}</text><text x="30" y="76" font-family="sans-serif" font-size="16" font-weight="bold" fill="#141418">${title.slice(0, 42)}</text><text x="30" y="102" font-family="sans-serif" font-size="12" fill="#4B5563">${desc.slice(0, 58)}</text></svg>`;
      return {
        ok: true,
        previewSvg: svg,
        outputText: `<meta property="og:type" content="website" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${desc}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:image" content="${img}" />\n<meta name="twitter:card" content="summary_large_image" />`,
        outputLabel: "OpenGraph HTML Tags",
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "serp-title-pixel-width-checker",
    "Google SERP Title & Meta Width Checker",
    "Estimate SERP title pixel width (≤580px limit) and meta description length (≤155 chars) to prevent search truncation.",
    ["serp", "seo title", "meta description", "pixel width"],
    [
      {
        key: "title",
        label: "Title Tag",
        type: "text",
        defaultValue: "Free Online CSV Cleaner & Deduplicator | Private Browser Tool",
      },
      {
        key: "desc",
        label: "Meta Description",
        type: "textarea",
        rows: 2,
        defaultValue:
          "Clean CSV files, remove duplicate rows, and standardize dates locally in your browser with zero file uploads.",
      },
    ],
    (v) => {
      const title = getStringVal(v, "title", "");
      const desc = getStringVal(v, "desc", "");
      // Approximate Arial 20px SERP character widths
      let px = 0;
      for (const ch of title) {
        if ("ilIjtfr.,:;!' ".includes(ch)) px += 5.5;
        else if ("MWm@%".includes(ch)) px += 15;
        else if (ch >= "A" && ch <= "Z") px += 12.2;
        else px += 9.4;
      }
      const titleOk = px <= 580 && title.length >= 25;
      const descOk = desc.length >= 70 && desc.length <= 160;
      return {
        ok: true,
        metrics: [
          {
            label: "Title Pixels",
            value: `${Math.round(px)} / 580 px`,
            tone: titleOk ? "accent" : "warn",
          },
          { label: "Title Chars", value: `${title.length} chars` },
          { label: "Meta Chars", value: `${desc.length} / 160`, tone: descOk ? "accent" : "warn" },
        ],
        summary:
          titleOk && descOk
            ? "Both title and description fit comfortably within desktop SERP bounds."
            : "Consider trimming or expanding title/description to stay inside SERP limits.",
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "canonical-hreflang-tag-builder",
    "Canonical & Hreflang Link Tag Builder",
    'Generate <link rel="canonical"> and multi-locale <link rel="alternate" hreflang="..."> SEO head tags.',
    ["canonical", "hreflang", "international seo", "i18n"],
    [
      {
        key: "canonical",
        label: "Canonical URL",
        type: "text",
        defaultValue: "https://example.com/en/pricing",
      },
      {
        key: "alternates",
        label: "Locale|URL lines",
        type: "textarea",
        rows: 4,
        defaultValue:
          "en|https://example.com/en/pricing\nes|https://example.com/es/precios\nfr|https://example.com/fr/tarifs\nx-default|https://example.com/en/pricing",
      },
    ],
    (v) => {
      const canonical = escapeHtmlText(getStringVal(v, "canonical", "").trim());
      const lines = getStringVal(v, "alternates", "").split(/\r?\n/).filter(Boolean);
      const tags = [`<link rel="canonical" href="${canonical}" />`];
      for (const l of lines) {
        const [lang, href] = l.split("|").map((s) => s.trim());
        if (lang && href)
          tags.push(
            `<link rel="alternate" hreflang="${escapeHtmlText(lang)}" href="${escapeHtmlText(href)}" />`,
          );
      }
      return { ok: true, outputText: tags.join("\n"), outputLabel: "HTML Head Link Tags" };
    },
    SUB_SEO,
  ),
  dsSpec(
    "bulk-utm-csv-builder",
    "Bulk UTM Campaign Link Generator",
    "Combine a base URL, multiple campaigns, sources, and mediums into a clean batch of tagged URLs and CSV export.",
    ["bulk utm", "campaign tracking", "analytics", "marketing links"],
    [
      {
        key: "baseUrl",
        label: "Landing Page URL",
        type: "text",
        defaultValue: "https://example.com/launch",
      },
      { key: "source", label: "utm_source", type: "text", defaultValue: "newsletter" },
      {
        key: "mediums",
        label: "Mediums (comma-separated)",
        type: "text",
        defaultValue: "email, social, cpc",
      },
      {
        key: "campaigns",
        label: "Campaign Names (one per line)",
        type: "textarea",
        rows: 4,
        defaultValue: "spring_launch\nfounder_note\nfeature_roundup",
      },
    ],
    (v) => {
      const base = getStringVal(v, "baseUrl", "").trim();
      const source = getStringVal(v, "source", "direct").trim();
      const mediums = getStringVal(v, "mediums", "email")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const campaigns = getStringVal(v, "campaigns", "")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      try {
        const rows: string[][] = [];
        for (const c of campaigns) {
          for (const m of mediums) {
            const u = new URL(base);
            u.searchParams.set("utm_source", source);
            u.searchParams.set("utm_medium", m);
            u.searchParams.set("utm_campaign", c);
            rows.push([c, m, u.toString()]);
          }
        }
        const csv =
          "campaign,medium,tagged_url\n" +
          rows.map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
        return {
          ok: true,
          metrics: [{ label: "Generated Links", value: String(rows.length), tone: "accent" }],
          outputText: rows.map((r) => r[2]).join("\n"),
          outputLabel: "Tagged URLs",
          download: { filename: "bulk-utm-links.csv", mimeType: "text/csv", content: csv },
        };
      } catch {
        return { ok: false, error: "Invalid base URL. Include https://." };
      }
    },
    SUB_SEO,
  ),
  dsSpec(
    "whatsapp-mailto-link-generator",
    "WhatsApp & Mailto Deep-Link Builder",
    "Create URL-encoded WhatsApp wa.me click-to-chat links and prefilled mailto: links for landing pages and support.",
    ["whatsapp link", "wa.me", "mailto", "deep link"],
    [
      {
        key: "kind",
        label: "Link Type",
        type: "select",
        defaultValue: "whatsapp",
        options: [
          { label: "WhatsApp (wa.me)", value: "whatsapp" },
          { label: "Email (mailto:)", value: "mailto" },
        ],
      },
      {
        key: "target",
        label: "Phone (with country code) or Email",
        type: "text",
        defaultValue: "15551234567",
      },
      {
        key: "subject",
        label: "Email Subject (if mailto)",
        type: "text",
        defaultValue: "Quick question",
      },
      {
        key: "body",
        label: "Prefilled Message",
        type: "textarea",
        rows: 3,
        defaultValue: "Hi! I'd like to learn more about your services.",
      },
    ],
    (v) => {
      const kind = getStringVal(v, "kind", "whatsapp");
      const target = getStringVal(v, "target", "").trim();
      const body = getStringVal(v, "body", "");
      if (!target) return { ok: false, error: "Enter a phone number or email address." };
      if (kind === "whatsapp") {
        const digits = target.replace(/\D/g, "");
        const url = `https://wa.me/${digits}?text=${encodeURIComponent(body)}`;
        return { ok: true, outputText: url, outputLabel: "WhatsApp Deep Link" };
      }
      const subj = getStringVal(v, "subject", "");
      const url = `mailto:${encodeURIComponent(target)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
      return { ok: true, outputText: url, outputLabel: "Mailto Link" };
    },
    SUB_SEO,
  ),
  dsSpec(
    "redirect-csv-to-rules",
    "Redirect Map CSV → Server Rules",
    "Convert source,target CSV redirect maps into Netlify `_redirects`, Vercel `vercel.json`, or Nginx rewrite rules.",
    ["redirects", "301", "netlify", "vercel", "nginx", "seo migration"],
    [
      {
        key: "csv",
        label: "old_path,new_path Lines",
        type: "textarea",
        rows: 5,
        defaultValue: "/old-pricing,/pricing\n/blog/legacy,/docs/guide\n/help,/support",
      },
      {
        key: "format",
        label: "Output Format",
        type: "select",
        defaultValue: "netlify",
        options: [
          { label: "Netlify / Cloudflare _redirects", value: "netlify" },
          { label: "Vercel vercel.json", value: "vercel" },
          { label: "Nginx 301 Blocks", value: "nginx" },
        ],
      },
    ],
    (v) => {
      const pairs = getStringVal(v, "csv", "")
        .split(/\r?\n/)
        .map((l) => l.split(",").map((c) => c.trim()))
        .filter((p) => p.length >= 2 && p[0] && p[1]);
      if (pairs.length === 0) return { ok: false, error: "Provide at least one `old,new` line." };
      const fmt = getStringVal(v, "format", "netlify");
      let out = "";
      if (fmt === "netlify") out = pairs.map(([a, b]) => `${a} ${b} 301`).join("\n");
      else if (fmt === "vercel")
        out = JSON.stringify(
          {
            redirects: pairs.map(([source, destination]) => ({
              source,
              destination,
              permanent: true,
            })),
          },
          null,
          2,
        );
      else out = pairs.map(([a, b]) => `location = ${a} { return 301 ${b}; }`).join("\n");
      return {
        ok: true,
        metrics: [{ label: "Rules Generated", value: String(pairs.length), tone: "accent" }],
        outputText: out,
        outputLabel: "Redirect Config",
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "ppc-keyword-permutation-mixer",
    "PPC Keyword Permutation Mixer",
    'Generate broad, phrase ("..."), and exact ([...]) search ad keyword combinations from 2–3 modifier columns.',
    ["ppc", "google ads", "keyword mixer", "match types"],
    [
      {
        key: "a",
        label: "Column A (Intent)",
        type: "textarea",
        rows: 3,
        defaultValue: "free\nonline\nbrowser",
      },
      {
        key: "b",
        label: "Column B (Core Term)",
        type: "textarea",
        rows: 3,
        defaultValue: "pdf merger\ncsv cleaner",
      },
      {
        key: "match",
        label: "Match Type",
        type: "select",
        defaultValue: "phrase",
        options: [
          { label: "Broad Match", value: "broad" },
          { label: 'Phrase Match ("...")', value: "phrase" },
          { label: "Exact Match ([...])", value: "exact" },
        ],
      },
    ],
    (v) => {
      const listA = getStringVal(v, "a", "")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const listB = getStringVal(v, "b", "")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const match = getStringVal(v, "match", "phrase");
      const out: string[] = [];
      for (const a of listA) {
        for (const b of listB) {
          const phrase = `${a} ${b}`;
          out.push(match === "exact" ? `[${phrase}]` : match === "phrase" ? `"${phrase}"` : phrase);
        }
      }
      return {
        ok: true,
        metrics: [{ label: "Combinations", value: String(out.length), tone: "accent" }],
        outputText: out.join("\n"),
        outputLabel: "Generated Keywords",
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "break-even-roas-cpa-target",
    "Break-Even ROAS & Max CPA Calculator",
    "Calculate exact break-even Return on Ad Spend (ROAS) and maximum allowable Cost Per Acquisition from product margin.",
    ["roas", "cpa", "paid ads", "ecommerce marketing"],
    [
      { key: "aov", label: "Average Order Value ($)", type: "number", defaultValue: 85 },
      { key: "cogs", label: "COGS & Shipping ($)", type: "number", defaultValue: 34 },
      { key: "feePct", label: "Payment Fee (%)", type: "number", defaultValue: 2.9 },
    ],
    (v) => {
      const aov = getNumberVal(v, "aov", 85),
        cogs = getNumberVal(v, "cogs", 34),
        feePct = getNumberVal(v, "feePct", 2.9);
      const netMarginDollars = aov - cogs - (aov * feePct) / 100;
      if (netMarginDollars <= 0 || aov <= 0)
        return { ok: false, error: "Order margin must be positive." };
      const beRoas = aov / netMarginDollars;
      return {
        ok: true,
        metrics: [
          { label: "Break-Even ROAS", value: `${beRoas.toFixed(2)}x`, tone: "accent" },
          { label: "Max Break-Even CPA", value: `$${netMarginDollars.toFixed(2)}` },
          {
            label: "Contribution Margin",
            value: `${((netMarginDollars / aov) * 100).toFixed(1)}%`,
          },
        ],
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "ad-copy-character-limits",
    "Ad & Social Copy Character Limiter",
    "Validate headline and body lengths against Google Ads, Meta Ads, LinkedIn, and X character limits simultaneously.",
    ["ad copy", "character limits", "google ads", "meta ads"],
    [
      {
        key: "headline",
        label: "Headline",
        type: "text",
        defaultValue: "Clean Messy CSVs in 5 Seconds",
      },
      {
        key: "body",
        label: "Primary Text / Description",
        type: "textarea",
        rows: 3,
        defaultValue:
          "Remove duplicate rows, trim spaces, and standardize ISO dates directly in your browser. Free and zero uploads.",
      },
    ],
    (v) => {
      const h = getStringVal(v, "headline", ""),
        b = getStringVal(v, "body", "");
      const rows = [
        ["Google RSA Headline (30)", `${h.length}/30`, h.length <= 30 ? "OK" : "Too long"],
        ["Google RSA Description (90)", `${b.length}/90`, b.length <= 90 ? "OK" : "Too long"],
        ["Meta Ad Headline (40)", `${h.length}/40`, h.length <= 40 ? "OK" : "Truncates"],
        ["Meta Primary Text (125)", `${b.length}/125`, b.length <= 125 ? "OK" : "Folds"],
        [
          "X Post Combined (280)",
          `${(h + " " + b).length}/280`,
          (h + " " + b).length <= 280 ? "OK" : "Too long",
        ],
      ];
      return { ok: true, table: { headers: ["Platform Slot", "Length", "Status"], rows } };
    },
    SUB_SEO,
  ),
  dsSpec(
    "podcast-chapter-timestamp-formatter",
    "YouTube & Podcast Chapter Formatter",
    "Normalize messy episode timestamp notes into chronological HH:MM:SS or MM:SS chapter markers starting at 00:00.",
    ["youtube chapters", "podcast timestamps", "show notes"],
    [
      {
        key: "raw",
        label: "Timestamps & Titles",
        type: "textarea",
        rows: 6,
        defaultValue:
          "0:00 Intro & Setup\n2:15 Why client-side tools matter\n11:04 Live CSV workflow demo\n24:50 Q&A Wrap-up",
      },
    ],
    (v) => {
      const lines = getStringVal(v, "raw", "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const parsed: { sec: number; ts: string; title: string }[] = [];
      for (const l of lines) {
        const m = l.match(/^(\d{1,2}:)?(\d{1,2}):(\d{2})\s+[-–—:]?\s*(.+)$/);
        if (!m) continue;
        const hrs = m[1] ? parseInt(m[1].replace(":", ""), 10) : 0;
        const mins = parseInt(m[2]!, 10);
        const secs = parseInt(m[3]!, 10);
        const total = hrs * 3600 + mins * 60 + secs;
        const fmt =
          hrs > 0
            ? `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
            : `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
        parsed.push({ sec: total, ts: fmt, title: m[4]!.trim() });
      }
      if (parsed.length === 0)
        return { ok: false, error: "Format each line as `MM:SS Chapter Title`." };
      parsed.sort((a, b) => a.sec - b.sec);
      if (parsed[0]!.sec !== 0) parsed.unshift({ sec: 0, ts: "00:00", title: "Introduction" });
      return {
        ok: true,
        metrics: [{ label: "Chapters", value: String(parsed.length), tone: "accent" }],
        outputText: parsed.map((p) => `${p.ts} ${p.title}`).join("\n"),
        outputLabel: "Normalized Chapters",
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "batch-qr-zip-generator",
    "Batch QR Code → ZIP Archive Generator",
    "Generate a printable SVG QR code for every line (URL, ticket ID, SKU) and package them all into a downloadable .ZIP archive.",
    ["batch qr", "qr zip", "bulk qr codes", "svg qr"],
    [
      {
        key: "items",
        label: "URLs or Payloads (one per line, max 50)",
        type: "textarea",
        rows: 5,
        defaultValue:
          "https://example.com/table-1\nhttps://example.com/table-2\nhttps://example.com/table-3",
      },
      { key: "dark", label: "Foreground Color", type: "color", defaultValue: "#141418" },
    ],
    async (v) => {
      const lines = getStringVal(v, "items", "")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 50);
      if (lines.length === 0) return { ok: false, error: "Enter at least one line to encode." };
      const dark = getStringVal(v, "dark", "#141418");
      const enc = new TextEncoder();
      const entries: { filename: string; bytes: Uint8Array }[] = [];
      let firstSvg = "";
      for (let i = 0; i < lines.length; i++) {
        const text = lines[i]!;
        const svg = await QRCode.toString(text, {
          type: "svg",
          margin: 2,
          color: { dark, light: "#FFFFFF" },
        });
        if (i === 0) firstSvg = svg;
        const safeName =
          text
            .replace(/^https?:\/\//, "")
            .replace(/[^a-zA-Z0-9_-]+/g, "-")
            .slice(0, 32) || `item-${i + 1}`;
        entries.push({
          filename: `qr-${String(i + 1).padStart(2, "0")}-${safeName}.svg`,
          bytes: enc.encode(svg),
        });
      }
      const zip = buildZipArchive(entries);
      return {
        ok: true,
        metrics: [{ label: "QR SVGs Packed", value: String(entries.length), tone: "accent" }],
        previewSvg: firstSvg,
        outputText: entries.map((e, i) => `${e.filename}  →  ${lines[i]}`).join("\n"),
        outputLabel: "ZIP Manifest (Preview showing #1)",
        download: { filename: "batch-qr-codes.zip", mimeType: "application/zip", content: zip },
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "barcode-code39-svg-generator",
    "Code-39 SVG Barcode Generator",
    "Encode SKUs, inventory IDs, and asset tags into crisp scannable Code-39 SVG vector barcodes.",
    ["barcode", "code 39", "sku", "inventory", "svg barcode"],
    [
      {
        key: "value",
        label: "Barcode Text (A–Z, 0–9, - . $ / + %)",
        type: "text",
        defaultValue: "IJM-2026-SKU",
      },
    ],
    (v) => {
      try {
        const svg = renderCode39Svg(getStringVal(v, "value", ""));
        return {
          ok: true,
          previewSvg: svg,
          outputText: svg,
          outputLabel: "SVG Barcode",
          download: { filename: "barcode-code39.svg", mimeType: "image/svg+xml", content: svg },
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
    SUB_SEO,
  ),
  dsSpec(
    "rss-atom-feed-generator",
    "RSS 2.0 XML Feed Generator",
    "Build a valid escaped RSS 2.0 XML syndication feed from title, site URL, and semicolon-delimited post entries.",
    ["rss", "xml feed", "atom", "podcast feed", "syndication"],
    [
      {
        key: "siteTitle",
        label: "Feed Title",
        type: "text",
        defaultValue: "Engineering Changelog",
      },
      { key: "siteUrl", label: "Site URL", type: "text", defaultValue: "https://example.com" },
      {
        key: "items",
        label: "Title | URL | Date | Summary",
        type: "textarea",
        rows: 4,
        defaultValue:
          "Release 2.0|https://example.com/blog/2-0|2026-10-01|Shipped 500+ browser utilities.\nCSV Workbench|https://example.com/blog/csv|2026-09-15|Added faster deduplication.",
      },
    ],
    (v) => {
      const siteTitle = escapeHtmlText(getStringVal(v, "siteTitle", "Feed"));
      const siteUrl = escapeHtmlText(getStringVal(v, "siteUrl", "https://example.com"));
      const itemsXml = getStringVal(v, "items", "")
        .split(/\r?\n/)
        .filter(Boolean)
        .map((line) => {
          const [t, link, date, desc] = line.split("|").map((s) => s.trim());
          return `    <item>\n      <title>${escapeHtmlText(t || "Post")}</title>\n      <link>${escapeHtmlText(link || siteUrl)}</link>\n      <pubDate>${new Date(date || Date.now()).toUTCString()}</pubDate>\n      <description>${escapeHtmlText(desc || "")}</description>\n    </item>`;
        })
        .join("\n");
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>${siteTitle}</title>\n    <link>${siteUrl}</link>\n    <description>${siteTitle} RSS Feed</description>\n${itemsXml}\n  </channel>\n</rss>`;
      return {
        ok: true,
        outputText: xml,
        outputLabel: "RSS 2.0 XML",
        download: { filename: "feed.xml", mimeType: "application/rss+xml", content: xml },
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "security-txt-generator",
    "RFC 9116 security.txt Generator",
    "Create a standards-compliant /.well-known/security.txt disclosure file with contact, policy, and expiration date.",
    ["security.txt", "rfc 9116", "vulnerability disclosure", "security"],
    [
      {
        key: "contact",
        label: "Security Contact (mailto: or https:)",
        type: "text",
        defaultValue: "mailto:security@example.com",
      },
      {
        key: "policy",
        label: "Disclosure Policy URL",
        type: "text",
        defaultValue: "https://example.com/security",
      },
      { key: "expires", label: "Expires Date", type: "date", defaultValue: "2027-10-01" },
      { key: "langs", label: "Preferred Languages", type: "text", defaultValue: "en" },
    ],
    (v) => {
      const exp = new Date(getStringVal(v, "expires", "2027-10-01") + "T00:00:00Z").toISOString();
      const out = [
        `Contact: ${getStringVal(v, "contact", "mailto:security@example.com")}`,
        `Expires: ${exp}`,
        `Policy: ${getStringVal(v, "policy", "")}`,
        `Preferred-Languages: ${getStringVal(v, "langs", "en")}`,
      ].join("\n");
      return {
        ok: true,
        outputText: out,
        outputLabel: "/.well-known/security.txt",
        download: { filename: "security.txt", mimeType: "text/plain", content: out },
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "humans-txt-generator",
    "humans.txt Credits File Generator",
    "Generate a friendly /humans.txt file crediting your team, contributors, and web stack.",
    ["humans.txt", "credits", "colophon", "web standards"],
    [
      {
        key: "team",
        label: "Team / Role Lines",
        type: "textarea",
        rows: 3,
        defaultValue: "Creator: Alex Rivera\nDesign: Sam Lee",
      },
      {
        key: "tech",
        label: "Tech Stack",
        type: "text",
        defaultValue: "React 19, TypeScript, Vite, Tailwind CSS",
      },
    ],
    (v) => {
      const out = `/* TEAM */\n${getStringVal(v, "team", "")}\n\n/* SITE */\nLast update: ${new Date().toISOString().slice(0, 10)}\nStandards: HTML5, CSS3, ES2024\nComponents: ${getStringVal(v, "tech", "")}`;
      return {
        ok: true,
        outputText: out,
        outputLabel: "humans.txt",
        download: { filename: "humans.txt", mimeType: "text/plain", content: out },
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "ads-txt-validator",
    "IAB ads.txt Validator & Normalizer",
    "Validate ads.txt lines against the IAB Tech Lab specification (domain, publisher ID, DIRECT/RESELLER, optional TAG ID).",
    ["ads.txt", "iab", "adtech", "publisher", "validator"],
    [
      {
        key: "raw",
        label: "ads.txt Content",
        type: "textarea",
        rows: 5,
        defaultValue:
          "google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0\n# comment line\nbadline_missing_fields",
      },
    ],
    (v) => {
      const lines = getStringVal(v, "raw", "").split(/\r?\n/);
      let valid = 0,
        invalid = 0;
      const errors: string[] = [];
      lines.forEach((raw, idx) => {
        const line = raw.split("#")[0]?.trim() ?? "";
        if (!line) return;
        const parts = line.split(",").map((s) => s.trim());
        if (
          parts.length < 3 ||
          parts.length > 4 ||
          !["DIRECT", "RESELLER"].includes((parts[2] ?? "").toUpperCase())
        ) {
          invalid++;
          errors.push(
            `Line ${idx + 1}: "${line}" (must be domain, pub-id, DIRECT|RESELLER[, tag-id])`,
          );
        } else {
          valid++;
        }
      });
      return {
        ok: true,
        metrics: [
          { label: "Valid Records", value: String(valid), tone: "accent" },
          {
            label: "Invalid Lines",
            value: String(invalid),
            tone: invalid > 0 ? "warn" : "default",
          },
        ],
        outputText: errors.length
          ? errors.join("\n")
          : "All non-empty ads.txt records passed syntax validation.",
        outputLabel: "Validation Report",
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "llms-txt-generator",
    "llms.txt Documentation Index Generator",
    "Generate a structured /llms.txt Markdown index describing your site overview and clean links to documentation sections.",
    ["llms.txt", "documentation index", "markdown sitemap"],
    [
      { key: "name", label: "Project Name", type: "text", defaultValue: "IJM Utility Platform" },
      {
        key: "summary",
        label: "One-Line Summary",
        type: "text",
        defaultValue: "Browser-first utilities for files, spreadsheets, finance, and developers.",
      },
      {
        key: "links",
        label: "Section | URL | Note lines",
        type: "textarea",
        rows: 4,
        defaultValue:
          "All Tools|https://example.com/tools|Directory of 500+ browser tools\nWorkflows|https://example.com/workflows|Multi-step file & data pipelines",
      },
    ],
    (v) => {
      const name = getStringVal(v, "name", "Site");
      const summary = getStringVal(v, "summary", "");
      const links = getStringVal(v, "links", "")
        .split(/\r?\n/)
        .filter(Boolean)
        .map((l) => {
          const [t, u, n] = l.split("|").map((s) => s.trim());
          return `- [${t}](${u})${n ? `: ${n}` : ""}`;
        })
        .join("\n");
      const out = `# ${name}\n\n> ${summary}\n\n## Key Pages\n\n${links}`;
      return {
        ok: true,
        outputText: out,
        outputLabel: "llms.txt",
        download: { filename: "llms.txt", mimeType: "text/markdown", content: out },
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "html-heading-hierarchy-auditor",
    "HTML Heading Hierarchy (H1–H6) Auditor",
    "Audit pasted HTML snippets for missing H1, multiple H1s, or skipped heading levels (e.g., H1 jumping straight to H3).",
    ["heading audit", "h1 h2 h3", "accessibility", "seo outline"],
    [
      {
        key: "html",
        label: "HTML Markup",
        type: "textarea",
        rows: 5,
        defaultValue:
          "<h1>Main Title</h1>\n<h2>Section One</h2>\n<h4>Skipped H3 Warning</h4>\n<h2>Section Two</h2>",
      },
    ],
    (v) => {
      const html = getStringVal(v, "html", "");
      const matches = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)];
      if (matches.length === 0) return { ok: false, error: "No <h1>–<h6> headings found in HTML." };
      let h1Count = 0,
        skips = 0,
        prev = 0;
      const warnings: string[] = [];
      const outline = matches.map((m) => {
        const level = Number(m[1]);
        const text = m[2]!.replace(/<[^>]+>/g, "").trim();
        if (level === 1) h1Count++;
        if (prev > 0 && level > prev + 1) {
          skips++;
          warnings.push(`Skipped heading level from H${prev} to H${level} ("${text}")`);
        }
        prev = level;
        return `${"  ".repeat(level - 1)}H${level}: ${text}`;
      });
      if (h1Count !== 1) warnings.unshift(`Expected 1 <h1>, found ${h1Count}.`);
      return {
        ok: true,
        warnings,
        metrics: [
          { label: "Total Headings", value: String(matches.length) },
          { label: "H1 Count", value: String(h1Count), tone: h1Count === 1 ? "accent" : "warn" },
          { label: "Skipped Levels", value: String(skips), tone: skips === 0 ? "accent" : "warn" },
        ],
        outputText: outline.join("\n"),
        outputLabel: "Document Heading Outline",
      };
    },
    SUB_SEO,
  ),
  dsSpec(
    "microdata-opengraph-extractor",
    "HTML Meta & OpenGraph Tag Extractor",
    "Parse any <head> HTML snippet and extract <title>, meta description, canonical, and OpenGraph / Twitter properties.",
    ["meta extractor", "parse head", "opengraph audit", "seo inspector"],
    [
      {
        key: "html",
        label: "HTML <head> Snippet",
        type: "textarea",
        rows: 5,
        defaultValue: `<title>IJM Tools</title>\n<meta name="description" content="Private browser utilities" />\n<meta property="og:title" content="IJM Tools" />\n<link rel="canonical" href="https://ijm.example.com/" />`,
      },
    ],
    (v) => {
      const html = getStringVal(v, "html", "");
      const rows: string[][] = [];
      const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
      if (title) rows.push(["title", title]);
      for (const m of html.matchAll(/<meta\s+([^>]+)>/gi)) {
        const attrs = m[1]!;
        const key = attrs.match(/(?:name|property)=["']([^"']+)["']/i)?.[1];
        const val = attrs.match(/content=["']([^"']*)["']/i)?.[1];
        if (key && val !== undefined) rows.push([key, val]);
      }
      const canon = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
      if (canon) rows.push(["canonical", canon]);
      if (rows.length === 0)
        return { ok: false, error: "No title, meta, or canonical tags detected." };
      return {
        ok: true,
        metrics: [{ label: "Tags Found", value: String(rows.length), tone: "accent" }],
        table: { headers: ["Meta Key / Property", "Content"], rows },
        outputText: JSON.stringify(Object.fromEntries(rows), null, 2),
        outputLabel: "Extracted JSON",
      };
    },
    SUB_SEO,
  ),
];
