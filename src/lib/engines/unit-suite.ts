import {
  getNumberVal,
  getStringVal,
  type EngineRunResult,
  type EngineToolSpec,
  type EngineValues,
} from "./types";

const SUBCATEGORY = "Unit & Practical Converters";

function unitSpec(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  fields: EngineToolSpec["fields"],
  run: (v: EngineValues) => EngineRunResult,
): EngineToolSpec {
  return {
    slug,
    family: "unit-extra",
    categorySlug: "data-tools",
    subcategory: SUBCATEGORY,
    name,
    desc,
    keywords,
    inputTypes: ["number", "unit"],
    outputTypes: ["table", "metrics"],
    capabilities: ["unit-conversion"],
    fields,
    run: (v) => run(v),
  };
}

function linearUnitTool(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  units: { label: string; value: string; toBase: number }[],
  defaultUnit: string,
  defaultVal = 10,
): EngineToolSpec {
  return unitSpec(
    slug,
    name,
    desc,
    keywords,
    [
      { key: "value", label: "Value", type: "number", defaultValue: defaultVal },
      {
        key: "from",
        label: "From Unit",
        type: "select",
        defaultValue: defaultUnit,
        options: units.map((u) => ({ label: u.label, value: u.value })),
      },
      {
        key: "decimals",
        label: "Precision Decimals",
        type: "number",
        defaultValue: 4,
        min: 0,
        max: 10,
      },
    ],
    (v) => {
      const raw = getNumberVal(v, "value", NaN);
      if (!Number.isFinite(raw)) return { ok: false, error: "Enter a valid numeric value." };
      const fromKey = getStringVal(v, "from", defaultUnit);
      const fromUnit = units.find((u) => u.value === fromKey) ?? units[0]!;
      const dec = Math.max(0, Math.min(10, Math.trunc(getNumberVal(v, "decimals", 4))));
      const baseVal = raw * fromUnit.toBase;
      const rows = units.map((u) => {
        const converted = baseVal / u.toBase;
        const formatted =
          Math.abs(converted) >= 1e-4 || converted === 0
            ? Number(converted.toFixed(dec)).toString()
            : converted.toExponential(3);
        return [u.label, formatted];
      });
      return {
        ok: true,
        summary: `${raw} ${fromUnit.label} converted across ${units.length} units.`,
        table: { title: "All Unit Equivalents", headers: ["Unit", "Value"], rows },
        metrics: rows.slice(0, 4).map(([label, value], i) => ({
          label: label!,
          value: value!,
          tone: i === 0 ? "accent" : "default",
        })),
      };
    },
  );
}

export const UNIT_SUITE_TOOLS: EngineToolSpec[] = [
  // 1
  linearUnitTool(
    "length-distance-converter",
    "Length & Distance Converter",
    "Convert accurately between millimeters, centimeters, meters, kilometers, inches, feet, yards, miles, and nautical miles.",
    ["length converter", "meters to feet", "inches to cm", "km to miles", "distance"],
    [
      { label: "Meters (m)", value: "m", toBase: 1 },
      { label: "Kilometers (km)", value: "km", toBase: 1000 },
      { label: "Centimeters (cm)", value: "cm", toBase: 0.01 },
      { label: "Millimeters (mm)", value: "mm", toBase: 0.001 },
      { label: "Inches (in)", value: "in", toBase: 0.0254 },
      { label: "Feet (ft)", value: "ft", toBase: 0.3048 },
      { label: "Yards (yd)", value: "yd", toBase: 0.9144 },
      { label: "Miles (mi)", value: "mi", toBase: 1609.344 },
      { label: "Nautical Miles (nmi)", value: "nmi", toBase: 1852 },
    ],
    "km",
    5,
  ),
  // 2
  linearUnitTool(
    "weight-mass-converter",
    "Weight & Mass Converter",
    "Convert milligrams, grams, kilograms, metric tonnes, ounces, pounds, and stone.",
    ["weight converter", "kg to lbs", "grams to ounces", "mass", "pounds"],
    [
      { label: "Kilograms (kg)", value: "kg", toBase: 1 },
      { label: "Grams (g)", value: "g", toBase: 0.001 },
      { label: "Milligrams (mg)", value: "mg", toBase: 0.000001 },
      { label: "Metric Tonnes (t)", value: "t", toBase: 1000 },
      { label: "Pounds (lb)", value: "lb", toBase: 0.45359237 },
      { label: "Ounces (oz)", value: "oz", toBase: 0.028349523125 },
      { label: "Stone (st)", value: "st", toBase: 6.35029318 },
    ],
    "kg",
    70,
  ),
  // 3
  unitSpec(
    "temperature-converter",
    "Temperature Converter (°C / °F / K / °R)",
    "Convert Celsius, Fahrenheit, Kelvin, and Rankine with boiling/freezing point context.",
    ["temperature", "celsius to fahrenheit", "kelvin", "rankine"],
    [
      { key: "value", label: "Temperature", type: "number", defaultValue: 22 },
      {
        key: "from",
        label: "Scale",
        type: "select",
        defaultValue: "c",
        options: [
          { label: "Celsius (°C)", value: "c" },
          { label: "Fahrenheit (°F)", value: "f" },
          { label: "Kelvin (K)", value: "k" },
          { label: "Rankine (°R)", value: "r" },
        ],
      },
    ],
    (v) => {
      const val = getNumberVal(v, "value", NaN);
      const from = getStringVal(v, "from", "c");
      if (!Number.isFinite(val)) return { ok: false, error: "Enter a valid temperature." };
      const c =
        from === "c"
          ? val
          : from === "f"
            ? ((val - 32) * 5) / 9
            : from === "k"
              ? val - 273.15
              : ((val - 491.67) * 5) / 9;
      if (c < -273.15)
        return {
          ok: false,
          error: "Temperature cannot be below absolute zero (-273.15 °C / 0 K).",
        };
      const f = (c * 9) / 5 + 32;
      const k = c + 273.15;
      const r = (c + 273.15) * 1.8;
      return {
        ok: true,
        metrics: [
          { label: "Celsius", value: `${c.toFixed(2)} °C`, tone: "accent" },
          { label: "Fahrenheit", value: `${f.toFixed(2)} °F` },
          { label: "Kelvin", value: `${k.toFixed(2)} K` },
          { label: "Rankine", value: `${r.toFixed(2)} °R` },
        ],
      };
    },
  ),
  // 4
  linearUnitTool(
    "area-converter",
    "Area & Land Size Converter",
    "Convert sq meters, sq kilometers, hectares, acres, sq feet, sq yards, and sq miles.",
    ["area converter", "sqft to sqm", "acres to hectares", "land size"],
    [
      { label: "Square Meters (m²)", value: "m2", toBase: 1 },
      { label: "Square Feet (ft²)", value: "ft2", toBase: 0.09290304 },
      { label: "Square Yards (yd²)", value: "yd2", toBase: 0.83612736 },
      { label: "Acres", value: "acre", toBase: 4046.8564224 },
      { label: "Hectares (ha)", value: "ha", toBase: 10000 },
      { label: "Square Kilometers (km²)", value: "km2", toBase: 1_000_000 },
      { label: "Square Miles (mi²)", value: "mi2", toBase: 2_589_988.110336 },
    ],
    "acre",
    1,
  ),
  // 5
  linearUnitTool(
    "volume-cooking-converter",
    "Volume & Cooking Measurements Converter",
    "Convert milliliters, liters, US/metric cups, tablespoons, teaspoons, fluid ounces, pints, quarts, and gallons.",
    ["volume converter", "cups to ml", "tablespoon", "gallon to liter", "cooking units"],
    [
      { label: "Milliliters (mL)", value: "ml", toBase: 1 },
      { label: "Liters (L)", value: "l", toBase: 1000 },
      { label: "Teaspoons (US tsp)", value: "tsp", toBase: 4.92892 },
      { label: "Tablespoons (US tbsp)", value: "tbsp", toBase: 14.7868 },
      { label: "Fluid Ounces (US fl oz)", value: "floz", toBase: 29.5735 },
      { label: "Cups (US 240 mL)", value: "cup", toBase: 236.588 },
      { label: "Pints (US)", value: "pt", toBase: 473.176 },
      { label: "Quarts (US)", value: "qt", toBase: 946.353 },
      { label: "Gallons (US)", value: "gal", toBase: 3785.41 },
    ],
    "cup",
    2,
  ),
  // 6
  linearUnitTool(
    "speed-velocity-converter",
    "Speed & Velocity Converter",
    "Convert km/h, mph, m/s, ft/s, knots, and Mach (at sea level 15 °C).",
    ["speed converter", "kmh to mph", "knots", "m/s", "mach"],
    [
      { label: "Kilometers/hour (km/h)", value: "kmh", toBase: 1 / 3.6 },
      { label: "Miles/hour (mph)", value: "mph", toBase: 0.44704 },
      { label: "Meters/second (m/s)", value: "ms", toBase: 1 },
      { label: "Feet/second (ft/s)", value: "fts", toBase: 0.3048 },
      { label: "Knots (kn)", value: "kn", toBase: 0.514444 },
      { label: "Mach (sea level)", value: "mach", toBase: 340.29 },
    ],
    "kmh",
    100,
  ),
  // 7
  unitSpec(
    "data-storage-transfer-converter",
    "Data Storage & Transfer Time Converter",
    "Convert binary (KiB/MiB/GiB/TiB) and decimal (KB/MB/GB/TB) sizes and calculate download/upload transfer time.",
    ["data storage", "mb to gb", "gib to gb", "download time", "bandwidth"],
    [
      { key: "size", label: "Data Size", type: "number", defaultValue: 4.5, min: 0 },
      {
        key: "unit",
        label: "Size Unit",
        type: "select",
        defaultValue: "GB",
        options: [
          { label: "KB (10³ B)", value: "KB" },
          { label: "MB (10⁶ B)", value: "MB" },
          { label: "GB (10⁹ B)", value: "GB" },
          { label: "TB (10¹² B)", value: "TB" },
          { label: "MiB (2²⁰ B)", value: "MiB" },
          { label: "GiB (2³⁰ B)", value: "GiB" },
        ],
      },
      { key: "mbps", label: "Network Speed (Mbps)", type: "number", defaultValue: 100, min: 0.1 },
    ],
    (v) => {
      const size = getNumberVal(v, "size", 0);
      if (size < 0) return { ok: false, error: "Size cannot be negative." };
      const unit = getStringVal(v, "unit", "GB");
      const mbps = Math.max(0.01, getNumberVal(v, "mbps", 100));
      const mult: Record<string, number> = {
        KB: 1e3,
        MB: 1e6,
        GB: 1e9,
        TB: 1e12,
        MiB: 1024 ** 2,
        GiB: 1024 ** 3,
      };
      const bytes = size * (mult[unit] ?? 1e9);
      const seconds = (bytes * 8) / (mbps * 1e6);
      const mins = Math.floor(seconds / 60);
      const remSec = Math.round(seconds % 60);
      return {
        ok: true,
        metrics: [
          {
            label: "Transfer Time",
            value: mins > 0 ? `${mins}m ${remSec}s` : `${seconds.toFixed(1)}s`,
            tone: "accent",
          },
          { label: "Decimal GB", value: (bytes / 1e9).toFixed(3) },
          { label: "Binary GiB", value: (bytes / 1024 ** 3).toFixed(3) },
        ],
        table: {
          title: "Storage Equivalents",
          headers: ["Unit", "Value"],
          rows: Object.entries(mult).map(([k, m]) => [k, (bytes / m).toFixed(4)]),
        },
      };
    },
  ),
  // 8
  linearUnitTool(
    "time-duration-converter",
    "Time & Duration Unit Converter",
    "Convert milliseconds, seconds, minutes, hours, days, weeks, and Gregorian years (365.2425 days).",
    ["time converter", "hours to seconds", "days to minutes", "weeks"],
    [
      { label: "Milliseconds (ms)", value: "ms", toBase: 0.001 },
      { label: "Seconds (s)", value: "s", toBase: 1 },
      { label: "Minutes (min)", value: "min", toBase: 60 },
      { label: "Hours (hr)", value: "hr", toBase: 3600 },
      { label: "Days (d)", value: "d", toBase: 86400 },
      { label: "Weeks (wk)", value: "wk", toBase: 604800 },
      { label: "Years (avg 365.2425d)", value: "yr", toBase: 31556952 },
    ],
    "hr",
    24,
  ),
  // 9
  linearUnitTool(
    "energy-power-converter",
    "Energy Unit Converter (J / kWh / cal / BTU)",
    "Convert Joules, kilojoules, calories, kcal, Watt-hours, kilowatt-hours, and BTU.",
    ["energy converter", "joules to kwh", "calories to joules", "btu"],
    [
      { label: "Joules (J)", value: "j", toBase: 1 },
      { label: "Kilojoules (kJ)", value: "kj", toBase: 1000 },
      { label: "Calories (cal)", value: "cal", toBase: 4.184 },
      { label: "Kilocalories (kcal / Food Cal)", value: "kcal", toBase: 4184 },
      { label: "Watt-hours (Wh)", value: "wh", toBase: 3600 },
      { label: "Kilowatt-hours (kWh)", value: "kwh", toBase: 3_600_000 },
      { label: "BTU (IT)", value: "btu", toBase: 1055.056 },
    ],
    "kwh",
    1,
  ),
  // 10
  linearUnitTool(
    "pressure-converter",
    "Pressure Converter (Pa / bar / psi / atm)",
    "Convert Pascals, kilopascals, bar, PSI, standard atmospheres, and mmHg/Torr.",
    ["pressure converter", "psi to bar", "kpa to psi", "atm", "pascal"],
    [
      { label: "Pascals (Pa)", value: "pa", toBase: 1 },
      { label: "Kilopascals (kPa)", value: "kpa", toBase: 1000 },
      { label: "Bar", value: "bar", toBase: 100000 },
      { label: "PSI (lb/in²)", value: "psi", toBase: 6894.757 },
      { label: "Atmospheres (atm)", value: "atm", toBase: 101325 },
      { label: "mmHg / Torr", value: "mmhg", toBase: 133.322 },
    ],
    "psi",
    32,
  ),
  // 11
  linearUnitTool(
    "angle-converter",
    "Angle Converter (Deg / Rad / Grad / Turn)",
    "Convert degrees, radians, gradians, full turns, arcminutes, and arcseconds.",
    ["angle converter", "degrees to radians", "radians to degrees", "gradians"],
    [
      { label: "Degrees (°)", value: "deg", toBase: 1 },
      { label: "Radians (rad)", value: "rad", toBase: 180 / Math.PI },
      { label: "Gradians (gon)", value: "grad", toBase: 0.9 },
      { label: "Turns / Revolutions", value: "turn", toBase: 360 },
      { label: "Arcminutes (′)", value: "arcmin", toBase: 1 / 60 },
    ],
    "deg",
    45,
  ),
  // 12
  unitSpec(
    "frequency-wavelength-converter",
    "Frequency & EM Wavelength Converter",
    "Convert Hz, kHz, MHz, GHz and calculate vacuum electromagnetic wavelength (λ = c / f).",
    ["frequency converter", "hz to mhz", "wavelength", "radio frequency"],
    [
      { key: "freq", label: "Frequency", type: "number", defaultValue: 2.4, min: 0.000001 },
      {
        key: "unit",
        label: "Unit",
        type: "select",
        defaultValue: "ghz",
        options: [
          { label: "Hz", value: "hz" },
          { label: "kHz", value: "khz" },
          { label: "MHz", value: "mhz" },
          { label: "GHz", value: "ghz" },
        ],
      },
    ],
    (v) => {
      const f = getNumberVal(v, "freq", 0);
      if (f <= 0) return { ok: false, error: "Frequency must be greater than 0." };
      const mult: Record<string, number> = { hz: 1, khz: 1e3, mhz: 1e6, ghz: 1e9 };
      const hz = f * (mult[getStringVal(v, "unit", "ghz")] ?? 1);
      const c = 299_792_458;
      const lambdaMeters = c / hz;
      const periodSec = 1 / hz;
      return {
        ok: true,
        metrics: [
          {
            label: "Vacuum Wavelength",
            value:
              lambdaMeters >= 1
                ? `${lambdaMeters.toFixed(4)} m`
                : `${(lambdaMeters * 100).toFixed(3)} cm`,
            tone: "accent",
          },
          {
            label: "Period",
            value:
              periodSec >= 1e-3
                ? `${(periodSec * 1e3).toFixed(4)} ms`
                : `${(periodSec * 1e9).toFixed(3)} ns`,
          },
        ],
        table: {
          title: "Frequency Equivalents",
          headers: ["Unit", "Value"],
          rows: [
            ["Hz", hz.toLocaleString("en-US")],
            ["kHz", (hz / 1e3).toFixed(6)],
            ["MHz", (hz / 1e6).toFixed(6)],
            ["GHz", (hz / 1e9).toFixed(9)],
          ],
        },
      };
    },
  ),
  // 13
  unitSpec(
    "fuel-economy-converter",
    "Fuel Economy Converter (MPG ⇄ L/100km)",
    "Convert US MPG, UK MPG, km/L, and L/100km accurately.",
    ["fuel economy", "mpg to l/100km", "km per liter", "gas mileage"],
    [
      { key: "value", label: "Efficiency Value", type: "number", defaultValue: 32, min: 0.1 },
      {
        key: "from",
        label: "Input Scale",
        type: "select",
        defaultValue: "us-mpg",
        options: [
          { label: "US MPG", value: "us-mpg" },
          { label: "UK (Imperial) MPG", value: "uk-mpg" },
          { label: "L / 100 km", value: "l100" },
          { label: "km / L", value: "kml" },
        ],
      },
    ],
    (v) => {
      const val = getNumberVal(v, "value", 0);
      if (val <= 0) return { ok: false, error: "Enter a positive fuel economy value." };
      const from = getStringVal(v, "from", "us-mpg");
      const l100 =
        from === "l100"
          ? val
          : from === "kml"
            ? 100 / val
            : from === "us-mpg"
              ? 235.214583 / val
              : 282.480936 / val;
      return {
        ok: true,
        metrics: [
          { label: "L / 100 km", value: l100.toFixed(2), tone: "accent" },
          { label: "US MPG", value: (235.214583 / l100).toFixed(2) },
          { label: "UK MPG", value: (282.480936 / l100).toFixed(2) },
          { label: "km / L", value: (100 / l100).toFixed(2) },
        ],
      };
    },
  ),
  // 14
  unitSpec(
    "css-units-converter",
    "CSS Units Converter (px / rem / em / vw / vh / pt)",
    "Convert pixel sizes to rem, em, pt, vw, and vh based on root font size and viewport dimensions.",
    ["css units", "px to rem", "rem to px", "vw", "pt", "typography"],
    [
      { key: "value", label: "Value", type: "number", defaultValue: 18 },
      {
        key: "from",
        label: "From Unit",
        type: "select",
        defaultValue: "px",
        options: [
          { label: "px", value: "px" },
          { label: "rem", value: "rem" },
          { label: "em", value: "em" },
          { label: "pt", value: "pt" },
        ],
      },
      {
        key: "rootPx",
        label: "Root / Parent Font Size (px)",
        type: "number",
        defaultValue: 16,
        min: 1,
      },
      {
        key: "vwWidth",
        label: "Viewport Width (px)",
        type: "number",
        defaultValue: 1440,
        min: 100,
      },
      {
        key: "vhHeight",
        label: "Viewport Height (px)",
        type: "number",
        defaultValue: 900,
        min: 100,
      },
    ],
    (v) => {
      const val = getNumberVal(v, "value", 16);
      const from = getStringVal(v, "from", "px");
      const root = Math.max(1, getNumberVal(v, "rootPx", 16));
      const vw = Math.max(1, getNumberVal(v, "vwWidth", 1440));
      const vh = Math.max(1, getNumberVal(v, "vhHeight", 900));
      const px =
        from === "px" ? val : from === "rem" || from === "em" ? val * root : (val * 96) / 72;
      return {
        ok: true,
        metrics: [
          { label: "px", value: `${px.toFixed(2)}px`, tone: "accent" },
          { label: "rem / em", value: `${(px / root).toFixed(4)}rem` },
          { label: "pt", value: `${((px * 72) / 96).toFixed(2)}pt` },
          {
            label: "vw / vh",
            value: `${((px / vw) * 100).toFixed(2)}vw / ${((px / vh) * 100).toFixed(2)}vh`,
          },
        ],
      };
    },
  ),
  // 15
  unitSpec(
    "screen-ppi-aspect-calculator",
    "Screen PPI & Display Aspect Calculator",
    "Compute display pixel density (PPI), dot pitch, total megapixels, physical width/height, and reduced aspect ratio.",
    ["ppi calculator", "screen dpi", "pixel density", "display size", "aspect ratio"],
    [
      { key: "widthPx", label: "Horizontal Pixels", type: "number", defaultValue: 2560, min: 1 },
      { key: "heightPx", label: "Vertical Pixels", type: "number", defaultValue: 1440, min: 1 },
      {
        key: "diagInch",
        label: "Diagonal Size (inches)",
        type: "number",
        defaultValue: 27,
        min: 0.5,
      },
    ],
    (v) => {
      const w = Math.max(1, Math.trunc(getNumberVal(v, "widthPx", 2560)));
      const h = Math.max(1, Math.trunc(getNumberVal(v, "heightPx", 1440)));
      const d = Math.max(0.5, getNumberVal(v, "diagInch", 27));
      const diagPx = Math.hypot(w, h);
      const ppi = diagPx / d;
      const dotPitchMm = 25.4 / ppi;
      const gcdFn = (a: number, b: number): number => (b === 0 ? a : gcdFn(b, a % b));
      const g = gcdFn(w, h);
      return {
        ok: true,
        metrics: [
          { label: "Pixel Density", value: `${ppi.toFixed(1)} PPI`, tone: "accent" },
          { label: "Aspect Ratio", value: `${w / g}:${h / g}` },
          { label: "Dot Pitch", value: `${dotPitchMm.toFixed(4)} mm` },
          { label: "Physical Area", value: `${((w / ppi) * (h / ppi)).toFixed(1)} in²` },
        ],
      };
    },
  ),
  // 16
  unitSpec(
    "aspect-ratio-scaler",
    "Aspect Ratio Resize & Proportion Scaler",
    "Scale target width or height proportionally while preserving exact aspect ratio for video, images, or responsive containers.",
    ["aspect ratio calculator", "proportional resize", "16:9 calculator", "scale dimensions"],
    [
      { key: "origW", label: "Original Width", type: "number", defaultValue: 1920, min: 1 },
      { key: "origH", label: "Original Height", type: "number", defaultValue: 1080, min: 1 },
      { key: "targetW", label: "New Target Width", type: "number", defaultValue: 1280, min: 1 },
    ],
    (v) => {
      const ow = Math.max(1, getNumberVal(v, "origW", 1920));
      const oh = Math.max(1, getNumberVal(v, "origH", 1080));
      const tw = Math.max(1, getNumberVal(v, "targetW", 1280));
      const th = Math.round((tw * oh) / ow);
      const scalePct = (tw / ow) * 100;
      const gcdFn = (a: number, b: number): number => (b === 0 ? a : gcdFn(b, a % b));
      const g = gcdFn(Math.round(ow), Math.round(oh));
      return {
        ok: true,
        summary: `Scaled dimensions: ${tw} × ${th} px (${scalePct.toFixed(1)}%).`,
        metrics: [
          { label: "New Dimensions", value: `${tw} × ${th}`, tone: "accent" },
          { label: "Base Ratio", value: `${Math.round(ow) / g}:${Math.round(oh) / g}` },
          { label: "CSS aspect-ratio", value: `${Math.round(ow) / g} / ${Math.round(oh) / g}` },
        ],
      };
    },
  ),
  // 17
  unitSpec(
    "shoe-size-converter",
    "International Shoe Size Converter (US / UK / EU / CM)",
    "Convert adult footwear sizes across US Men, US Women, UK, EU, and foot length in centimeters/Mondopoint.",
    ["shoe size converter", "eu to us shoe", "uk shoe size", "mondopoint"],
    [
      {
        key: "cm",
        label: "Foot Length (cm)",
        type: "number",
        defaultValue: 26.5,
        min: 18,
        max: 34,
        step: 0.5,
      },
    ],
    (v) => {
      const cm = Math.max(18, Math.min(34, getNumberVal(v, "cm", 26.5)));
      const roundHalf = (n: number) => Math.round(n * 2) / 2;
      const usMen = roundHalf((cm - 18) * 1.18 + 1);
      const usWomen = usMen + 1.5;
      const uk = usMen - 0.5;
      const eu = Math.round((cm + 1.5) * 1.5);
      return {
        ok: true,
        metrics: [
          { label: "EU", value: String(eu), tone: "accent" },
          { label: "US Men", value: String(usMen) },
          { label: "US Women", value: String(usWomen) },
          { label: "UK", value: String(uk) },
        ],
        summary: `Mondopoint: ${Math.round(cm * 10)} mm (${cm} cm). Sizes are standard reference approximations.`,
      };
    },
  ),
  // 18
  unitSpec(
    "recipe-scaler-bakers-pct",
    "Recipe Scaler & Baker's Percentage",
    "Scale ingredient quantities proportionally by desired servings or multiplier and compute baker's percentage relative to flour.",
    ["recipe scaler", "bakers percentage", "scale ingredients", "servings converter"],
    [
      {
        key: "ingredients",
        label: "Ingredients (Name: amount unit)",
        type: "textarea",
        defaultValue: "Flour: 500 g\nWater: 350 g\nSalt: 10 g\nYeast: 7 g",
        rows: 5,
      },
      {
        key: "origServings",
        label: "Original Yield / Servings",
        type: "number",
        defaultValue: 4,
        min: 0.25,
      },
      {
        key: "targetServings",
        label: "Target Yield / Servings",
        type: "number",
        defaultValue: 10,
        min: 0.25,
      },
    ],
    (v) => {
      const lines = getStringVal(v, "ingredients")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const orig = Math.max(0.1, getNumberVal(v, "origServings", 4));
      const target = Math.max(0.1, getNumberVal(v, "targetServings", 10));
      const factor = target / orig;
      if (lines.length === 0) return { ok: false, error: "Enter at least one ingredient line." };
      const parsed = lines.map((l) => {
        const m = l.match(/^([^:]+):\s*([\d.]+)\s*(.*)$/);
        if (!m) return { name: l, qty: NaN, unit: "" };
        return { name: m[1]!.trim(), qty: Number(m[2]), unit: m[3]!.trim() };
      });
      const flour = parsed.find((p) => /flour/i.test(p.name) && Number.isFinite(p.qty))?.qty;
      const rows = parsed.map((p) => {
        if (!Number.isFinite(p.qty)) return [p.name, "—", "—", "—"];
        const scaled = Number((p.qty * factor).toFixed(2));
        const pct = flour && flour > 0 ? `${((p.qty / flour) * 100).toFixed(1)}%` : "—";
        return [p.name, `${p.qty} ${p.unit}`.trim(), `${scaled} ${p.unit}`.trim(), pct];
      });
      return {
        ok: true,
        summary: `Scaling factor: ${factor.toFixed(2)}× (${orig} → ${target} servings).`,
        table: {
          title: "Scaled Ingredients",
          headers: ["Ingredient", "Original", "Scaled", "Baker's %"],
          rows,
        },
        metrics: [{ label: "Multiplier", value: `${factor.toFixed(2)}×`, tone: "accent" }],
      };
    },
  ),
  // 19
  unitSpec(
    "running-pace-split-calculator",
    "Running Pace & Race Split Predictor",
    "Calculate min/km and min/mile running pace plus predicted 5K, 10K, Half Marathon, and Marathon finish times.",
    ["running pace", "marathon split", "min per km", "min per mile", "race calculator"],
    [
      { key: "distanceKm", label: "Distance (km)", type: "number", defaultValue: 10, min: 0.1 },
      {
        key: "minutes",
        label: "Total Finish Time (minutes)",
        type: "number",
        defaultValue: 48,
        min: 1,
      },
    ],
    (v) => {
      const km = Math.max(0.1, getNumberVal(v, "distanceKm", 10));
      const mins = Math.max(0.5, getNumberVal(v, "minutes", 48));
      const fmtPace = (minPerUnit: number) => {
        const m = Math.floor(minPerUnit);
        const s = Math.round((minPerUnit - m) * 60);
        return `${m}:${String(s === 60 ? 0 : s).padStart(2, "0")}`;
      };
      const fmtDur = (totalMin: number) => {
        const hrs = Math.floor(totalMin / 60);
        const m = Math.floor(totalMin % 60);
        const s = Math.round((totalMin * 60) % 60);
        return `${hrs > 0 ? `${hrs}:` : ""}${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      };
      const paceKm = mins / km;
      const paceMi = mins / (km / 1.609344);
      const speedKmh = (km / mins) * 60;
      const races: [string, number][] = [
        ["5K", 5],
        ["10K", 10],
        ["Half Marathon (21.1 km)", 21.0975],
        ["Marathon (42.2 km)", 42.195],
      ];
      return {
        ok: true,
        metrics: [
          { label: "Pace (per km)", value: `${fmtPace(paceKm)} /km`, tone: "accent" },
          { label: "Pace (per mile)", value: `${fmtPace(paceMi)} /mi` },
          { label: "Avg Speed", value: `${speedKmh.toFixed(2)} km/h` },
        ],
        table: {
          title: "Projected Finish Times at Even Pace",
          headers: ["Distance", "Finish Time"],
          rows: races.map(([label, d]) => [label, fmtDur(d * paceKm)]),
        },
      };
    },
  ),
  // 20
  unitSpec(
    "timezone-meeting-planner",
    "World Timezone Meeting Overlap Planner",
    "Convert a meeting date/time across global timezones (UTC, New York, London, Berlin, Dubai, Kolkata, Tokyo, Sydney) and check working hours.",
    ["timezone converter", "world clock", "meeting overlap", "utc converter"],
    [
      {
        key: "isoDateTime",
        label: "Local Reference Time (ISO)",
        type: "text",
        defaultValue: "2026-06-15T14:00:00Z",
      },
    ],
    (v) => {
      const raw = getStringVal(v, "isoDateTime").trim();
      const dt = new Date(raw);
      if (Number.isNaN(dt.getTime())) {
        return { ok: false, error: "Invalid date/time. Use ISO format like 2026-06-15T14:00:00Z." };
      }
      const zones = [
        ["UTC", "UTC"],
        ["New York (ET)", "America/New_York"],
        ["San Francisco (PT)", "America/Los_Angeles"],
        ["London", "Europe/London"],
        ["Berlin", "Europe/Berlin"],
        ["Dubai", "Asia/Dubai"],
        ["India (IST)", "Asia/Kolkata"],
        ["Tokyo", "Asia/Tokyo"],
        ["Sydney", "Australia/Sydney"],
      ];
      const rows = zones.map(([label, tz]) => {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: tz,
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(dt);
        const hrStr = new Intl.DateTimeFormat("en-US", {
          timeZone: tz,
          hour: "2-digit",
          hour12: false,
        }).format(dt);
        const hr = Number.parseInt(hrStr, 10);
        const status =
          hr >= 9 && hr < 18 ? "Business Hours" : hr >= 7 && hr < 21 ? "Extended" : "Off Hours";
        return [label!, formatted, status];
      });
      return {
        ok: true,
        summary: `Unix epoch: ${Math.floor(dt.getTime() / 1000)}`,
        table: {
          title: "Global Timezone Matrix",
          headers: ["City / Zone", "Local Time", "Availability"],
          rows,
        },
      };
    },
  ),
];
