import type { EngineRunResult, EngineToolSpec, EngineValues } from "./types";

export const SUB_STUDY = "Study & Academic";
export const SUB_MATH = "Mathematics & Logic";
export const SUB_SCI = "Physics, Chem & CS";
export const SUB_STATS = "Stats, Geo & Music";

export function msSpec(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  fields: EngineToolSpec["fields"],
  run: (v: EngineValues) => EngineRunResult | Promise<EngineRunResult>,
  subcategory = SUB_MATH,
  extra?: Partial<EngineToolSpec>,
): EngineToolSpec {
  return {
    slug,
    family: "student-extra",
    categorySlug: "student-tools",
    subcategory,
    name,
    desc,
    keywords,
    inputTypes: extra?.inputTypes ?? ["number", "text"],
    outputTypes: extra?.outputTypes ?? ["number", "table"],
    capabilities: extra?.capabilities ?? ["student", "calculate"],
    fields,
    run: (v) => run(v),
  };
}

// ============================================================================
// SAFE RECURSIVE-DESCENT MATH EXPRESSION EVALUATOR (NO eval/Function)
// ============================================================================

export function evaluateSafeMathExpr(expr: string, xVal = 0): number {
  const s = expr.toLowerCase().replace(/\s+/g, "").replace(/π/g, "pi");
  let pos = 0;

  const peek = () => s[pos] ?? "";
  const consume = () => s[pos++] ?? "";

  function parseExpr(): number {
    let val = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = consume();
      const rhs = parseTerm();
      val = op === "+" ? val + rhs : val - rhs;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (peek() === "*" || peek() === "/") {
      const op = consume();
      const rhs = parsePower();
      if (op === "/") {
        if (rhs === 0) throw new Error("Division by zero.");
        val /= rhs;
      } else {
        val *= rhs;
      }
    }
    return val;
  }

  function parsePower(): number {
    let base = parseUnary();
    if (peek() === "^") {
      consume();
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek() === "-") {
      consume();
      return -parseUnary();
    }
    if (peek() === "+") {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    if (peek() === "(") {
      consume();
      const v = parseExpr();
      if (peek() !== ")") throw new Error("Mismatched parentheses in expression.");
      consume();
      return v;
    }
    if ((peek() >= "0" && peek() <= "9") || peek() === ".") {
      const start = pos;
      while ((peek() >= "0" && peek() <= "9") || peek() === ".") consume();
      const num = Number(s.slice(start, pos));
      if (!Number.isFinite(num)) throw new Error("Invalid number in expression.");
      return num;
    }
    if (peek() >= "a" && peek() <= "z") {
      const start = pos;
      while (peek() >= "a" && peek() <= "z") consume();
      const ident = s.slice(start, pos);
      if (peek() === "(") {
        consume();
        const arg = parseExpr();
        if (peek() !== ")") throw new Error(`Missing ')' after ${ident}(`);
        consume();
        switch (ident) {
          case "sin":
            return Math.sin(arg);
          case "cos":
            return Math.cos(arg);
          case "tan":
            return Math.tan(arg);
          case "sqrt":
            return Math.sqrt(arg);
          case "abs":
            return Math.abs(arg);
          case "ln":
          case "log":
            return Math.log(arg);
          case "log10":
            return Math.log10(arg);
          case "exp":
            return Math.exp(arg);
          default:
            throw new Error(`Unknown math function: ${ident}`);
        }
      }
      if (ident === "x") return xVal;
      if (ident === "pi") return Math.PI;
      if (ident === "e") return Math.E;
      throw new Error(`Unknown symbol: ${ident}`);
    }
    throw new Error(`Unexpected token near "${s.slice(pos, pos + 6)}"`);
  }

  if (!s) throw new Error("Enter a mathematical expression.");
  const out = parseExpr();
  if (pos < s.length) throw new Error(`Unexpected trailing character "${s[pos]}"`);
  return out;
}

export function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function factorialBig(n: number): bigint {
  let res = 1n;
  for (let i = 2n; i <= BigInt(n); i++) res *= i;
  return res;
}

export function erfApprox(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-ax * ax);
  return sign * y;
}

export function normalCdf(z: number): number {
  return 0.5 * (1 + erfApprox(z / Math.SQRT2));
}

// ============================================================================
// FULL 118-ELEMENT ATOMIC MASSES + RECURSIVE FORMULA PARSER
// ============================================================================

export const ELEMENT_MASS: Record<string, [string, number, number]> = {
  H: ["Hydrogen", 1, 1.008],
  He: ["Helium", 2, 4.0026],
  Li: ["Lithium", 3, 6.94],
  Be: ["Beryllium", 4, 9.0122],
  B: ["Boron", 5, 10.81],
  C: ["Carbon", 6, 12.011],
  N: ["Nitrogen", 7, 14.007],
  O: ["Oxygen", 8, 15.999],
  F: ["Fluorine", 9, 18.998],
  Ne: ["Neon", 10, 20.18],
  Na: ["Sodium", 11, 22.99],
  Mg: ["Magnesium", 12, 24.305],
  Al: ["Aluminum", 13, 26.982],
  Si: ["Silicon", 14, 28.085],
  P: ["Phosphorus", 15, 30.974],
  S: ["Sulfur", 16, 32.06],
  Cl: ["Chlorine", 17, 35.45],
  Ar: ["Argon", 18, 39.948],
  K: ["Potassium", 19, 39.098],
  Ca: ["Calcium", 20, 40.078],
  Sc: ["Scandium", 21, 44.956],
  Ti: ["Titanium", 22, 47.867],
  V: ["Vanadium", 23, 50.942],
  Cr: ["Chromium", 24, 51.996],
  Mn: ["Manganese", 25, 54.938],
  Fe: ["Iron", 26, 55.845],
  Co: ["Cobalt", 27, 58.933],
  Ni: ["Nickel", 28, 58.693],
  Cu: ["Copper", 29, 63.546],
  Zn: ["Zinc", 30, 65.38],
  Ga: ["Gallium", 31, 69.723],
  Ge: ["Germanium", 32, 72.63],
  As: ["Arsenic", 33, 74.922],
  Se: ["Selenium", 34, 78.971],
  Br: ["Bromine", 35, 79.904],
  Kr: ["Krypton", 36, 83.798],
  Rb: ["Rubidium", 37, 85.468],
  Sr: ["Strontium", 38, 87.62],
  Y: ["Yttrium", 39, 88.906],
  Zr: ["Zirconium", 40, 91.224],
  Nb: ["Niobium", 41, 92.906],
  Mo: ["Molybdenum", 42, 95.95],
  Tc: ["Technetium", 43, 98],
  Ru: ["Ruthenium", 44, 101.07],
  Rh: ["Rhodium", 45, 102.91],
  Pd: ["Palladium", 46, 106.42],
  Ag: ["Silver", 47, 107.87],
  Cd: ["Cadmium", 48, 112.41],
  In: ["Indium", 49, 114.82],
  Sn: ["Tin", 50, 118.71],
  Sb: ["Antimony", 51, 121.76],
  Te: ["Tellurium", 52, 127.6],
  I: ["Iodine", 53, 126.9],
  Xe: ["Xenon", 54, 131.29],
  Cs: ["Cesium", 55, 132.91],
  Ba: ["Barium", 56, 137.33],
  La: ["Lanthanum", 57, 138.91],
  Ce: ["Cerium", 58, 140.12],
  Pr: ["Praseodymium", 59, 140.91],
  Nd: ["Neodymium", 60, 144.24],
  Pm: ["Promethium", 61, 145],
  Sm: ["Samarium", 62, 150.36],
  Eu: ["Europium", 63, 151.96],
  Gd: ["Gadolinium", 64, 157.25],
  Tb: ["Terbium", 65, 158.93],
  Dy: ["Dysprosium", 66, 162.5],
  Ho: ["Holmium", 67, 164.93],
  Er: ["Erbium", 68, 167.26],
  Tm: ["Thulium", 69, 168.93],
  Yb: ["Ytterbium", 70, 173.05],
  Lu: ["Lutetium", 71, 174.97],
  Hf: ["Hafnium", 72, 178.49],
  Ta: ["Tantalum", 73, 180.95],
  W: ["Tungsten", 74, 183.84],
  Re: ["Rhenium", 75, 186.21],
  Os: ["Osmium", 76, 190.23],
  Ir: ["Iridium", 77, 192.22],
  Pt: ["Platinum", 78, 195.08],
  Au: ["Gold", 79, 196.97],
  Hg: ["Mercury", 80, 200.59],
  Tl: ["Thallium", 81, 204.38],
  Pb: ["Lead", 82, 207.2],
  Bi: ["Bismuth", 83, 208.98],
  Po: ["Polonium", 84, 209],
  At: ["Astatine", 85, 210],
  Rn: ["Radon", 86, 222],
  Fr: ["Francium", 87, 223],
  Ra: ["Radium", 88, 226],
  Ac: ["Actinium", 89, 227],
  Th: ["Thorium", 90, 232.04],
  Pa: ["Protactinium", 91, 231.04],
  U: ["Uranium", 92, 238.03],
  Np: ["Neptunium", 93, 237],
  Pu: ["Plutonium", 94, 244],
  Am: ["Americium", 95, 243],
  Cm: ["Curium", 96, 247],
  Bk: ["Berkelium", 97, 247],
  Cf: ["Californium", 98, 251],
  Es: ["Einsteinium", 99, 252],
  Fm: ["Fermium", 100, 257],
  Md: ["Mendelevium", 101, 258],
  No: ["Nobelium", 102, 259],
  Lr: ["Lawrencium", 103, 266],
  Rf: ["Rutherfordium", 104, 267],
  Db: ["Dubnium", 105, 268],
  Sg: ["Seaborgium", 106, 269],
  Bh: ["Bohrium", 107, 270],
  Hs: ["Hassium", 108, 277],
  Mt: ["Meitnerium", 109, 278],
  Ds: ["Darmstadtium", 110, 281],
  Rg: ["Roentgenium", 111, 282],
  Cn: ["Copernicium", 112, 285],
  Nh: ["Nihonium", 113, 286],
  Fl: ["Flerovium", 114, 289],
  Mc: ["Moscovium", 115, 290],
  Lv: ["Livermorium", 116, 293],
  Ts: ["Tennessine", 117, 294],
  Og: ["Oganesson", 118, 294],
};

export function parseChemicalFormula(formula: string): {
  totalMass: number;
  counts: Record<string, number>;
} {
  const clean = formula.replace(/\s+/g, "");
  if (!clean) throw new Error("Enter a chemical formula (e.g., H2O, Ca(OH)2, CuSO4.5H2O).");
  const segments = clean.split(/[·.]/);
  const totalCounts: Record<string, number> = {};

  for (const rawSeg of segments) {
    let seg = rawSeg;
    let segMult = 1;
    const leadMatch = seg.match(/^(\d+)(.+)$/);
    if (leadMatch) {
      segMult = parseInt(leadMatch[1]!, 10);
      seg = leadMatch[2]!;
    }
    let idx = 0;
    const parseGroup = (): Record<string, number> => {
      const map: Record<string, number> = {};
      while (idx < seg.length) {
        const ch = seg[idx]!;
        if (ch === ")" || ch === "]") {
          idx++;
          return map;
        }
        if (ch === "(" || ch === "[") {
          idx++;
          const sub = parseGroup();
          let numStr = "";
          while (idx < seg.length && seg[idx]! >= "0" && seg[idx]! <= "9") numStr += seg[idx++];
          const mult = numStr ? parseInt(numStr, 10) : 1;
          for (const [el, cnt] of Object.entries(sub)) {
            map[el] = (map[el] ?? 0) + cnt * mult;
          }
          continue;
        }
        if (ch >= "A" && ch <= "Z") {
          let sym = seg[idx++]!;
          while (idx < seg.length && seg[idx]! >= "a" && seg[idx]! <= "z") sym += seg[idx++];
          if (!ELEMENT_MASS[sym]) throw new Error(`Unknown chemical element "${sym}".`);
          let numStr = "";
          while (idx < seg.length && seg[idx]! >= "0" && seg[idx]! <= "9") numStr += seg[idx++];
          const mult = numStr ? parseInt(numStr, 10) : 1;
          map[sym] = (map[sym] ?? 0) + mult;
          continue;
        }
        throw new Error(`Invalid character "${ch}" in formula "${formula}".`);
      }
      return map;
    };
    const partMap = parseGroup();
    for (const [el, cnt] of Object.entries(partMap)) {
      totalCounts[el] = (totalCounts[el] ?? 0) + cnt * segMult;
    }
  }

  let totalMass = 0;
  for (const [el, cnt] of Object.entries(totalCounts)) {
    totalMass += ELEMENT_MASS[el]![2] * cnt;
  }
  return { totalMass, counts: totalCounts };
}
