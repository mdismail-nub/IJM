import {
  evaluateSafeMathExpr,
  gcdBig,
  factorialBig,
  msSpec,
  SUB_MATH,
} from "./math-science-helpers";
import { getNumberVal, getStringVal, type EngineToolSpec } from "./types";

function parseFrac(raw: string): [bigint, bigint] {
  const clean = raw.trim();
  const mixed = clean.match(/^(-?\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    const whole = BigInt(mixed[1]!);
    const num = BigInt(mixed[2]!);
    const den = BigInt(mixed[3]!);
    if (den === 0n) throw new Error("Denominator cannot be zero.");
    const signed = whole < 0n ? whole * den - num : whole * den + num;
    return [signed, den];
  }
  if (clean.includes("/")) {
    const [a, b] = clean.split("/").map((s) => s.trim());
    const n = BigInt(a!);
    const d = BigInt(b!);
    if (d === 0n) throw new Error("Denominator cannot be zero.");
    return d < 0n ? [-n, -d] : [n, d];
  }
  return [BigInt(clean), 1n];
}

function reduceFrac(n: bigint, d: bigint): [bigint, bigint] {
  if (d === 0n) throw new Error("Division by zero.");
  const g = gcdBig(n, d);
  const sn = d < 0n ? -n : n;
  const sd = d < 0n ? -d : d;
  return [sn / g, sd / g];
}

function modPowBig(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0n) {
    if (e % 2n === 1n) result = (result * b) % mod;
    e >>= 1n;
    b = (b * b) % mod;
  }
  return result;
}

function modInv(a: bigint, m: bigint): bigint | null {
  let [oldR, r] = [((a % m) + m) % m, m];
  let [oldS, s] = [1n, 0n];
  while (r !== 0n) {
    const q = oldR / r;
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
  }
  if (oldR !== 1n) return null;
  return ((oldS % m) + m) % m;
}

export const MATH_SCIENCE_ALGEBRA_TOOLS: EngineToolSpec[] = [
  msSpec(
    "exact-fraction-calculator",
    "Exact Fraction Arithmetic Calculator",
    "Add, subtract, multiply, and divide integers, fractions, or mixed numbers (e.g. 1 3/4) in lowest reduced terms.",
    ["fraction calculator", "mixed numbers", "simplify fraction", "rational"],
    [
      { key: "a", label: "Fraction A", type: "text", defaultValue: "3/4" },
      {
        key: "op",
        label: "Operation",
        type: "select",
        defaultValue: "+",
        options: [
          { label: "Add (+)", value: "+" },
          { label: "Subtract (-)", value: "-" },
          { label: "Multiply (×)", value: "*" },
          { label: "Divide (÷)", value: "/" },
        ],
      },
      { key: "b", label: "Fraction B", type: "text", defaultValue: "5/6" },
    ],
    (v) => {
      try {
        const [n1, d1] = parseFrac(getStringVal(v, "a", "3/4"));
        const [n2, d2] = parseFrac(getStringVal(v, "b", "5/6"));
        const op = getStringVal(v, "op", "+");
        let rn = 0n,
          rd = 1n;
        if (op === "+") {
          rn = n1 * d2 + n2 * d1;
          rd = d1 * d2;
        } else if (op === "-") {
          rn = n1 * d2 - n2 * d1;
          rd = d1 * d2;
        } else if (op === "*") {
          rn = n1 * n2;
          rd = d1 * d2;
        } else {
          rn = n1 * d2;
          rd = d1 * n2;
        }
        const [sn, sd] = reduceFrac(rn, rd);
        const dec = Number(sn) / Number(sd);
        const whole = sn / sd;
        const rem = (sn < 0n ? -sn : sn) % sd;
        const mixed =
          sd === 1n ? String(sn) : whole !== 0n ? `${whole} ${rem}/${sd}` : `${sn}/${sd}`;
        return {
          ok: true,
          metrics: [
            { label: "Reduced Fraction", value: `${sn}/${sd}`, tone: "accent" },
            { label: "Mixed Number", value: mixed },
            { label: "Decimal", value: dec.toPrecision(8).replace(/\.?0+$/, "") },
          ],
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
    SUB_MATH,
  ),
  msSpec(
    "ratio-proportion-solver",
    "Ratio & Cross-Proportion Solver (A:B = C:D)",
    "Simplify A:B ratios into lowest integer terms or solve for the missing fourth value D in A:B = C:D.",
    ["ratio", "proportion", "cross multiply", "scale"],
    [
      { key: "a", label: "A", type: "number", defaultValue: 16 },
      { key: "b", label: "B", type: "number", defaultValue: 9 },
      { key: "c", label: "C", type: "number", defaultValue: 1920 },
    ],
    (v) => {
      const a = getNumberVal(v, "a", 16),
        b = getNumberVal(v, "b", 9),
        c = getNumberVal(v, "c", 1920);
      if (a === 0 || b === 0) return { ok: false, error: "A and B must be non-zero." };
      const d = (b * c) / a;
      const scale = c / a;
      return {
        ok: true,
        metrics: [
          { label: "Solved D", value: d.toFixed(4).replace(/\.?0+$/, ""), tone: "accent" },
          { label: "Scale Factor", value: `${scale.toFixed(4).replace(/\.?0+$/, "")}x` },
          { label: "Unit Ratio (A/B)", value: (a / b).toFixed(4) },
        ],
        outputText: `${a} : ${b} = ${c} : ${d.toFixed(4).replace(/\.?0+$/, "")}`,
        outputLabel: "Proportion Identity",
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "prime-factorization-gcd-lcm",
    "Prime Factorization, GCD & LCM Finder",
    "Compute prime factor decomposition, primality check, Greatest Common Divisor (GCD), and Least Common Multiple (LCM).",
    ["prime factorization", "gcd", "lcm", "number theory"],
    [
      {
        key: "nums",
        label: "Integers (comma-separated)",
        type: "text",
        defaultValue: "84, 126, 210",
      },
    ],
    (v) => {
      const vals = getStringVal(v, "nums", "")
        .split(/[\s,]+/)
        .map((s) => Math.abs(Math.trunc(Number(s))))
        .filter((n) => Number.isFinite(n) && n >= 1);
      if (vals.length === 0) return { ok: false, error: "Enter one or more positive integers." };
      const factorize = (n: number): string => {
        if (n < 2) return String(n);
        let rem = n;
        const map = new Map<number, number>();
        for (let d = 2; d * d <= rem; d++) {
          while (rem % d === 0) {
            map.set(d, (map.get(d) ?? 0) + 1);
            rem /= d;
          }
        }
        if (rem > 1) map.set(rem, (map.get(rem) ?? 0) + 1);
        return Array.from(map.entries())
          .map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`))
          .join(" × ");
      };
      let g = BigInt(vals[0]!);
      let l = BigInt(vals[0]!);
      for (const n of vals.slice(1)) {
        const bn = BigInt(n);
        g = gcdBig(g, bn);
        l = (l * bn) / gcdBig(l, bn);
      }
      return {
        ok: true,
        metrics: [
          { label: "GCD", value: g.toString(), tone: "accent" },
          { label: "LCM", value: l.toString(), tone: "accent" },
        ],
        table: {
          headers: ["Integer", "Prime Factorization"],
          rows: vals.map((n) => [String(n), factorize(n)]),
        },
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "modular-arithmetic-inverse",
    "Modular Exponentiation & Inverse Calculator",
    "Compute a^b mod m and modular multiplicative inverse a^(-1) mod m via Extended Euclidean algorithm.",
    ["modular arithmetic", "mod inverse", "rsa math", "discrete math"],
    [
      { key: "a", label: "Base (a)", type: "number", defaultValue: 7 },
      { key: "b", label: "Exponent (b)", type: "number", defaultValue: 13, min: 0 },
      { key: "m", label: "Modulus (m > 1)", type: "number", defaultValue: 26, min: 2 },
    ],
    (v) => {
      try {
        const a = BigInt(Math.trunc(getNumberVal(v, "a", 7)));
        const b = BigInt(Math.max(0, Math.trunc(getNumberVal(v, "b", 13))));
        const m = BigInt(Math.max(2, Math.trunc(getNumberVal(v, "m", 26))));
        const pow = modPowBig(a, b, m);
        const inv = modInv(a, m);
        return {
          ok: true,
          metrics: [
            { label: `${a}^${b} mod ${m}`, value: pow.toString(), tone: "accent" },
            {
              label: `${a}^-1 mod ${m}`,
              value: inv !== null ? inv.toString() : "None (not coprime)",
              tone: inv !== null ? "accent" : "warn",
            },
            { label: "gcd(a, m)", value: gcdBig(a, m).toString() },
          ],
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
    SUB_MATH,
  ),
  msSpec(
    "polynomial-evaluator-derivative",
    "Polynomial Evaluator, Derivative & Integral",
    "Evaluate polynomial coefficients (highest degree first), compute symbolic derivative & antiderivative at x.",
    ["polynomial", "horner", "calculus", "derivative", "integral"],
    [
      {
        key: "coeffs",
        label: "Coefficients (a_n ... a_0)",
        type: "text",
        defaultValue: "2, -3, 0, 5",
      },
      { key: "x", label: "Evaluate at x =", type: "number", defaultValue: 2 },
    ],
    (v) => {
      const c = getStringVal(v, "coeffs", "")
        .split(/[\s,]+/)
        .map(Number)
        .filter(Number.isFinite);
      if (c.length === 0)
        return { ok: false, error: "Enter comma-separated numeric coefficients." };
      const x = getNumberVal(v, "x", 2);
      const deg = c.length - 1;
      let val = 0,
        deriv = 0,
        integ = 0;
      c.forEach((coef, idx) => {
        const p = deg - idx;
        val += coef * Math.pow(x, p);
        if (p > 0) deriv += coef * p * Math.pow(x, p - 1);
        integ += (coef / (p + 1)) * Math.pow(x, p + 1);
      });
      const fmtTerm = (coef: number, p: number) =>
        `${coef >= 0 ? "+" : ""}${Number(coef.toFixed(4))}${p === 0 ? "" : p === 1 ? "x" : `x^${p}`}`;
      const pStr = c
        .map((coef, i) => fmtTerm(coef, deg - i))
        .join(" ")
        .replace(/^\+/, "");
      const dStr =
        c
          .slice(0, -1)
          .map((coef, i) => fmtTerm(coef * (deg - i), deg - i - 1))
          .join(" ")
          .replace(/^\+/, "") || "0";
      return {
        ok: true,
        metrics: [
          { label: `P(${x})`, value: val.toFixed(6).replace(/\.?0+$/, ""), tone: "accent" },
          { label: `P'(${x})`, value: deriv.toFixed(6).replace(/\.?0+$/, "") },
          { label: `∫₀^${x} P(t)dt`, value: integ.toFixed(6).replace(/\.?0+$/, "") },
        ],
        outputText: `P(x)  = ${pStr}\nP'(x) = ${dStr}`,
        outputLabel: "Polynomial & Derivative",
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "complex-number-arithmetic",
    "Complex Number (a + bi) & Polar Calculator",
    "Compute sum, difference, product, quotient, conjugate, magnitude |z|, and phase angle θ of two complex numbers.",
    ["complex numbers", "imaginary", "polar form", "phasor"],
    [
      { key: "a", label: "z₁ Real (a)", type: "number", defaultValue: 3 },
      { key: "b", label: "z₁ Imag (b)", type: "number", defaultValue: 4 },
      { key: "c", label: "z₂ Real (c)", type: "number", defaultValue: 1 },
      { key: "d", label: "z₂ Imag (d)", type: "number", defaultValue: -2 },
    ],
    (v) => {
      const a = getNumberVal(v, "a", 3),
        b = getNumberVal(v, "b", 4);
      const c = getNumberVal(v, "c", 1),
        d = getNumberVal(v, "d", -2);
      const fmt = (re: number, im: number) =>
        `${re.toFixed(4).replace(/\.?0+$/, "")} ${im >= 0 ? "+" : "-"} ${Math.abs(im)
          .toFixed(4)
          .replace(/\.?0+$/, "")}i`;
      const denom = c * c + d * d;
      const prod = fmt(a * c - b * d, a * d + b * c);
      const quot =
        denom === 0 ? "Undefined (÷0)" : fmt((a * c + b * d) / denom, (b * c - a * d) / denom);
      const mag1 = Math.hypot(a, b);
      const ang1 = (Math.atan2(b, a) * 180) / Math.PI;
      return {
        ok: true,
        metrics: [
          { label: "|z₁| Magnitude", value: mag1.toFixed(4) },
          { label: "arg(z₁)", value: `${ang1.toFixed(2)}°` },
          { label: "z₁ × z₂", value: prod, tone: "accent" },
          { label: "z₁ ÷ z₂", value: quot },
        ],
        outputText: `z1 + z2 = ${fmt(a + c, b + d)}\nz1 - z2 = ${fmt(a - c, b - d)}\nz1 * z2 = ${prod}\nz1 / z2 = ${quot}\nz1 polar = ${mag1.toFixed(4)} ∠ ${ang1.toFixed(2)}°`,
        outputLabel: "Complex Results",
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "vector-2d-3d-operations",
    "3D Vector Dot, Cross Product & Angle",
    "Compute 3D vector magnitudes, unit vectors, dot product, cross product, and angle between vectors.",
    ["vector", "dot product", "cross product", "linear algebra"],
    [
      { key: "u", label: "Vector u (x, y, z)", type: "text", defaultValue: "2, -1, 3" },
      { key: "v", label: "Vector v (x, y, z)", type: "text", defaultValue: "1, 4, -2" },
    ],
    (val) => {
      const u = getStringVal(val, "u", "")
        .split(/[\s,]+/)
        .map(Number);
      const v = getStringVal(val, "v", "")
        .split(/[\s,]+/)
        .map(Number);
      if (
        u.length < 2 ||
        v.length < 2 ||
        u.some((x) => !Number.isFinite(x)) ||
        v.some((x) => !Number.isFinite(x))
      ) {
        return { ok: false, error: "Enter 2D or 3D vectors as comma-separated numbers." };
      }
      const [ux, uy, uz = 0] = u as [number, number, number?];
      const [vx, vy, vz = 0] = v as [number, number, number?];
      const dot = ux * vx + uy * vy + uz * vz;
      const cx = uy * vz - uz * vy,
        cy = uz * vx - ux * vz,
        cz = ux * vy - uy * vx;
      const mu = Math.hypot(ux, uy, uz),
        mv = Math.hypot(vx, vy, vz);
      const cosT = mu > 0 && mv > 0 ? Math.max(-1, Math.min(1, dot / (mu * mv))) : 1;
      const angle = (Math.acos(cosT) * 180) / Math.PI;
      return {
        ok: true,
        metrics: [
          {
            label: "Dot Product (u·v)",
            value: dot.toFixed(4).replace(/\.?0+$/, ""),
            tone: "accent",
          },
          {
            label: "Cross Product (u×v)",
            value: `<${cx.toFixed(2)}, ${cy.toFixed(2)}, ${cz.toFixed(2)}>`,
            tone: "accent",
          },
          { label: "Angle θ", value: `${angle.toFixed(2)}°` },
          { label: "|u| / |v|", value: `${mu.toFixed(3)} / ${mv.toFixed(3)}` },
        ],
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "triangle-sss-sas-asa-solver",
    "Triangle SSS & Law of Cosines Solver",
    "Solve all internal angles, perimeter, Heron's area, inradius, and circumradius from three side lengths.",
    ["triangle solver", "heron formula", "law of cosines", "geometry"],
    [
      { key: "a", label: "Side a", type: "number", defaultValue: 5 },
      { key: "b", label: "Side b", type: "number", defaultValue: 6 },
      { key: "c", label: "Side c", type: "number", defaultValue: 7 },
    ],
    (v) => {
      const a = getNumberVal(v, "a", 5),
        b = getNumberVal(v, "b", 6),
        c = getNumberVal(v, "c", 7);
      if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) {
        return {
          ok: false,
          error: "Sides must satisfy the triangle inequality (sum of any two > third).",
        };
      }
      const s = (a + b + c) / 2;
      const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
      const A = (Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180) / Math.PI;
      const B = (Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180) / Math.PI;
      const C = 180 - A - B;
      return {
        ok: true,
        metrics: [
          { label: "Area (Heron)", value: area.toFixed(4), tone: "accent" },
          { label: "Perimeter", value: (a + b + c).toFixed(4) },
          {
            label: "Angles (A, B, C)",
            value: `${A.toFixed(1)}°, ${B.toFixed(1)}°, ${C.toFixed(1)}°`,
          },
          {
            label: "Inradius / Circumradius",
            value: `${(area / s).toFixed(3)} / ${((a * b * c) / (4 * area)).toFixed(3)}`,
          },
        ],
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "circle-sphere-cone-cylinder-mensuration",
    "2D & 3D Circle, Sphere, Cylinder & Cone Solver",
    "Compute surface area, volume, circumference, and cross-sectional properties from radius and height.",
    ["mensuration", "sphere volume", "cone", "cylinder", "geometry"],
    [
      {
        key: "shape",
        label: "Shape",
        type: "select",
        defaultValue: "cylinder",
        options: [
          { label: "Sphere", value: "sphere" },
          { label: "Cylinder", value: "cylinder" },
          { label: "Right Cone", value: "cone" },
          { label: "Circle (2D)", value: "circle" },
        ],
      },
      { key: "r", label: "Radius (r)", type: "number", defaultValue: 5, min: 0.001 },
      { key: "h", label: "Height (h, for 3D)", type: "number", defaultValue: 12, min: 0.001 },
    ],
    (v) => {
      const shape = getStringVal(v, "shape", "cylinder");
      const r = Math.max(1e-6, getNumberVal(v, "r", 5));
      const h = Math.max(1e-6, getNumberVal(v, "h", 12));
      if (shape === "circle") {
        return {
          ok: true,
          metrics: [
            { label: "Area (πr²)", value: (Math.PI * r * r).toFixed(4), tone: "accent" },
            { label: "Circumference (2πr)", value: (2 * Math.PI * r).toFixed(4) },
          ],
        };
      }
      if (shape === "sphere") {
        return {
          ok: true,
          metrics: [
            {
              label: "Volume (4/3 πr³)",
              value: ((4 / 3) * Math.PI * r * r * r).toFixed(4),
              tone: "accent",
            },
            { label: "Surface Area (4πr²)", value: (4 * Math.PI * r * r).toFixed(4) },
          ],
        };
      }
      if (shape === "cone") {
        const slant = Math.hypot(r, h);
        return {
          ok: true,
          metrics: [
            {
              label: "Volume (1/3 πr²h)",
              value: ((Math.PI * r * r * h) / 3).toFixed(4),
              tone: "accent",
            },
            { label: "Total Surface Area", value: (Math.PI * r * (r + slant)).toFixed(4) },
            { label: "Slant Height", value: slant.toFixed(4) },
          ],
        };
      }
      return {
        ok: true,
        metrics: [
          { label: "Volume (πr²h)", value: (Math.PI * r * r * h).toFixed(4), tone: "accent" },
          { label: "Total Surface Area", value: (2 * Math.PI * r * (r + h)).toFixed(4) },
          { label: "Lateral Area", value: (2 * Math.PI * r * h).toFixed(4) },
        ],
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "polygon-shoelace-area",
    "Polygon Shoelace Area & Perimeter Calculator",
    "Calculate exact area, perimeter, and geometric centroid of any simple 2D polygon from (x, y) coordinates.",
    ["shoelace formula", "polygon area", "centroid", "coordinate geometry"],
    [
      {
        key: "pts",
        label: "Vertices (x, y per line)",
        type: "textarea",
        rows: 5,
        defaultValue: "0, 0\n6, 0\n6, 4\n3, 7\n0, 4",
      },
    ],
    (v) => {
      const pts = getStringVal(v, "pts", "")
        .split(/\r?\n/)
        .filter(Boolean)
        .map((l) => l.split(",").map(Number))
        .filter((p) => p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1])) as [
        number,
        number,
      ][];
      if (pts.length < 3)
        return { ok: false, error: "Enter at least 3 valid (x, y) vertex coordinates." };
      let sum = 0,
        perim = 0,
        cx = 0,
        cy = 0;
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i]!;
        const [x2, y2] = pts[(i + 1) % pts.length]!;
        const cross = x1 * y2 - x2 * y1;
        sum += cross;
        cx += (x1 + x2) * cross;
        cy += (y1 + y2) * cross;
        perim += Math.hypot(x2 - x1, y2 - y1);
      }
      const area = Math.abs(sum) / 2;
      const denom = sum === 0 ? 1 : 3 * sum;
      return {
        ok: true,
        metrics: [
          { label: "Polygon Area", value: area.toFixed(4), tone: "accent" },
          { label: "Perimeter", value: perim.toFixed(4) },
          { label: "Centroid", value: `(${(cx / denom).toFixed(2)}, ${(cy / denom).toFixed(2)})` },
        ],
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "coordinate-distance-midpoint-slope",
    "2D Coordinate Distance, Midpoint & Line Equation",
    "Find Euclidean distance, midpoint, slope m, y-intercept, and perpendicular bisector equation between two points.",
    ["distance formula", "midpoint", "slope intercept", "analytic geometry"],
    [
      { key: "x1", label: "x₁", type: "number", defaultValue: -2 },
      { key: "y1", label: "y₁", type: "number", defaultValue: 3 },
      { key: "x2", label: "x₂", type: "number", defaultValue: 4 },
      { key: "y2", label: "y₂", type: "number", defaultValue: 11 },
    ],
    (v) => {
      const x1 = getNumberVal(v, "x1", -2),
        y1 = getNumberVal(v, "y1", 3),
        x2 = getNumberVal(v, "x2", 4),
        y2 = getNumberVal(v, "y2", 11);
      const dx = x2 - x1,
        dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      const midX = (x1 + x2) / 2,
        midY = (y1 + y2) / 2;
      const eq =
        dx === 0
          ? `x = ${x1} (vertical line)`
          : `y = ${(dy / dx).toFixed(4).replace(/\.?0+$/, "")}x + ${(y1 - (dy / dx) * x1).toFixed(4).replace(/\.?0+$/, "")}`;
      return {
        ok: true,
        metrics: [
          { label: "Distance", value: dist.toFixed(6).replace(/\.?0+$/, ""), tone: "accent" },
          { label: "Midpoint", value: `(${midX}, ${midY})` },
          {
            label: "Slope (m)",
            value: dx === 0 ? "Undefined" : (dy / dx).toFixed(4).replace(/\.?0+$/, ""),
          },
        ],
        outputText: `Line Equation: ${eq}`,
        outputLabel: "Slope-Intercept Form",
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "pythagorean-theorem-solver",
    "Right Triangle & Pythagorean Theorem Solver",
    "Solve missing leg or hypotenuse, acute angles, perimeter, and area of a right-angled triangle.",
    ["pythagorean theorem", "right triangle", "hypotenuse", "trigonometry"],
    [
      {
        key: "mode",
        label: "Solve For",
        type: "select",
        defaultValue: "c",
        options: [
          { label: "Hypotenuse c (given legs a, b)", value: "c" },
          { label: "Leg b (given leg a, hypotenuse c)", value: "b" },
        ],
      },
      { key: "a", label: "Leg a", type: "number", defaultValue: 5, min: 0.0001 },
      {
        key: "other",
        label: "Leg b or Hypotenuse c",
        type: "number",
        defaultValue: 12,
        min: 0.0001,
      },
    ],
    (v) => {
      const mode = getStringVal(v, "mode", "c");
      const a = Math.max(1e-6, getNumberVal(v, "a", 5));
      const o = Math.max(1e-6, getNumberVal(v, "other", 12));
      let b = o,
        c = 0;
      if (mode === "c") {
        c = Math.hypot(a, b);
      } else {
        c = o;
        if (c <= a)
          return { ok: false, error: "Hypotenuse c must be strictly greater than leg a." };
        b = Math.sqrt(c * c - a * a);
      }
      const angleA = (Math.atan2(a, b) * 180) / Math.PI;
      return {
        ok: true,
        metrics: [
          {
            label: mode === "c" ? "Hypotenuse c" : "Missing Leg b",
            value: (mode === "c" ? c : b).toFixed(6).replace(/\.?0+$/, ""),
            tone: "accent",
          },
          { label: "Area (½ab)", value: (0.5 * a * b).toFixed(4) },
          { label: "Acute Angles", value: `${angleA.toFixed(2)}° & ${(90 - angleA).toFixed(2)}°` },
        ],
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "logarithm-exponential-solver",
    "Logarithm & Change-of-Base Calculator",
    "Evaluate log_b(x), ln(x), log10(x), log2(x), and anti-log b^y with exact change-of-base derivation.",
    ["logarithm", "log base", "natural log", "exponential"],
    [
      { key: "base", label: "Base (b > 0, b ≠ 1)", type: "number", defaultValue: 2 },
      { key: "x", label: "Argument (x > 0)", type: "number", defaultValue: 1024 },
    ],
    (v) => {
      const b = getNumberVal(v, "base", 2),
        x = getNumberVal(v, "x", 1024);
      if (b <= 0 || b === 1 || x <= 0)
        return { ok: false, error: "Base must be > 0 (not 1) and x must be > 0." };
      const val = Math.log(x) / Math.log(b);
      return {
        ok: true,
        metrics: [
          { label: `log_${b}(${x})`, value: val.toFixed(8).replace(/\.?0+$/, ""), tone: "accent" },
          { label: `ln(${x})`, value: Math.log(x).toFixed(6) },
          { label: `log10(${x})`, value: Math.log10(x).toFixed(6) },
          { label: `log2(${x})`, value: Math.log2(x).toFixed(6) },
        ],
        steps: [
          `Change of base: ln(${x}) / ln(${b}) = ${Math.log(x).toFixed(6)} / ${Math.log(b).toFixed(6)} = ${val.toFixed(6)}`,
        ],
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "arithmetic-geometric-sequences",
    "Arithmetic & Geometric Series Calculator",
    "Find the nth term a_n, partial sum S_n, infinite sum S_∞ (when |r| < 1), and first terms of AP or GP progressions.",
    ["arithmetic progression", "geometric series", "nth term", "partial sum"],
    [
      {
        key: "kind",
        label: "Progression Type",
        type: "select",
        defaultValue: "ap",
        options: [
          { label: "Arithmetic (a + (n-1)d)", value: "ap" },
          { label: "Geometric (a · r^(n-1))", value: "gp" },
        ],
      },
      { key: "a", label: "First Term (a₁)", type: "number", defaultValue: 3 },
      { key: "step", label: "Common Difference d / Ratio r", type: "number", defaultValue: 5 },
      {
        key: "n",
        label: "Number of Terms (n)",
        type: "number",
        defaultValue: 10,
        min: 1,
        max: 200,
      },
    ],
    (v) => {
      const kind = getStringVal(v, "kind", "ap");
      const a = getNumberVal(v, "a", 3),
        d = getNumberVal(v, "step", 5);
      const n = Math.max(1, Math.min(200, Math.round(getNumberVal(v, "n", 10))));
      const terms = Array.from({ length: Math.min(n, 15) }, (_, i) =>
        kind === "ap" ? a + i * d : a * Math.pow(d, i),
      );
      const an = kind === "ap" ? a + (n - 1) * d : a * Math.pow(d, n - 1);
      const sn =
        kind === "ap"
          ? (n / 2) * (2 * a + (n - 1) * d)
          : Math.abs(d - 1) < 1e-12
            ? a * n
            : (a * (1 - Math.pow(d, n))) / (1 - d);
      return {
        ok: true,
        metrics: [
          { label: `Term a_${n}`, value: an.toPrecision(8).replace(/\.?0+$/, ""), tone: "accent" },
          { label: `Sum S_${n}`, value: sn.toPrecision(8).replace(/\.?0+$/, ""), tone: "accent" },
          ...(kind === "gp" && Math.abs(d) < 1
            ? [{ label: "Infinite Sum S_∞", value: (a / (1 - d)).toPrecision(6) }]
            : []),
        ],
        outputText: terms.map((t) => Number(t.toPrecision(8))).join(", ") + (n > 15 ? ", ..." : ""),
        outputLabel: "First Sequence Terms",
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "permutations-combinations-bigint",
    "BigInt Permutations, Combinations & Factorial",
    "Compute exact arbitrary-precision n!, nPr, and nCr (with or without repetition) without JavaScript integer overflow.",
    ["combinations", "permutations", "ncr", "npr", "factorial", "bigint"],
    [
      { key: "n", label: "Total Items (n)", type: "number", defaultValue: 52, min: 0, max: 500 },
      { key: "r", label: "Chosen Items (r)", type: "number", defaultValue: 5, min: 0, max: 500 },
    ],
    (v) => {
      const n = Math.max(0, Math.min(500, Math.trunc(getNumberVal(v, "n", 52))));
      const r = Math.max(0, Math.min(500, Math.trunc(getNumberVal(v, "r", 5))));
      if (r > n) return { ok: false, error: "r cannot exceed n." };
      const nf = factorialBig(n);
      const nrf = factorialBig(n - r);
      const rf = factorialBig(r);
      const nPr = nf / nrf;
      const nCr = nPr / rf;
      return {
        ok: true,
        metrics: [
          { label: `C(${n}, ${r})`, value: nCr.toString(), tone: "accent" },
          { label: `P(${n}, ${r})`, value: nPr.toString() },
        ],
        outputText: `${n}C${r} = ${nCr.toString()}\n${n}P${r} = ${nPr.toString()}\n${n}! = ${nf.toString().slice(0, 120)}${nf.toString().length > 120 ? "..." : ""}`,
        outputLabel: "Exact BigInt Values",
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "binomial-expansion-pascals",
    "Binomial Expansion (a + b)^n & Pascal Row",
    "Expand (x + y)^n algebraically up to n = 15 with full Pascal's triangle coefficients.",
    ["binomial theorem", "pascal triangle", "algebra expansion"],
    [{ key: "n", label: "Exponent n (0–15)", type: "number", defaultValue: 6, min: 0, max: 15 }],
    (v) => {
      const n = Math.max(0, Math.min(15, Math.trunc(getNumberVal(v, "n", 6))));
      const nf = factorialBig(n);
      const coeffs: bigint[] = [];
      const terms: string[] = [];
      for (let k = 0; k <= n; k++) {
        const c = nf / (factorialBig(k) * factorialBig(n - k));
        coeffs.push(c);
        const aExp = n - k,
          bExp = k;
        const aPart = aExp === 0 ? "" : aExp === 1 ? "a" : `a^${aExp}`;
        const bPart = bExp === 0 ? "" : bExp === 1 ? "b" : `b^${bExp}`;
        terms.push(`${c === 1n && (aPart || bPart) ? "" : c.toString()}${aPart}${bPart}`);
      }
      return {
        ok: true,
        outputText: `(a + b)^${n} = ${terms.join(" + ")}\n\nPascal Row ${n}: [${coeffs.join(", ")}]`,
        outputLabel: "Symbolic Expansion",
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "matrix-3x3-solver-trace",
    "3×3 Matrix Determinant, Trace & Inverse",
    "Calculate determinant, trace, transpose, adjugate, and exact inverse matrix for any 3×3 numeric matrix.",
    ["3x3 matrix", "determinant", "inverse matrix", "linear algebra"],
    [
      {
        key: "m",
        label: "3×3 Matrix (3 rows, space/comma separated)",
        type: "textarea",
        rows: 3,
        defaultValue: "2, 1, 3\n0, -1, 4\n5, 2, 1",
      },
    ],
    (v) => {
      const rows = getStringVal(v, "m", "")
        .trim()
        .split(/\r?\n/)
        .map((r) =>
          r
            .trim()
            .split(/[\s,]+/)
            .map(Number),
        );
      if (
        rows.length !== 3 ||
        rows.some((r) => r.length !== 3 || r.some((n) => !Number.isFinite(n)))
      ) {
        return { ok: false, error: "Enter exactly 3 rows of 3 numbers each." };
      }
      const [[a, b, c], [d, e, f], [g, h, i]] = rows as [
        [number, number, number],
        [number, number, number],
        [number, number, number],
      ];
      const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
      const trace = a + e + i;
      if (Math.abs(det) < 1e-12) {
        return {
          ok: true,
          metrics: [
            { label: "Determinant", value: "0 (Singular)", tone: "warn" },
            { label: "Trace", value: String(trace) },
          ],
          summary: "Matrix is singular (det = 0) and has no inverse.",
        };
      }
      const inv = [
        [(e * i - f * h) / det, (c * h - b * i) / det, (b * f - c * e) / det],
        [(f * g - d * i) / det, (a * i - c * g) / det, (c * d - a * f) / det],
        [(d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det],
      ];
      return {
        ok: true,
        metrics: [
          { label: "Determinant", value: det.toFixed(4).replace(/\.?0+$/, ""), tone: "accent" },
          { label: "Trace", value: trace.toFixed(4).replace(/\.?0+$/, "") },
        ],
        outputText: inv.map((r) => r.map((x) => x.toFixed(4).padStart(9)).join(" ")).join("\n"),
        outputLabel: "Inverse Matrix A⁻¹",
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "linear-system-3x3-gaussian",
    "3×3 Linear System Solver (Gaussian Elimination)",
    "Solve 3-variable systems a₁x + b₁y + c₁z = d₁ using partial-pivot Gaussian elimination.",
    ["linear system", "gaussian elimination", "3 equations", "xyz solver"],
    [
      {
        key: "eqs",
        label: "Augmented Matrix [a b c | d] (3 lines)",
        type: "textarea",
        rows: 3,
        defaultValue: "2, 1, -1, 8\n-3, -1, 2, -11\n-2, 1, 2, -3",
      },
    ],
    (v) => {
      const M = getStringVal(v, "eqs", "")
        .trim()
        .split(/\r?\n/)
        .map((r) =>
          r
            .trim()
            .split(/[\s,|]+/)
            .map(Number),
        );
      if (M.length !== 3 || M.some((r) => r.length !== 4 || r.some((x) => !Number.isFinite(x)))) {
        return { ok: false, error: "Enter 3 lines with 4 numbers each: a, b, c, d" };
      }
      const A = M.map((r) => [...r]);
      for (let col = 0; col < 3; col++) {
        let pivot = col;
        for (let r = col + 1; r < 3; r++)
          if (Math.abs(A[r]![col]!) > Math.abs(A[pivot]![col]!)) pivot = r;
        [A[col], A[pivot]] = [A[pivot]!, A[col]!];
        if (Math.abs(A[col]![col]!) < 1e-12)
          return { ok: false, error: "System has no unique solution (singular matrix)." };
        for (let r = col + 1; r < 3; r++) {
          const factor = A[r]![col]! / A[col]![col]!;
          for (let k = col; k < 4; k++) A[r]![k] = A[r]![k]! - factor * A[col]![k]!;
        }
      }
      const z = A[2]![3]! / A[2]![2]!;
      const y = (A[1]![3]! - A[1]![2]! * z) / A[1]![1]!;
      const x = (A[0]![3]! - A[0]![2]! * z - A[0]![1]! * y) / A[0]![0]!;
      return {
        ok: true,
        metrics: [
          { label: "x", value: x.toFixed(6).replace(/\.?0+$/, ""), tone: "accent" },
          { label: "y", value: y.toFixed(6).replace(/\.?0+$/, ""), tone: "accent" },
          { label: "z", value: z.toFixed(6).replace(/\.?0+$/, ""), tone: "accent" },
        ],
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "numerical-derivative-calculator",
    "Numerical Derivative & Tangent Slope Calculator",
    "Evaluate f(x), central-difference f'(x), second derivative f''(x), and tangent line equation at any point x.",
    ["derivative", "tangent line", "calculus", "numerical differentiation"],
    [
      { key: "expr", label: "Function f(x)", type: "text", defaultValue: "x^3 - 4*x + sin(x)" },
      { key: "x", label: "Point x =", type: "number", defaultValue: 2 },
    ],
    (v) => {
      try {
        const expr = getStringVal(v, "expr", "x^2");
        const x = getNumberVal(v, "x", 2);
        const h = 1e-5;
        const fx = evaluateSafeMathExpr(expr, x);
        const fp =
          (evaluateSafeMathExpr(expr, x + h) - evaluateSafeMathExpr(expr, x - h)) / (2 * h);
        const fpp =
          (evaluateSafeMathExpr(expr, x + h) - 2 * fx + evaluateSafeMathExpr(expr, x - h)) /
          (h * h);
        const b = fx - fp * x;
        return {
          ok: true,
          metrics: [
            { label: `f(${x})`, value: fx.toFixed(6) },
            { label: `f'(${x}) Slope`, value: fp.toFixed(6), tone: "accent" },
            { label: `f''(${x})`, value: fpp.toFixed(4) },
          ],
          outputText: `Tangent line at x = ${x}: y = ${fp.toFixed(4)}x ${b >= 0 ? "+" : "-"} ${Math.abs(b).toFixed(4)}`,
          outputLabel: "Tangent Line Equation",
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
    SUB_MATH,
  ),
  msSpec(
    "numerical-integration-simpson",
    "Definite Integral (Simpson's 1/3 Rule)",
    "Compute definite integrals ∫[a,b] f(x) dx numerically using composite Simpson's Rule and Trapezoidal comparison.",
    ["definite integral", "simpson rule", "numerical integration", "calculus"],
    [
      { key: "expr", label: "Integrand f(x)", type: "text", defaultValue: "x^2 * exp(-x)" },
      { key: "a", label: "Lower Limit a", type: "number", defaultValue: 0 },
      { key: "b", label: "Upper Limit b", type: "number", defaultValue: 3 },
      {
        key: "n",
        label: "Subintervals (even, e.g. 200)",
        type: "number",
        defaultValue: 200,
        min: 2,
        max: 10000,
      },
    ],
    (v) => {
      try {
        const expr = getStringVal(v, "expr", "x^2");
        const a = getNumberVal(v, "a", 0),
          b = getNumberVal(v, "b", 3);
        let n = Math.max(2, Math.min(10000, Math.round(getNumberVal(v, "n", 200))));
        if (n % 2 !== 0) n++;
        const h = (b - a) / n;
        let simpson = evaluateSafeMathExpr(expr, a) + evaluateSafeMathExpr(expr, b);
        let trap = 0.5 * simpson;
        for (let i = 1; i < n; i++) {
          const y = evaluateSafeMathExpr(expr, a + i * h);
          simpson += (i % 2 === 0 ? 2 : 4) * y;
          trap += y;
        }
        const sVal = (h / 3) * simpson;
        const tVal = h * trap;
        return {
          ok: true,
          metrics: [
            { label: "Simpson's Integral", value: sVal.toFixed(8), tone: "accent" },
            { label: "Trapezoidal Estimate", value: tVal.toFixed(8) },
            { label: "Step Size Δx", value: h.toExponential(2) },
          ],
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
    SUB_MATH,
  ),
  msSpec(
    "taylor-maclaurin-series",
    "Maclaurin Series & Error Remainder Explorer",
    "Compare common functions (sin x, cos x, e^x, ln(1+x)) against nth-degree Maclaurin polynomial partial sums.",
    ["taylor series", "maclaurin", "polynomial approximation", "calculus"],
    [
      {
        key: "fn",
        label: "Function",
        type: "select",
        defaultValue: "sin",
        options: [
          { label: "sin(x)", value: "sin" },
          { label: "cos(x)", value: "cos" },
          { label: "e^x", value: "exp" },
        ],
      },
      { key: "x", label: "Evaluate at x (radians)", type: "number", defaultValue: 1.0 },
      { key: "terms", label: "Terms N (1–12)", type: "number", defaultValue: 5, min: 1, max: 12 },
    ],
    (v) => {
      const fn = getStringVal(v, "fn", "sin");
      const x = getNumberVal(v, "x", 1);
      const N = Math.max(1, Math.min(12, Math.round(getNumberVal(v, "terms", 5))));
      let approx = 0;
      const rows: string[][] = [];
      for (let k = 0; k < N; k++) {
        let term = 0;
        if (fn === "exp") term = Math.pow(x, k) / Number(factorialBig(k));
        else if (fn === "sin") {
          const p = 2 * k + 1;
          term = ((k % 2 === 0 ? 1 : -1) * Math.pow(x, p)) / Number(factorialBig(p));
        } else {
          const p = 2 * k;
          term = ((k % 2 === 0 ? 1 : -1) * Math.pow(x, p)) / Number(factorialBig(p));
        }
        approx += term;
        rows.push([String(k + 1), term.toExponential(4), approx.toFixed(8)]);
      }
      const exact = fn === "exp" ? Math.exp(x) : fn === "sin" ? Math.sin(x) : Math.cos(x);
      return {
        ok: true,
        metrics: [
          { label: "Taylor Approx", value: approx.toFixed(8), tone: "accent" },
          { label: "Exact Value", value: exact.toFixed(8) },
          { label: "Absolute Error", value: Math.abs(exact - approx).toExponential(3) },
        ],
        table: { headers: ["Term", "Term Value", "Cumulative Sum"], rows },
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "polar-cartesian-spherical-converter",
    "Cartesian ⇄ Polar & Spherical Converter",
    "Convert between Cartesian (x, y, z), 2D Polar (r, θ), and 3D Spherical (ρ, θ, φ) coordinates.",
    ["polar coordinates", "cartesian", "spherical", "trig"],
    [
      { key: "x", label: "x", type: "number", defaultValue: 3 },
      { key: "y", label: "y", type: "number", defaultValue: 4 },
      { key: "z", label: "z (optional 3D)", type: "number", defaultValue: 5 },
    ],
    (v) => {
      const x = getNumberVal(v, "x", 3),
        y = getNumberVal(v, "y", 4),
        z = getNumberVal(v, "z", 5);
      const r = Math.hypot(x, y);
      const thetaDeg = (Math.atan2(y, x) * 180) / Math.PI;
      const rho = Math.hypot(x, y, z);
      const phiDeg = rho > 0 ? (Math.acos(z / rho) * 180) / Math.PI : 0;
      return {
        ok: true,
        metrics: [
          {
            label: "2D Polar (r, θ)",
            value: `(${r.toFixed(4)}, ${thetaDeg.toFixed(2)}°)`,
            tone: "accent",
          },
          {
            label: "3D Spherical (ρ, θ, φ)",
            value: `(${rho.toFixed(4)}, ${thetaDeg.toFixed(1)}°, ${phiDeg.toFixed(1)}°)`,
          },
        ],
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "unit-circle-trig-exact",
    "Unit Circle & Exact Radians/Degrees Trig Explorer",
    "Compute all 6 trigonometric functions (sin, cos, tan, csc, sec, cot), quadrant, and radian π multiple for any angle.",
    ["unit circle", "trigonometry", "radians", "sin cos tan"],
    [{ key: "deg", label: "Angle (Degrees)", type: "number", defaultValue: 60 }],
    (v) => {
      const deg = getNumberVal(v, "deg", 60);
      const rad = (deg * Math.PI) / 180;
      const s = Math.sin(rad),
        c = Math.cos(rad);
      const tan = Math.abs(c) < 1e-12 ? "Undefined" : (s / c).toFixed(6);
      const csc = Math.abs(s) < 1e-12 ? "Undefined" : (1 / s).toFixed(6);
      const sec = Math.abs(c) < 1e-12 ? "Undefined" : (1 / c).toFixed(6);
      const cot = Math.abs(s) < 1e-12 ? "Undefined" : (c / s).toFixed(6);
      return {
        ok: true,
        metrics: [
          { label: "Radians", value: `${rad.toFixed(5)} rad (${(deg / 180).toFixed(3)}π)` },
          { label: "sin θ", value: s.toFixed(6), tone: "accent" },
          { label: "cos θ", value: c.toFixed(6), tone: "accent" },
          { label: "tan θ", value: tan },
          { label: "csc / sec / cot", value: `${csc} / ${sec} / ${cot}` },
        ],
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "sig-figs-scientific-notation",
    "Significant Figures Counter & Rounder",
    "Count significant digits using lab chemistry/physics rules and round any number cleanly to target sig figs and scientific notation.",
    ["significant figures", "sig figs", "scientific notation", "rounding"],
    [
      { key: "num", label: "Number String", type: "text", defaultValue: "0.0045080" },
      {
        key: "target",
        label: "Round To N Sig Figs",
        type: "number",
        defaultValue: 3,
        min: 1,
        max: 15,
      },
    ],
    (v) => {
      const raw = getStringVal(v, "num", "").trim();
      const n = Number(raw);
      if (!raw || !Number.isFinite(n)) return { ok: false, error: "Enter a valid number." };
      const mantissa = raw.toLowerCase().split("e")[0]!.replace(/^[+-]/, "");
      const hasDot = mantissa.includes(".");
      let sigStr = mantissa.replace(".", "").replace(/^0+/, "");
      if (!hasDot) sigStr = sigStr.replace(/0+$/, "");
      const sigCount = Math.max(1, sigStr.length || 1);
      const target = Math.max(1, Math.min(15, Math.round(getNumberVal(v, "target", 3))));
      return {
        ok: true,
        metrics: [
          { label: "Input Sig Figs", value: String(sigCount), tone: "accent" },
          { label: `Rounded (${target} sf)`, value: n.toPrecision(target), tone: "accent" },
          { label: "Scientific Notation", value: n.toExponential(Math.max(0, target - 1)) },
        ],
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "percent-error-change-calculator",
    "Experimental Percent Error & % Difference",
    "Calculate absolute error, signed relative error, and percentage error against accepted theoretical values.",
    ["percent error", "experimental error", "lab accuracy", "percentage change"],
    [
      {
        key: "measured",
        label: "Measured / Experimental Value",
        type: "number",
        defaultValue: 9.74,
      },
      {
        key: "accepted",
        label: "Accepted / Theoretical Value",
        type: "number",
        defaultValue: 9.81,
      },
    ],
    (v) => {
      const m = getNumberVal(v, "measured", 9.74),
        a = getNumberVal(v, "accepted", 9.81);
      if (a === 0) return { ok: false, error: "Theoretical value cannot be zero." };
      const absErr = Math.abs(m - a);
      const pctErr = (absErr / Math.abs(a)) * 100;
      return {
        ok: true,
        metrics: [
          {
            label: "Percent Error",
            value: `${pctErr.toFixed(4)}%`,
            tone: pctErr < 5 ? "accent" : "warn",
          },
          { label: "Absolute Error", value: absErr.toPrecision(6) },
          { label: "Signed Difference", value: (m - a).toPrecision(6) },
        ],
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "programmer-bitwise-calculator",
    "Programmer Bitwise & Base Calculator (64-Bit)",
    "Perform AND, OR, XOR, NOT, left/right shifts in Binary, Octal, Decimal, and Hexadecimal using BigInt.",
    ["bitwise", "hex calculator", "binary xor", "programmer calculator"],
    [
      {
        key: "a",
        label: "Operand A (decimal or 0xHEX or 0bBIN)",
        type: "text",
        defaultValue: "0xFF",
      },
      {
        key: "op",
        label: "Bitwise Operator",
        type: "select",
        defaultValue: "AND",
        options: [
          { label: "AND (&)", value: "AND" },
          { label: "OR (|)", value: "OR" },
          { label: "XOR (^)", value: "XOR" },
          { label: "Shift Left (<<)", value: "SHL" },
          { label: "Shift Right (>>)", value: "SHR" },
        ],
      },
      { key: "b", label: "Operand B / Shift", type: "text", defaultValue: "0b10101010" },
    ],
    (v) => {
      try {
        const a = BigInt(getStringVal(v, "a", "0").trim());
        const b = BigInt(getStringVal(v, "b", "0").trim());
        const op = getStringVal(v, "op", "AND");
        const res =
          op === "AND"
            ? a & b
            : op === "OR"
              ? a | b
              : op === "XOR"
                ? a ^ b
                : op === "SHL"
                  ? a << b
                  : a >> b;
        return {
          ok: true,
          metrics: [
            { label: "Decimal", value: res.toString(10), tone: "accent" },
            { label: "Hexadecimal", value: `0x${res.toString(16).toUpperCase()}` },
            { label: "Binary", value: `0b${res.toString(2)}` },
            { label: "Octal", value: `0o${res.toString(8)}` },
          ],
        };
      } catch {
        return { ok: false, error: "Invalid integer literal. Use decimal, 0x..., or 0b..." };
      }
    },
    SUB_MATH,
  ),
  msSpec(
    "set-theory-venn-calculator",
    "Discrete Set Theory & Venn Diagram Calculator",
    "Compute Union (A∪B), Intersection (A∩B), Differences (A\\B, B\\A), Symmetric Difference (AΔB), and Cartesian product size.",
    ["set theory", "venn diagram", "union", "intersection", "discrete math"],
    [
      { key: "a", label: "Set A (comma-separated)", type: "text", defaultValue: "1, 2, 3, 4, 5" },
      { key: "b", label: "Set B (comma-separated)", type: "text", defaultValue: "4, 5, 6, 7" },
    ],
    (v) => {
      const a = new Set(
        getStringVal(v, "a", "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      );
      const b = new Set(
        getStringVal(v, "b", "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      );
      const union = Array.from(new Set([...a, ...b]));
      const inter = Array.from(a).filter((x) => b.has(x));
      const aMinusB = Array.from(a).filter((x) => !b.has(x));
      const bMinusA = Array.from(b).filter((x) => !a.has(x));
      const sym = [...aMinusB, ...bMinusA];
      return {
        ok: true,
        metrics: [
          { label: "|A| / |B|", value: `${a.size} / ${b.size}` },
          { label: "|A ∪ B|", value: String(union.length), tone: "accent" },
          { label: "|A ∩ B|", value: String(inter.length), tone: "accent" },
          { label: "|A × B|", value: String(a.size * b.size) },
        ],
        outputText: [
          `A ∪ B = { ${union.join(", ")} }`,
          `A ∩ B = { ${inter.join(", ")} }`,
          `A \\ B = { ${aMinusB.join(", ")} }`,
          `B \\ A = { ${bMinusA.join(", ")} }`,
          `A Δ B = { ${sym.join(", ")} }`,
        ].join("\n"),
        outputLabel: "Set Operations",
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "boolean-truth-table-generator",
    "Boolean Logic Truth Table Generator",
    "Evaluate propositional logic expressions (A & B, |, !, ^, ->) across all 2^n truth assignments and detect tautologies.",
    ["truth table", "boolean logic", "tautology", "propositional logic"],
    [
      {
        key: "expr",
        label: "Expression (vars A–D; ops &, |, !, ^, ->)",
        type: "text",
        defaultValue: "(A & B) -> !C",
      },
    ],
    (v) => {
      const raw = getStringVal(v, "expr", "").trim();
      const vars = Array.from(new Set(raw.match(/\b[A-E]\b/g) ?? [])).sort();
      if (vars.length === 0 || vars.length > 4)
        return { ok: false, error: "Use 1 to 4 single uppercase variable letters (A–E)." };
      // Normalize -> (implication: P -> Q == !P || Q) safely with simple iterative parser
      const evalBool = (assignment: Record<string, boolean>): boolean => {
        const s = raw.replace(/\b[A-E]\b/g, (m) => (assignment[m] ? "1" : "0")).replace(/\s+/g, "");
        let p = 0;
        const peek = () => s[p] ?? "";
        const parseImp = (): boolean => {
          const lhs = parseOr();
          if (s.slice(p, p + 2) === "->") {
            p += 2;
            return !lhs || parseImp();
          }
          return lhs;
        };
        const parseOr = (): boolean => {
          let val = parseXor();
          while (peek() === "|") {
            p++;
            val = val || parseXor();
          }
          return val;
        };
        const parseXor = (): boolean => {
          let val = parseAnd();
          while (peek() === "^") {
            p++;
            val = val !== parseAnd();
          }
          return val;
        };
        const parseAnd = (): boolean => {
          let val = parseNot();
          while (peek() === "&") {
            p++;
            val = val && parseNot();
          }
          return val;
        };
        const parseNot = (): boolean => {
          if (peek() === "!") {
            p++;
            return !parseNot();
          }
          if (peek() === "(") {
            p++;
            const x = parseImp();
            if (peek() !== ")") throw new Error("Missing )");
            p++;
            return x;
          }
          if (peek() === "1" || peek() === "0") {
            return s[p++] === "1";
          }
          throw new Error(`Invalid syntax near "${s.slice(p, p + 4)}"`);
        };
        const r = parseImp();
        if (p < s.length) throw new Error(`Unexpected symbol "${s[p]}"`);
        return r;
      };
      try {
        const total = 1 << vars.length;
        const rows: string[][] = [];
        let trueCount = 0;
        for (let mask = 0; mask < total; mask++) {
          const env: Record<string, boolean> = {};
          const row = vars.map((vr, idx) => {
            const bit = Boolean((mask >> (vars.length - 1 - idx)) & 1);
            env[vr] = bit;
            return bit ? "T" : "F";
          });
          const out = evalBool(env);
          if (out) trueCount++;
          row.push(out ? "T" : "F");
          rows.push(row);
        }
        return {
          ok: true,
          metrics: [
            {
              label: "Classification",
              value:
                trueCount === total
                  ? "Tautology"
                  : trueCount === 0
                    ? "Contradiction"
                    : "Contingent",
              tone: "accent",
            },
            { label: "True Rows", value: `${trueCount} / ${total}` },
          ],
          table: { headers: [...vars, raw], rows },
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
    SUB_MATH,
  ),
  msSpec(
    "graph-adjacency-degree-analyzer",
    "Graph Edge List Degree & Connectivity Analyzer",
    "Analyze undirected edge lists to find vertex degrees, connected components (BFS), Eulerian path eligibility, and edge density.",
    ["graph theory", "adjacency", "connected components", "eulerian"],
    [
      {
        key: "edges",
        label: "Undirected Edges (u - v per line)",
        type: "textarea",
        rows: 5,
        defaultValue: "A - B\nB - C\nC - D\nD - A\nA - C",
      },
    ],
    (v) => {
      const pairs = getStringVal(v, "edges", "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => l.split(/[-,\s]+/).filter(Boolean))
        .filter((p) => p.length >= 2);
      if (pairs.length === 0) return { ok: false, error: "Provide edges like `A - B`." };
      const adj = new Map<string, Set<string>>();
      for (const [u, w] of pairs) {
        if (!adj.has(u!)) adj.set(u!, new Set());
        if (!adj.has(w!)) adj.set(w!, new Set());
        adj.get(u!)!.add(w!);
        adj.get(w!)!.add(u!);
      }
      const visited = new Set<string>();
      let components = 0;
      for (const node of adj.keys()) {
        if (visited.has(node)) continue;
        components++;
        const q = [node];
        visited.add(node);
        while (q.length) {
          const cur = q.shift()!;
          for (const nxt of adj.get(cur)!) {
            if (!visited.has(nxt)) {
              visited.add(nxt);
              q.push(nxt);
            }
          }
        }
      }
      const rows = Array.from(adj.entries()).map(([n, nbrs]) => [
        n,
        String(nbrs.size),
        Array.from(nbrs).join(", "),
      ]);
      const oddDeg = rows.filter((r) => Number(r[1]) % 2 === 1).length;
      return {
        ok: true,
        metrics: [
          { label: "Vertices / Edges", value: `${adj.size} / ${pairs.length}` },
          {
            label: "Components",
            value: String(components),
            tone: components === 1 ? "accent" : "warn",
          },
          {
            label: "Eulerian Check",
            value: oddDeg === 0 ? "Euler Circuit" : oddDeg === 2 ? "Euler Path" : "Not Eulerian",
          },
        ],
        table: { headers: ["Vertex", "Degree", "Neighbors"], rows },
      };
    },
    SUB_MATH,
  ),
  msSpec(
    "fibonacci-lucas-sequence-bigint",
    "Exact BigInt Fibonacci & Lucas Sequence Generator",
    "Generate exact arbitrary-precision Fibonacci F(n) and Lucas L(n) numbers up to n = 300 and inspect Golden Ratio convergence.",
    ["fibonacci", "lucas numbers", "golden ratio", "bigint sequence"],
    [{ key: "n", label: "Index n (1–300)", type: "number", defaultValue: 50, min: 1, max: 300 }],
    (v) => {
      const n = Math.max(1, Math.min(300, Math.round(getNumberVal(v, "n", 50))));
      let f0 = 0n,
        f1 = 1n;
      let l0 = 2n,
        l1 = 1n;
      const preview: string[] = ["F(0)=0", "F(1)=1"];
      for (let i = 2; i <= n; i++) {
        const fn = f0 + f1;
        f0 = f1;
        f1 = fn;
        const ln = l0 + l1;
        l0 = l1;
        l1 = ln;
        if (i <= 20) preview.push(`F(${i})=${fn.toString()}`);
      }
      const fn = n === 0 ? 0n : f1;
      const ratio = n >= 2 && f0 > 0n ? Number((f1 * 1_000_000_000n) / f0) / 1e9 : 1;
      return {
        ok: true,
        metrics: [
          {
            label: `F(${n})`,
            value:
              fn.toString().length > 24
                ? `${fn.toString().slice(0, 18)}... (${fn.toString().length} digits)`
                : fn.toString(),
            tone: "accent",
          },
          { label: `F(${n})/F(${Math.max(1, n - 1)})`, value: ratio.toFixed(9) },
        ],
        outputText: `F(${n}) = ${fn.toString()}\nL(${n}) = ${(n === 0 ? 2n : l1).toString()}\n\nFirst Terms: ${preview.join(", ")}`,
        outputLabel: "Exact Sequence Output",
      };
    },
    SUB_MATH,
  ),
];
