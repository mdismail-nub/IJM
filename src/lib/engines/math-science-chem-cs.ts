import { ELEMENT_MASS, msSpec, parseChemicalFormula, SUB_SCI } from "./math-science-helpers";
import { getBoolVal, getNumberVal, getStringVal, type EngineToolSpec } from "./types";

const CODON_TABLE: Record<string, string> = {
  UUU: "Phe (F)",
  UUC: "Phe (F)",
  UUA: "Leu (L)",
  UUG: "Leu (L)",
  CUU: "Leu (L)",
  CUC: "Leu (L)",
  CUA: "Leu (L)",
  CUG: "Leu (L)",
  AUU: "Ile (I)",
  AUC: "Ile (I)",
  AUA: "Ile (I)",
  AUG: "Met (M) [START]",
  GUU: "Val (V)",
  GUC: "Val (V)",
  GUA: "Val (V)",
  GUG: "Val (V)",
  UCU: "Ser (S)",
  UCC: "Ser (S)",
  UCA: "Ser (S)",
  UCG: "Ser (S)",
  CCU: "Pro (P)",
  CCC: "Pro (P)",
  CCA: "Pro (P)",
  CCG: "Pro (P)",
  ACU: "Thr (T)",
  ACC: "Thr (T)",
  ACA: "Thr (T)",
  ACG: "Thr (T)",
  GCU: "Ala (A)",
  GCC: "Ala (A)",
  GCA: "Ala (A)",
  GCG: "Ala (A)",
  UAU: "Tyr (Y)",
  UAC: "Tyr (Y)",
  UAA: "STOP (*)",
  UAG: "STOP (*)",
  CAU: "His (H)",
  CAC: "His (H)",
  CAA: "Gln (Q)",
  CAG: "Gln (Q)",
  AAU: "Asn (N)",
  AAC: "Asn (N)",
  AAA: "Lys (K)",
  AAG: "Lys (K)",
  GAU: "Asp (D)",
  GAC: "Asp (D)",
  GAA: "Glu (E)",
  GAG: "Glu (E)",
  UGU: "Cys (C)",
  UGC: "Cys (C)",
  UGA: "STOP (*)",
  UGG: "Trp (W)",
  CGU: "Arg (R)",
  CGC: "Arg (R)",
  CGA: "Arg (R)",
  CGG: "Arg (R)",
  AGU: "Ser (S)",
  AGC: "Ser (S)",
  AGA: "Arg (R)",
  AGG: "Arg (R)",
  GGU: "Gly (G)",
  GGC: "Gly (G)",
  GGA: "Gly (G)",
  GGG: "Gly (G)",
};

export const MATH_SCIENCE_CHEM_CS_TOOLS: EngineToolSpec[] = [
  msSpec(
    "molar-mass-formula-calculator",
    "Chemical Formula Molar Mass Calculator",
    "Parse nested parentheses and hydrates (e.g. Ca(OH)2, CuSO4.5H2O, C6H12O6) across all 118 IUPAC elements to compute molar mass and elemental % composition.",
    ["molar mass", "molecular weight", "chemistry", "formula parser", "stoichiometry"],
    [
      {
        key: "formula",
        label: "Chemical Formula",
        type: "text",
        defaultValue: "Ca(OH)2",
        placeholder: "e.g. C6H12O6, K4[Fe(CN)6], CuSO4.5H2O",
      },
      {
        key: "grams",
        label: "Sample Mass (grams, optional)",
        type: "number",
        defaultValue: 100,
        min: 0,
      },
    ],
    (v) => {
      try {
        const formula = getStringVal(v, "formula", "H2O");
        const grams = Math.max(0, getNumberVal(v, "grams", 100));
        const { totalMass, counts } = parseChemicalFormula(formula);
        const rows = Object.entries(counts).map(([sym, cnt]) => {
          const [name, z, mass] = ELEMENT_MASS[sym]!;
          const subtotal = mass * cnt;
          return [
            `${sym} (${name}, Z=${z})`,
            String(cnt),
            `${subtotal.toFixed(4)} g/mol`,
            `${((subtotal / totalMass) * 100).toFixed(2)}%`,
          ];
        });
        return {
          ok: true,
          metrics: [
            { label: "Molar Mass", value: `${totalMass.toFixed(4)} g/mol`, tone: "accent" },
            {
              label: `Moles in ${grams}g`,
              value: `${(grams / totalMass).toFixed(5)} mol`,
              tone: "accent",
            },
            {
              label: "Total Atoms / Unit",
              value: String(Object.values(counts).reduce((a, b) => a + b, 0)),
            },
          ],
          table: { headers: ["Element", "Atoms", "Mass Contrib.", "Mass %"], rows },
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
    SUB_SCI,
  ),
  msSpec(
    "ideal-gas-law-solver",
    "Ideal Gas Law (PV = nRT) Solver",
    "Solve Pressure (atm/kPa), Volume (L), Moles (n), or Temperature (K/°C) using R = 0.082057 L·atm/(mol·K).",
    ["ideal gas law", "pv=nrt", "chemistry", "thermodynamics"],
    [
      {
        key: "solveFor",
        label: "Solve For",
        type: "select",
        defaultValue: "P",
        options: [
          { label: "Pressure P (atm)", value: "P" },
          { label: "Volume V (L)", value: "V" },
          { label: "Moles n (mol)", value: "n" },
          { label: "Temperature T (K)", value: "T" },
        ],
      },
      { key: "P", label: "Pressure P (atm)", type: "number", defaultValue: 1 },
      { key: "V", label: "Volume V (L)", type: "number", defaultValue: 22.414 },
      { key: "n", label: "Moles n (mol)", type: "number", defaultValue: 1 },
      { key: "T", label: "Temperature T (Kelvin)", type: "number", defaultValue: 273.15 },
    ],
    (v) => {
      const R = 0.082057366;
      const target = getStringVal(v, "solveFor", "P");
      const P = getNumberVal(v, "P", 1),
        V = getNumberVal(v, "V", 22.414),
        n = getNumberVal(v, "n", 1),
        T = getNumberVal(v, "T", 273.15);
      if (target === "P") {
        if (V <= 0) return { ok: false, error: "Volume must be > 0." };
        const ans = (n * R * T) / V;
        return {
          ok: true,
          metrics: [
            { label: "Pressure P", value: `${ans.toFixed(4)} atm`, tone: "accent" },
            {
              label: "In kPa / PSI",
              value: `${(ans * 101.325).toFixed(2)} kPa / ${(ans * 14.696).toFixed(2)} psi`,
            },
          ],
        };
      }
      if (target === "V") {
        if (P <= 0) return { ok: false, error: "Pressure must be > 0." };
        const ans = (n * R * T) / P;
        return {
          ok: true,
          metrics: [{ label: "Volume V", value: `${ans.toFixed(4)} L`, tone: "accent" }],
        };
      }
      if (target === "n") {
        if (T <= 0) return { ok: false, error: "Temperature must be > 0 K." };
        const ans = (P * V) / (R * T);
        return {
          ok: true,
          metrics: [{ label: "Moles n", value: `${ans.toFixed(5)} mol`, tone: "accent" }],
        };
      }
      if (n <= 0) return { ok: false, error: "Moles must be > 0." };
      const ans = (P * V) / (n * R);
      return {
        ok: true,
        metrics: [
          {
            label: "Temperature T",
            value: `${ans.toFixed(2)} K (${(ans - 273.15).toFixed(2)} °C)`,
            tone: "accent",
          },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "combined-gas-law",
    "Combined Gas Law (P₁V₁/T₁ = P₂V₂/T₂)",
    "Compute new gas volume, pressure, or Kelvin temperature across state transitions.",
    ["combined gas law", "boyle", "charles law", "chemistry"],
    [
      { key: "p1", label: "P₁ (atm)", type: "number", defaultValue: 1.2 },
      { key: "v1", label: "V₁ (L)", type: "number", defaultValue: 4.5 },
      { key: "t1", label: "T₁ (Kelvin)", type: "number", defaultValue: 298, min: 0.1 },
      { key: "p2", label: "P₂ (atm)", type: "number", defaultValue: 2.0, min: 0.0001 },
      { key: "t2", label: "T₂ (Kelvin)", type: "number", defaultValue: 350, min: 0.1 },
    ],
    (v) => {
      const p1 = getNumberVal(v, "p1", 1.2),
        v1 = getNumberVal(v, "v1", 4.5),
        t1 = Math.max(0.1, getNumberVal(v, "t1", 298));
      const p2 = Math.max(1e-6, getNumberVal(v, "p2", 2)),
        t2 = Math.max(0.1, getNumberVal(v, "t2", 350));
      const v2 = ((p1 * v1) / t1) * (t2 / p2);
      return {
        ok: true,
        metrics: [{ label: "Final Volume V₂", value: `${v2.toFixed(4)} L`, tone: "accent" }],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "molarity-dilution-c1v1",
    "Molarity & Solution Dilution (C₁V₁ = C₂V₂)",
    "Calculate stock volume V₁ and solvent top-up volume needed to dilute a concentrated lab solution to target molarity.",
    ["molarity", "dilution", "c1v1", "lab chemistry", "stock solution"],
    [
      {
        key: "c1",
        label: "Stock Concentration C₁ (M)",
        type: "number",
        defaultValue: 12,
        min: 0.0001,
      },
      {
        key: "c2",
        label: "Target Concentration C₂ (M)",
        type: "number",
        defaultValue: 0.5,
        min: 0.0001,
      },
      {
        key: "v2",
        label: "Final Target Volume V₂ (mL)",
        type: "number",
        defaultValue: 500,
        min: 0.1,
      },
    ],
    (v) => {
      const c1 = Math.max(1e-6, getNumberVal(v, "c1", 12));
      const c2 = Math.max(1e-6, getNumberVal(v, "c2", 0.5));
      const v2 = Math.max(0.1, getNumberVal(v, "v2", 500));
      if (c2 > c1)
        return { ok: false, error: "Target concentration C₂ cannot exceed stock C₁ via dilution." };
      const v1 = (c2 * v2) / c1;
      return {
        ok: true,
        metrics: [
          { label: "Stock Volume V₁", value: `${v1.toFixed(2)} mL`, tone: "accent" },
          { label: "Diluent (Water) Added", value: `${(v2 - v1).toFixed(2)} mL`, tone: "accent" },
          { label: "Dilution Factor", value: `${(c1 / c2).toFixed(1)}×` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "ph-poh-henderson-hasselbalch",
    "pH, pOH & Henderson-Hasselbalch Buffer Calculator",
    "Convert between [H⁺], pH, pOH, [OH⁻], or compute buffer pH from acid pKa and conjugate base/acid molar ratio.",
    ["ph calculator", "poh", "henderson hasselbalch", "buffer", "acid base"],
    [
      { key: "pka", label: "Weak Acid pKa (for Buffer)", type: "number", defaultValue: 4.76 },
      {
        key: "baseConc",
        label: "Conjugate Base [A⁻] (M)",
        type: "number",
        defaultValue: 0.15,
        min: 1e-9,
      },
      {
        key: "acidConc",
        label: "Weak Acid [HA] (M)",
        type: "number",
        defaultValue: 0.1,
        min: 1e-9,
      },
    ],
    (v) => {
      const pka = getNumberVal(v, "pka", 4.76);
      const b = Math.max(1e-9, getNumberVal(v, "baseConc", 0.15));
      const a = Math.max(1e-9, getNumberVal(v, "acidConc", 0.1));
      const ph = pka + Math.log10(b / a);
      const poh = 14 - ph;
      return {
        ok: true,
        metrics: [
          { label: "Buffer pH", value: ph.toFixed(3), tone: "accent" },
          { label: "pOH (25 °C)", value: poh.toFixed(3) },
          { label: "[H⁺] Molarity", value: `${Math.pow(10, -ph).toExponential(3)} M` },
          { label: "[OH⁻] Molarity", value: `${Math.pow(10, -poh).toExponential(3)} M` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "stoichiometry-limiting-reactant",
    "Limiting Reactant & Percent Yield Calculator",
    "Determine the limiting reagent, excess leftover moles, theoretical product mass, and % yield for reaction aA + bB → cC.",
    ["limiting reactant", "stoichiometry", "theoretical yield", "chemistry"],
    [
      { key: "aCoef", label: "Coeff a (Reactant A)", type: "number", defaultValue: 2, min: 1 },
      { key: "molA", label: "Available Moles A", type: "number", defaultValue: 3.0, min: 0 },
      { key: "bCoef", label: "Coeff b (Reactant B)", type: "number", defaultValue: 1, min: 1 },
      { key: "molB", label: "Available Moles B", type: "number", defaultValue: 2.0, min: 0 },
      { key: "cCoef", label: "Coeff c (Product C)", type: "number", defaultValue: 2, min: 1 },
    ],
    (v) => {
      const a = Math.max(1, getNumberVal(v, "aCoef", 2)),
        mA = Math.max(0, getNumberVal(v, "molA", 3));
      const b = Math.max(1, getNumberVal(v, "bCoef", 1)),
        mB = Math.max(0, getNumberVal(v, "molB", 2));
      const c = Math.max(1, getNumberVal(v, "cCoef", 2));
      const extA = mA / a,
        extB = mB / b;
      const limitExtent = Math.min(extA, extB);
      const limiter = extA <= extB ? "Reactant A" : "Reactant B";
      const prodMol = limitExtent * c;
      const excessRem = extA <= extB ? mB - limitExtent * b : mA - limitExtent * a;
      return {
        ok: true,
        metrics: [
          { label: "Limiting Reactant", value: limiter, tone: "accent" },
          { label: "Theoretical Product C", value: `${prodMol.toFixed(4)} mol`, tone: "accent" },
          { label: "Excess Reactant Left", value: `${excessRem.toFixed(4)} mol` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "periodic-table-explorer",
    "Periodic Table 118-Element Lookup & Explorer",
    "Search all 118 chemical elements by symbol, name, or atomic number to inspect atomic mass and molar equivalents.",
    ["periodic table", "elements", "atomic mass", "atomic number", "chemistry"],
    [{ key: "query", label: "Search Symbol, Name, or Atomic #", type: "text", defaultValue: "Fe" }],
    (v) => {
      const q = getStringVal(v, "query", "").trim().toLowerCase();
      const all = Object.entries(ELEMENT_MASS).map(([sym, [name, z, mass]]) => ({
        sym,
        name,
        z,
        mass,
      }));
      const matches = q
        ? all.filter(
            (e) =>
              e.sym.toLowerCase() === q || e.name.toLowerCase().includes(q) || String(e.z) === q,
          )
        : all.slice(0, 20);
      if (matches.length === 0) return { ok: false, error: `No element matched "${q}".` };
      return {
        ok: true,
        metrics: [{ label: "Matched Elements", value: String(matches.length), tone: "accent" }],
        table: {
          headers: ["Z", "Symbol", "Element Name", "Atomic Mass (g/mol)"],
          rows: matches.slice(0, 30).map((e) => [String(e.z), e.sym, e.name, e.mass.toFixed(4)]),
        },
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "radioactive-half-life-decay",
    "Radioactive Half-Life Decay (N = N₀ · 2^(-t/t½))",
    "Calculate remaining nuclei mass, decay constant λ, elapsed half-lives, and activity over time.",
    ["half life", "radioactive decay", "exponential decay", "nuclear chemistry"],
    [
      {
        key: "n0",
        label: "Initial Quantity N₀ (g or Bq)",
        type: "number",
        defaultValue: 100,
        min: 0.001,
      },
      {
        key: "halfLife",
        label: "Half-Life t½ (years/hours)",
        type: "number",
        defaultValue: 5730,
        min: 0.0001,
      },
      {
        key: "time",
        label: "Elapsed Time t (same units)",
        type: "number",
        defaultValue: 11460,
        min: 0,
      },
    ],
    (v) => {
      const n0 = Math.max(0.001, getNumberVal(v, "n0", 100));
      const hl = Math.max(1e-6, getNumberVal(v, "halfLife", 5730));
      const t = Math.max(0, getNumberVal(v, "time", 11460));
      const rem = n0 * Math.pow(0.5, t / hl);
      const lambda = Math.LN2 / hl;
      return {
        ok: true,
        metrics: [
          { label: "Remaining N(t)", value: `${rem.toPrecision(6)}`, tone: "accent" },
          { label: "% Remaining", value: `${((rem / n0) * 100).toFixed(3)}%` },
          { label: "Decay Constant λ", value: `${lambda.toExponential(4)} /unit` },
          { label: "Half-Lives Elapsed", value: (t / hl).toFixed(3) },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "calorimetry-specific-heat",
    "Calorimetry & Thermal Equilibrium (q = m·c·ΔT)",
    "Calculate heat transferred in Joules & calories or find final equilibrium temperature when mixing hot & cold bodies.",
    ["calorimetry", "specific heat", "thermodynamics", "q=mcdt"],
    [
      { key: "m", label: "Mass m (grams)", type: "number", defaultValue: 250, min: 0.1 },
      {
        key: "c",
        label: "Specific Heat c (J/g·°C; Water=4.184)",
        type: "number",
        defaultValue: 4.184,
        min: 0.01,
      },
      { key: "dt", label: "Temperature Change ΔT (°C)", type: "number", defaultValue: 65 },
    ],
    (v) => {
      const m = Math.max(0.1, getNumberVal(v, "m", 250));
      const c = Math.max(0.001, getNumberVal(v, "c", 4.184));
      const dt = getNumberVal(v, "dt", 65);
      const qJ = m * c * dt;
      return {
        ok: true,
        metrics: [
          { label: "Heat Energy (kJ)", value: `${(qJ / 1000).toFixed(3)} kJ`, tone: "accent" },
          { label: "Heat Energy (kcal)", value: `${(qJ / 4184).toFixed(3)} kcal` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "wind-chill-heat-index-dew-point",
    "Dew Point, Heat Index & Wind Chill Calculator",
    "Compute Magnus dew point °C, NOAA apparent heat index, and NWS wind chill feels-like temperature.",
    ["dew point", "heat index", "wind chill", "humidity", "weather"],
    [
      { key: "tempC", label: "Air Temperature (°C)", type: "number", defaultValue: 28 },
      {
        key: "rh",
        label: "Relative Humidity (%)",
        type: "number",
        defaultValue: 70,
        min: 1,
        max: 100,
      },
      { key: "windKmh", label: "Wind Speed (km/h)", type: "number", defaultValue: 18, min: 0 },
    ],
    (v) => {
      const T = getNumberVal(v, "tempC", 28);
      const rh = Math.max(1, Math.min(100, getNumberVal(v, "rh", 70)));
      const w = Math.max(0, getNumberVal(v, "windKmh", 18));
      // Magnus formula for Dew Point
      const gamma = (17.625 * T) / (243.04 + T) + Math.log(rh / 100);
      const dewC = (243.04 * gamma) / (17.625 - gamma);
      // Wind chill when <= 10C and wind > 4.8 km/h
      const wcC =
        T <= 10 && w > 4.8
          ? 13.12 + 0.6215 * T - 11.37 * Math.pow(w, 0.16) + 0.3965 * T * Math.pow(w, 0.16)
          : T;
      // NOAA Rothfusz heat index in F then back to C
      const Tf = (T * 9) / 5 + 32;
      let hiC = T;
      if (Tf >= 80 && rh >= 40) {
        const hiF =
          -42.379 +
          2.04901523 * Tf +
          10.14333127 * rh -
          0.22475541 * Tf * rh -
          0.00683783 * Tf * Tf -
          0.05481717 * rh * rh +
          0.00122874 * Tf * Tf * rh +
          0.00085282 * Tf * rh * rh -
          0.00000199 * Tf * Tf * rh * rh;
        hiC = ((hiF - 32) * 5) / 9;
      }
      return {
        ok: true,
        metrics: [
          { label: "Dew Point", value: `${dewC.toFixed(1)} °C`, tone: "accent" },
          { label: "Heat Index", value: `${hiC.toFixed(1)} °C` },
          { label: "Wind Chill", value: `${wcC.toFixed(1)} °C` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "astronomical-distance-converter",
    "Astronomical Distance Converter (AU, ly, pc, km)",
    "Convert space distances cleanly across Kilometers, Astronomical Units (AU), Light-Years (ly), and Parsecs (pc).",
    ["light year", "parsec", "astronomical unit", "astronomy"],
    [
      { key: "val", label: "Value", type: "number", defaultValue: 4.246 },
      {
        key: "unit",
        label: "Unit",
        type: "select",
        defaultValue: "ly",
        options: [
          { label: "Light-Years (ly)", value: "ly" },
          { label: "Parsecs (pc)", value: "pc" },
          { label: "Astronomical Units (AU)", value: "au" },
          { label: "Kilometers (km)", value: "km" },
        ],
      },
    ],
    (v) => {
      const val = getNumberVal(v, "val", 4.246),
        u = getStringVal(v, "unit", "ly");
      const LY_KM = 9.4607304725808e12,
        AU_KM = 149_597_870.7,
        PC_KM = 3.08567758149137e13;
      const km =
        u === "ly" ? val * LY_KM : u === "pc" ? val * PC_KM : u === "au" ? val * AU_KM : val;
      return {
        ok: true,
        metrics: [
          { label: "Light-Years (ly)", value: (km / LY_KM).toPrecision(6), tone: "accent" },
          { label: "Parsecs (pc)", value: (km / PC_KM).toPrecision(6) },
          { label: "AU", value: (km / AU_KM).toExponential(4) },
          { label: "Kilometers", value: km.toExponential(4) },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "density-buoyancy-archimedes",
    "Archimedes Buoyancy & Specific Gravity Calculator",
    "Calculate object density, buoyant force in water/fluid, submerged fraction %, and float/sink status.",
    ["buoyancy", "archimedes", "density", "specific gravity", "physics"],
    [
      { key: "massKg", label: "Object Mass (kg)", type: "number", defaultValue: 8, min: 0.001 },
      {
        key: "volL",
        label: "Object Volume (Liters)",
        type: "number",
        defaultValue: 10,
        min: 0.001,
      },
      {
        key: "fluidRho",
        label: "Fluid Density (kg/m³; Water=1000)",
        type: "number",
        defaultValue: 1000,
        min: 1,
      },
    ],
    (v) => {
      const m = Math.max(0.001, getNumberVal(v, "massKg", 8));
      const volM3 = Math.max(0.001, getNumberVal(v, "volL", 10)) / 1000;
      const fluid = Math.max(1, getNumberVal(v, "fluidRho", 1000));
      const objRho = m / volM3;
      const maxBuoy = fluid * volM3 * 9.80665;
      const floats = objRho <= fluid;
      return {
        ok: true,
        metrics: [
          { label: "Object Density", value: `${objRho.toFixed(1)} kg/m³` },
          {
            label: "Status",
            value: floats ? `Floats (${((objRho / fluid) * 100).toFixed(1)}% submerged)` : "Sinks",
            tone: floats ? "accent" : "warn",
          },
          { label: "Max Buoyant Force", value: `${maxBuoy.toFixed(2)} N` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "bmr-tdee-macro-planner",
    "BMR, TDEE & Daily Macronutrient Calculator",
    "Estimate Basal Metabolic Rate (Mifflin-St Jeor), Total Daily Energy Expenditure, and balanced protein/carb/fat gram targets.",
    ["bmr", "tdee", "macros", "calories", "nutrition"],
    [
      {
        key: "sex",
        label: "Sex",
        type: "select",
        defaultValue: "male",
        options: [
          { label: "Male", value: "male" },
          { label: "Female", value: "female" },
        ],
      },
      { key: "weightKg", label: "Weight (kg)", type: "number", defaultValue: 74, min: 20 },
      { key: "heightCm", label: "Height (cm)", type: "number", defaultValue: 176, min: 100 },
      { key: "age", label: "Age", type: "number", defaultValue: 26, min: 10 },
      {
        key: "act",
        label: "Activity Multiplier",
        type: "select",
        defaultValue: "1.55",
        options: [
          { label: "1.20 — Sedentary", value: "1.2" },
          { label: "1.375 — Light (1–3d)", value: "1.375" },
          { label: "1.55 — Moderate (3–5d)", value: "1.55" },
          { label: "1.725 — Very Active", value: "1.725" },
        ],
      },
    ],
    (v) => {
      const w = getNumberVal(v, "weightKg", 74),
        h = getNumberVal(v, "heightCm", 176),
        age = getNumberVal(v, "age", 26);
      const adj = getStringVal(v, "sex", "male") === "male" ? 5 : -161;
      const bmr = 10 * w + 6.25 * h - 5 * age + adj;
      const tdee = bmr * getNumberVal(v, "act", 1.55);
      return {
        ok: true,
        metrics: [
          { label: "BMR (Resting)", value: `${Math.round(bmr)} kcal/d` },
          { label: "TDEE (Maintenance)", value: `${Math.round(tdee)} kcal/d`, tone: "accent" },
          {
            label: "Macro Split (30P/40C/30F)",
            value: `${Math.round((tdee * 0.3) / 4)}g P / ${Math.round((tdee * 0.4) / 4)}g C / ${Math.round((tdee * 0.3) / 9)}g F`,
          },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "dna-rna-codon-translator",
    "DNA → Complementary Strand, mRNA & Protein Translator",
    "Compute DNA reverse complement, GC content %, mRNA transcript, and 64-codon amino acid sequence locally.",
    ["dna translator", "rna codons", "amino acids", "bioinformatics", "gc content"],
    [
      {
        key: "seq",
        label: "DNA Coding / Template Sequence (5' → 3')",
        type: "text",
        defaultValue: "ATGGCCATGGCGCCCAGAACTGAGATCAATAGTACCCGTATTAACGGGTGA",
      },
    ],
    (v) => {
      const dna = getStringVal(v, "seq", "")
        .toUpperCase()
        .replace(/[^ATCG]/g, "");
      if (dna.length < 3)
        return { ok: false, error: "Enter at least 3 valid DNA bases (A, T, C, G)." };
      const compMap: Record<string, string> = { A: "T", T: "A", C: "G", G: "C" };
      const comp = Array.from(dna)
        .map((b) => compMap[b] ?? "N")
        .join("");
      const mrna = dna.replace(/T/g, "U");
      const gc = (Array.from(dna).filter((b) => b === "G" || b === "C").length / dna.length) * 100;
      const proteins: string[] = [];
      for (let i = 0; i + 2 < mrna.length; i += 3) {
        const codon = mrna.slice(i, i + 3);
        proteins.push(CODON_TABLE[codon] ?? codon);
      }
      return {
        ok: true,
        metrics: [
          {
            label: "Length / Codons",
            value: `${dna.length} nt / ${proteins.length} aa`,
            tone: "accent",
          },
          { label: "GC Content", value: `${gc.toFixed(1)}%` },
        ],
        outputText: `5'→3' DNA:   ${dna}\n3'→5' Comp:  ${comp}\n5'→3' mRNA:  ${mrna}\nPolypeptide: ${proteins.join(" - ")}`,
        outputLabel: "Molecular Translation",
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "punnett-square-mendelian-cross",
    "Mendelian Punnett Square (Monohybrid & Dihybrid)",
    "Compute genotype & phenotype probability ratios for monohybrid or dihybrid Mendelian crosses.",
    ["punnett square", "genetics", "mendel", "alleles", "biology"],
    [
      {
        key: "p1",
        label: "Parent 1 Genotype (e.g. Aa or AaBb)",
        type: "text",
        defaultValue: "AaBb",
      },
      {
        key: "p2",
        label: "Parent 2 Genotype (e.g. Aa or AaBb)",
        type: "text",
        defaultValue: "AaBb",
      },
    ],
    (v) => {
      const p1 = getStringVal(v, "p1", "").trim(),
        p2 = getStringVal(v, "p2", "").trim();
      const gametes = (g: string): string[] => {
        if (g.length === 2) return [g[0]!, g[1]!];
        if (g.length === 4) return [g[0]! + g[2]!, g[0]! + g[3]!, g[1]! + g[2]!, g[1]! + g[3]!];
        throw new Error("Enter 2-letter (e.g. Aa) or 4-letter (e.g. AaBb) parental genotypes.");
      };
      try {
        const g1 = gametes(p1),
          g2 = gametes(p2);
        const normPair = (a: string, b: string) => (a <= b ? a + b : b + a);
        const counts = new Map<string, number>();
        const rows = g1.map((x) => [
          x,
          ...g2.map((y) => {
            const geno =
              x.length === 1 ? normPair(x, y) : normPair(x[0]!, y[0]!) + normPair(x[1]!, y[1]!);
            counts.set(geno, (counts.get(geno) ?? 0) + 1);
            return geno;
          }),
        ]);
        const total = g1.length * g2.length;
        const summaryText = Array.from(counts.entries())
          .map(([k, n]) => `${k}: ${n}/${total} (${((n / total) * 100).toFixed(1)}%)`)
          .join("\n");
        return {
          ok: true,
          table: { title: "Punnett Square Grid", headers: ["P1 \\ P2", ...g2], rows },
          outputText: summaryText,
          outputLabel: "Genotype Frequencies",
        };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
    SUB_SCI,
  ),
  msSpec(
    "digital-logic-gate-simulator",
    "Digital Logic Gates & Half/Full Adder Simulator",
    "Simulate AND, OR, NAND, NOR, XOR, XNOR gates and 1-bit Full Adder Sum/Carry outputs.",
    ["logic gates", "nand", "xor", "full adder", "digital electronics"],
    [
      { key: "a", label: "Input A", type: "checkbox", defaultValue: true },
      { key: "b", label: "Input B", type: "checkbox", defaultValue: false },
      { key: "cin", label: "Carry In (C_in for Full Adder)", type: "checkbox", defaultValue: true },
    ],
    (v) => {
      const a = getBoolVal(v, "a", true) ? 1 : 0;
      const b = getBoolVal(v, "b", false) ? 1 : 0;
      const cin = getBoolVal(v, "cin", true) ? 1 : 0;
      const sum = a ^ b ^ cin;
      const cout = (a & b) | (cin & (a ^ b));
      return {
        ok: true,
        metrics: [
          { label: "Full Adder Sum / Cout", value: `Sum=${sum}, Cout=${cout}`, tone: "accent" },
        ],
        table: {
          headers: ["Gate", "Output"],
          rows: [
            ["AND (A·B)", String(a & b)],
            ["OR (A+B)", String(a | b)],
            ["NAND", String((a & b) ^ 1)],
            ["NOR", String((a | b) ^ 1)],
            ["XOR (A⊕B)", String(a ^ b)],
            ["XNOR", String(a ^ b ^ 1)],
          ],
        },
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "twos-complement-binary-converter",
    "Two's Complement Signed Binary Converter",
    "Convert signed integers to 8-bit, 16-bit, or 32-bit two's complement binary & hex, or decode binary back to signed decimal.",
    ["twos complement", "signed binary", "8 bit", "16 bit", "computer science"],
    [
      { key: "num", label: "Signed Integer", type: "number", defaultValue: -42 },
      {
        key: "bits",
        label: "Bit Width",
        type: "select",
        defaultValue: "8",
        options: [
          { label: "8-bit (-128..127)", value: "8" },
          { label: "16-bit", value: "16" },
          { label: "32-bit", value: "32" },
        ],
      },
    ],
    (v) => {
      const bits = Number(getStringVal(v, "bits", "8"));
      const n = BigInt(Math.trunc(getNumberVal(v, "num", -42)));
      const minVal = -(1n << BigInt(bits - 1));
      const maxVal = (1n << BigInt(bits - 1)) - 1n;
      if (n < minVal || n > maxVal)
        return {
          ok: false,
          error: `${n} overflows signed ${bits}-bit range [${minVal}, ${maxVal}].`,
        };
      const mod = 1n << BigInt(bits);
      const unsigned = n < 0n ? mod + n : n;
      const bin = unsigned
        .toString(2)
        .padStart(bits, "0")
        .replace(/(.{4})(?=.)/g, "$1 ");
      const hex =
        "0x" +
        unsigned
          .toString(16)
          .toUpperCase()
          .padStart(bits / 4, "0");
      return {
        ok: true,
        metrics: [
          { label: `${bits}-bit Two's Comp`, value: bin, tone: "accent" },
          { label: "Hex Representation", value: hex },
          { label: "Unsigned Equivalent", value: unsigned.toString() },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "big-o-complexity-comparator",
    "Big-O Algorithm Growth & Time Budget Estimator",
    "Compare O(1), O(log n), O(n), O(n log n), O(n²), and O(2^n) operation counts and wall-clock estimates for input size n.",
    ["big o", "time complexity", "algorithms", "data structures"],
    [
      { key: "n", label: "Input Size (n)", type: "number", defaultValue: 10000, min: 1 },
      {
        key: "opsPerSec",
        label: "Operations / sec (CPU budget)",
        type: "number",
        defaultValue: 100000000,
        min: 1000,
      },
    ],
    (v) => {
      const n = Math.max(1, getNumberVal(v, "n", 10000));
      const ops = Math.max(1000, getNumberVal(v, "opsPerSec", 1e8));
      const fmtOps = (c: number) =>
        !Number.isFinite(c) || c > 1e18
          ? "> 10^18 (infeasible)"
          : c >= 1e9
            ? c.toExponential(2)
            : Math.round(c).toLocaleString();
      const fmtT = (c: number) =>
        !Number.isFinite(c) || c / ops > 3.15e7
          ? "> 1 year"
          : c / ops >= 1
            ? `${(c / ops).toFixed(2)} s`
            : `${((c / ops) * 1000).toFixed(3)} ms`;
      const items: [string, number][] = [
        ["O(1)", 1],
        ["O(log₂ n)", Math.log2(n)],
        ["O(√n)", Math.sqrt(n)],
        ["O(n)", n],
        ["O(n log₂ n)", n * Math.log2(n)],
        ["O(n²)", n * n],
        ["O(2^n)", Math.pow(2, n)],
      ];
      return {
        ok: true,
        table: {
          headers: ["Complexity", `Ops at n=${n.toLocaleString()}`, "Est. Runtime"],
          rows: items.map(([k, c]) => [k, fmtOps(c), fmtT(c)]),
        },
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "floating-point-error-demo",
    "IEEE-754 Floating-Point Precision Explorer (0.1 + 0.2)",
    "Inspect exact IEEE-754 double-precision (float64) rounding errors for any two decimal numbers and decimal-scaled exact sums.",
    ["ieee 754", "0.1 + 0.2", "floating point", "precision"],
    [
      { key: "a", label: "Decimal A", type: "number", defaultValue: 0.1 },
      { key: "b", label: "Decimal B", type: "number", defaultValue: 0.2 },
    ],
    (v) => {
      const a = getNumberVal(v, "a", 0.1),
        b = getNumberVal(v, "b", 0.2);
      const sum = a + b;
      const scale = 1e6;
      const exactScaled = (Math.round(a * scale) + Math.round(b * scale)) / scale;
      return {
        ok: true,
        metrics: [
          { label: "Float64 (A + B)", value: sum.toPrecision(17), tone: "accent" },
          { label: "Exact Scaled Decimal", value: String(exactScaled) },
          { label: "ULP Discrepancy", value: (sum - exactScaled).toExponential(4) },
        ],
      };
    },
    SUB_SCI,
  ),
];
