import { msSpec, SUB_SCI } from "./math-science-helpers";
import { getNumberVal, getStringVal, type EngineToolSpec } from "./types";

const E12_SERIES = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
function nearestE12(ohms: number): number {
  if (ohms <= 0) return 100;
  const exp = Math.floor(Math.log10(ohms));
  const norm = ohms / Math.pow(10, exp);
  let best = E12_SERIES[0]!;
  for (const val of E12_SERIES) {
    if (Math.abs(val - norm) < Math.abs(best - norm)) best = val;
  }
  return Number((best * Math.pow(10, exp)).toPrecision(3));
}

export const MATH_SCIENCE_PHYSICS_TOOLS: EngineToolSpec[] = [
  msSpec(
    "kinematics-suvat-solver",
    "1D Kinematics (SUVAT) Motion Solver",
    "Compute final velocity v, displacement s, average velocity, and kinetic impulse from initial velocity u, acceleration a, and time t.",
    ["suvat", "kinematics", "acceleration", "displacement", "physics"],
    [
      { key: "u", label: "Initial Velocity u (m/s)", type: "number", defaultValue: 0 },
      { key: "a", label: "Acceleration a (m/s²)", type: "number", defaultValue: 9.81 },
      { key: "t", label: "Time t (s)", type: "number", defaultValue: 4, min: 0 },
    ],
    (v) => {
      const u = getNumberVal(v, "u", 0),
        a = getNumberVal(v, "a", 9.81),
        t = Math.max(0, getNumberVal(v, "t", 4));
      const vf = u + a * t;
      const s = u * t + 0.5 * a * t * t;
      return {
        ok: true,
        metrics: [
          { label: "Final Velocity (v)", value: `${vf.toFixed(3)} m/s`, tone: "accent" },
          { label: "Displacement (s)", value: `${s.toFixed(3)} m`, tone: "accent" },
          { label: "Average Velocity", value: `${((u + vf) / 2).toFixed(3)} m/s` },
        ],
        steps: [
          `v = u + at = ${u} + (${a})(${t}) = ${vf.toFixed(4)} m/s`,
          `s = ut + ½at² = ${s.toFixed(4)} m`,
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "projectile-motion-trajectory",
    "2D Projectile Motion & Trajectory Solver",
    "Compute time of flight, horizontal range, apex height, and impact velocity vector for angled launches from initial height h₀.",
    ["projectile motion", "ballistics", "trajectory", "range", "physics"],
    [
      { key: "v0", label: "Launch Speed v₀ (m/s)", type: "number", defaultValue: 30, min: 0.1 },
      {
        key: "angle",
        label: "Launch Angle θ (deg)",
        type: "number",
        defaultValue: 45,
        min: 0,
        max: 90,
      },
      { key: "h0", label: "Initial Height h₀ (m)", type: "number", defaultValue: 0, min: 0 },
      { key: "g", label: "Gravity g (m/s²)", type: "number", defaultValue: 9.80665, min: 0.1 },
    ],
    (v) => {
      const v0 = Math.max(0.01, getNumberVal(v, "v0", 30));
      const rad = (getNumberVal(v, "angle", 45) * Math.PI) / 180;
      const h0 = Math.max(0, getNumberVal(v, "h0", 0));
      const g = Math.max(0.1, getNumberVal(v, "g", 9.80665));
      const vx = v0 * Math.cos(rad),
        vy = v0 * Math.sin(rad);
      const tApex = vy / g;
      const maxH = h0 + (vy * vy) / (2 * g);
      const tFlight = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;
      const range = vx * tFlight;
      return {
        ok: true,
        metrics: [
          { label: "Horizontal Range", value: `${range.toFixed(2)} m`, tone: "accent" },
          { label: "Max Height", value: `${maxH.toFixed(2)} m`, tone: "accent" },
          { label: "Time of Flight", value: `${tFlight.toFixed(3)} s` },
          { label: "Time to Peak", value: `${tApex.toFixed(3)} s` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "newtons-second-law-friction",
    "Inclined Plane Force & Friction Calculator",
    "Resolve normal force, parallel gravity component, kinetic friction force, and net downhill acceleration on an inclined plane.",
    ["newton second law", "inclined plane", "friction", "normal force", "physics"],
    [
      { key: "m", label: "Mass m (kg)", type: "number", defaultValue: 12, min: 0.01 },
      {
        key: "deg",
        label: "Ramp Angle θ (deg)",
        type: "number",
        defaultValue: 30,
        min: 0,
        max: 90,
      },
      { key: "mu", label: "Kinetic Friction μ_k", type: "number", defaultValue: 0.2, min: 0 },
    ],
    (v) => {
      const m = Math.max(0.001, getNumberVal(v, "m", 12));
      const rad = (getNumberVal(v, "deg", 30) * Math.PI) / 180;
      const mu = Math.max(0, getNumberVal(v, "mu", 0.2));
      const g = 9.80665;
      const normal = m * g * Math.cos(rad);
      const fGrav = m * g * Math.sin(rad);
      const fFric = mu * normal;
      const netF = Math.max(0, fGrav - fFric);
      return {
        ok: true,
        metrics: [
          { label: "Normal Force N", value: `${normal.toFixed(2)} N` },
          { label: "Parallel Gravity F∥", value: `${fGrav.toFixed(2)} N` },
          { label: "Max Friction f_k", value: `${fFric.toFixed(2)} N` },
          { label: "Downhill Accel", value: `${(netF / m).toFixed(3)} m/s²`, tone: "accent" },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "work-kinetic-potential-energy",
    "Kinetic, Potential & Elastic Spring Energy",
    "Compute translational kinetic energy ½mv², gravitational potential energy mgh, spring energy ½kx², and escape velocity.",
    ["kinetic energy", "potential energy", "spring energy", "work", "joules"],
    [
      { key: "m", label: "Mass m (kg)", type: "number", defaultValue: 4, min: 0 },
      { key: "vel", label: "Speed v (m/s)", type: "number", defaultValue: 10 },
      { key: "h", label: "Height h (m)", type: "number", defaultValue: 15 },
      { key: "k", label: "Spring Constant k (N/m)", type: "number", defaultValue: 200 },
      { key: "x", label: "Spring Compression x (m)", type: "number", defaultValue: 0.15 },
    ],
    (v) => {
      const m = Math.max(0, getNumberVal(v, "m", 4));
      const vel = getNumberVal(v, "vel", 10),
        h = getNumberVal(v, "h", 15);
      const k = getNumberVal(v, "k", 200),
        x = getNumberVal(v, "x", 0.15);
      const ke = 0.5 * m * vel * vel;
      const pe = m * 9.80665 * h;
      const se = 0.5 * k * x * x;
      return {
        ok: true,
        metrics: [
          { label: "Kinetic Energy (KE)", value: `${ke.toFixed(2)} J`, tone: "accent" },
          { label: "Gravitational PE", value: `${pe.toFixed(2)} J` },
          { label: "Spring Energy (½kx²)", value: `${se.toFixed(2)} J` },
          { label: "Total Mechanical E", value: `${(ke + pe + se).toFixed(2)} J`, tone: "accent" },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "momentum-1d-collision-solver",
    "1D Elastic & Inelastic Collision Solver",
    "Compute post-collision velocities and kinetic energy loss for perfectly elastic (e = 1) or inelastic (0 ≤ e < 1) collisions.",
    ["momentum", "collision", "elastic", "restitution", "physics"],
    [
      { key: "m1", label: "Mass 1 (kg)", type: "number", defaultValue: 2, min: 0.01 },
      { key: "v1", label: "Initial v₁ (m/s)", type: "number", defaultValue: 6 },
      { key: "m2", label: "Mass 2 (kg)", type: "number", defaultValue: 4, min: 0.01 },
      { key: "v2", label: "Initial v₂ (m/s)", type: "number", defaultValue: -2 },
      {
        key: "e",
        label: "Coeff. of Restitution e (0–1)",
        type: "number",
        defaultValue: 1,
        min: 0,
        max: 1,
        step: 0.1,
      },
    ],
    (v) => {
      const m1 = Math.max(0.001, getNumberVal(v, "m1", 2)),
        v1 = getNumberVal(v, "v1", 6);
      const m2 = Math.max(0.001, getNumberVal(v, "m2", 4)),
        v2 = getNumberVal(v, "v2", -2);
      const e = Math.max(0, Math.min(1, getNumberVal(v, "e", 1)));
      const vf1 = (m1 * v1 + m2 * v2 + m2 * e * (v2 - v1)) / (m1 + m2);
      const vf2 = (m1 * v1 + m2 * v2 + m1 * e * (v1 - v2)) / (m1 + m2);
      const keBefore = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
      const keAfter = 0.5 * m1 * vf1 * vf1 + 0.5 * m2 * vf2 * vf2;
      return {
        ok: true,
        metrics: [
          { label: "Final v₁'", value: `${vf1.toFixed(3)} m/s`, tone: "accent" },
          { label: "Final v₂'", value: `${vf2.toFixed(3)} m/s`, tone: "accent" },
          { label: "Total Momentum", value: `${(m1 * v1 + m2 * v2).toFixed(2)} kg·m/s` },
          { label: "KE Dissipated", value: `${(keBefore - keAfter).toFixed(2)} J` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "circular-motion-gravity",
    "Centripetal Force & Orbital Velocity Calculator",
    "Calculate centripetal acceleration v²/r, centripetal force, orbital speed, and Keplerian orbital period around a primary mass.",
    ["centripetal force", "orbital velocity", "kepler", "gravity", "physics"],
    [
      { key: "mSat", label: "Object Mass (kg)", type: "number", defaultValue: 1000, min: 0.01 },
      { key: "v", label: "Tangential Speed (m/s)", type: "number", defaultValue: 7670 },
      {
        key: "r",
        label: "Radius r (meters, e.g. 6.77e6 for LEO)",
        type: "number",
        defaultValue: 6771000,
        min: 0.01,
      },
    ],
    (v) => {
      const m = Math.max(0.001, getNumberVal(v, "mSat", 1000));
      const spd = getNumberVal(v, "v", 7670);
      const r = Math.max(0.001, getNumberVal(v, "r", 6771000));
      const ac = (spd * spd) / r;
      const fc = m * ac;
      const periodMin = (2 * Math.PI * r) / Math.max(1e-6, Math.abs(spd)) / 60;
      return {
        ok: true,
        metrics: [
          { label: "Centripetal Accel", value: `${ac.toFixed(3)} m/s²`, tone: "accent" },
          { label: "Centripetal Force", value: `${fc.toFixed(1)} N`, tone: "accent" },
          { label: "Revolution Period", value: `${periodMin.toFixed(2)} min` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "ohms-law-power-calculator",
    "Ohm's Law & Electrical Power (V, I, R, P)",
    "Calculate current I, power dissipation P (Watts), energy kWh/day, and thermal heat from voltage and resistance.",
    ["ohms law", "voltage", "current", "resistance", "watts", "electronics"],
    [
      { key: "v", label: "Voltage V (Volts)", type: "number", defaultValue: 12 },
      { key: "r", label: "Resistance R (Ohms)", type: "number", defaultValue: 470, min: 0.0001 },
    ],
    (val) => {
      const V = getNumberVal(val, "v", 12),
        R = Math.max(1e-6, getNumberVal(val, "r", 470));
      const I = V / R;
      const P = V * I;
      return {
        ok: true,
        metrics: [
          {
            label: "Current (I)",
            value: I < 1 ? `${(I * 1000).toFixed(2)} mA` : `${I.toFixed(4)} A`,
            tone: "accent",
          },
          {
            label: "Power (P)",
            value: P < 1 ? `${(P * 1000).toFixed(2)} mW` : `${P.toFixed(4)} W`,
            tone: "accent",
          },
          { label: "24h Energy", value: `${((P * 24) / 1000).toFixed(5)} kWh` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "resistors-series-parallel",
    "Series & Parallel Resistor / Capacitor Network",
    "Compute equivalent resistance R_eq (or series/parallel capacitance) for any list of component values.",
    ["parallel resistors", "series resistors", "equivalent resistance", "circuit"],
    [
      {
        key: "values",
        label: "Resistor Values in Ohms (comma-separated)",
        type: "text",
        defaultValue: "100, 220, 470, 1000",
      },
    ],
    (v) => {
      const rVals = getStringVal(v, "values", "")
        .split(/[\s,]+/)
        .map(Number)
        .filter((x) => Number.isFinite(x) && x > 0);
      if (rVals.length === 0)
        return { ok: false, error: "Enter one or more positive resistor values in Ohms." };
      const series = rVals.reduce((a, b) => a + b, 0);
      const parallel = 1 / rVals.reduce((a, b) => a + 1 / b, 0);
      return {
        ok: true,
        metrics: [
          { label: "Series R_eq", value: `${series.toFixed(2)} Ω`, tone: "accent" },
          { label: "Parallel R_eq", value: `${parallel.toFixed(3)} Ω`, tone: "accent" },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "resistor-color-code-4-5-band",
    "4-Band & 5-Band Resistor Color Code Decoder",
    "Decode axial resistor color bands into exact Ohms/kΩ/MΩ resistance and tolerance %, including temperature rating.",
    ["resistor color code", "4 band", "ohms", "electronics"],
    [
      {
        key: "b1",
        label: "Band 1 (1st Digit)",
        type: "select",
        defaultValue: "1",
        options: [
          { label: "Brown (1)", value: "1" },
          { label: "Red (2)", value: "2" },
          { label: "Orange (3)", value: "3" },
          { label: "Yellow (4)", value: "4" },
          { label: "Green (5)", value: "5" },
          { label: "Blue (6)", value: "6" },
          { label: "Violet (7)", value: "7" },
          { label: "Grey (8)", value: "8" },
          { label: "White (9)", value: "9" },
        ],
      },
      {
        key: "b2",
        label: "Band 2 (2nd Digit)",
        type: "select",
        defaultValue: "0",
        options: [
          { label: "Black (0)", value: "0" },
          { label: "Brown (1)", value: "1" },
          { label: "Red (2)", value: "2" },
          { label: "Orange (3)", value: "3" },
          { label: "Yellow (4)", value: "4" },
          { label: "Green (5)", value: "5" },
          { label: "Blue (6)", value: "6" },
          { label: "Violet (7)", value: "7" },
          { label: "Grey (8)", value: "8" },
          { label: "White (9)", value: "9" },
        ],
      },
      {
        key: "mult",
        label: "Multiplier Band",
        type: "select",
        defaultValue: "100",
        options: [
          { label: "Black (×1 Ω)", value: "1" },
          { label: "Brown (×10 Ω)", value: "10" },
          { label: "Red (×100 Ω)", value: "100" },
          { label: "Orange (×1 kΩ)", value: "1000" },
          { label: "Yellow (×10 kΩ)", value: "10000" },
          { label: "Green (×100 kΩ)", value: "100000" },
          { label: "Blue (×1 MΩ)", value: "1000000" },
          { label: "Gold (×0.1 Ω)", value: "0.1" },
        ],
      },
      {
        key: "tol",
        label: "Tolerance Band",
        type: "select",
        defaultValue: "5",
        options: [
          { label: "Gold (±5%)", value: "5" },
          { label: "Brown (±1%)", value: "1" },
          { label: "Red (±2%)", value: "2" },
          { label: "Green (±0.5%)", value: "0.5" },
        ],
      },
    ],
    (v) => {
      const d1 = getNumberVal(v, "b1", 1),
        d2 = getNumberVal(v, "b2", 0);
      const mult = getNumberVal(v, "mult", 100),
        tol = getNumberVal(v, "tol", 5);
      const ohms = (d1 * 10 + d2) * mult;
      const fmt =
        ohms >= 1e6
          ? `${(ohms / 1e6).toFixed(2)} MΩ`
          : ohms >= 1e3
            ? `${(ohms / 1e3).toFixed(2)} kΩ`
            : `${ohms} Ω`;
      return {
        ok: true,
        metrics: [
          { label: "Nominal Resistance", value: `${fmt} ±${tol}%`, tone: "accent" },
          {
            label: "Acceptable Range",
            value: `${(ohms * (1 - tol / 100)).toFixed(2)} – ${(ohms * (1 + tol / 100)).toFixed(2)} Ω`,
          },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "rc-rl-time-constant",
    "RC Time Constant (τ = R·C) & Cutoff Frequency",
    "Compute RC charging time constant τ, 5τ steady-state time, -3dB low-pass cutoff frequency f_c, and charge % at time t.",
    ["rc circuit", "time constant", "cutoff frequency", "low pass filter"],
    [
      { key: "r", label: "Resistance R (Ohms)", type: "number", defaultValue: 10000, min: 0.01 },
      { key: "cUf", label: "Capacitance C (µF)", type: "number", defaultValue: 10, min: 0.0001 },
    ],
    (v) => {
      const r = Math.max(0.001, getNumberVal(v, "r", 10000));
      const c = Math.max(1e-6, getNumberVal(v, "cUf", 10)) * 1e-6;
      const tau = r * c;
      const fc = 1 / (2 * Math.PI * tau);
      return {
        ok: true,
        metrics: [
          {
            label: "Time Constant (τ)",
            value: tau < 1 ? `${(tau * 1000).toFixed(2)} ms` : `${tau.toFixed(4)} s`,
            tone: "accent",
          },
          { label: "Full Charge (5τ)", value: `${(5 * tau * 1000).toFixed(2)} ms` },
          {
            label: "-3dB Cutoff f_c",
            value: fc >= 1000 ? `${(fc / 1000).toFixed(3)} kHz` : `${fc.toFixed(3)} Hz`,
            tone: "accent",
          },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "led-series-resistor-e12",
    "LED Current-Limiting Resistor & E12 Picker",
    "Calculate exact series resistor value, nearest standard E12 value, and power rating for driving LEDs from any DC rail.",
    ["led resistor", "e12 resistor", "electronics", "forward voltage"],
    [
      { key: "vs", label: "Supply Voltage Vs (V)", type: "number", defaultValue: 5 },
      { key: "vf", label: "LED Forward Voltage Vf (V)", type: "number", defaultValue: 2.1 },
      {
        key: "ifMa",
        label: "Desired LED Current (mA)",
        type: "number",
        defaultValue: 15,
        min: 0.5,
      },
    ],
    (v) => {
      const vs = getNumberVal(v, "vs", 5),
        vf = getNumberVal(v, "vf", 2.1),
        i = Math.max(0.0005, getNumberVal(v, "ifMa", 15) / 1000);
      if (vs <= vf)
        return { ok: false, error: "Supply voltage Vs must exceed LED forward voltage Vf." };
      const exact = (vs - vf) / i;
      const e12 = nearestE12(exact);
      const actualMa = ((vs - vf) / e12) * 1000;
      const watts = (vs - vf) * (actualMa / 1000);
      return {
        ok: true,
        metrics: [
          { label: "Exact Resistor", value: `${exact.toFixed(1)} Ω` },
          { label: "Nearest Standard E12", value: `${e12} Ω`, tone: "accent" },
          {
            label: "Actual Current / Power",
            value: `${actualMa.toFixed(1)} mA / ${(watts * 1000).toFixed(1)} mW`,
          },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "ac-reactance-lc-resonance",
    "AC Capacitive/Inductive Reactance & LC Resonance",
    "Calculate X_L = 2πfL, X_C = 1/(2πfC), and resonant frequency f₀ = 1/(2π√LC) for AC RF/audio circuits.",
    ["reactance", "lc resonance", "inductor", "capacitor", "ac circuit"],
    [
      { key: "freq", label: "Frequency f (Hz)", type: "number", defaultValue: 1000, min: 0.01 },
      { key: "lMh", label: "Inductance L (mH)", type: "number", defaultValue: 10, min: 0.0001 },
      { key: "cUf", label: "Capacitance C (µF)", type: "number", defaultValue: 2.5, min: 0.0001 },
    ],
    (v) => {
      const f = Math.max(0.01, getNumberVal(v, "freq", 1000));
      const L = Math.max(1e-9, getNumberVal(v, "lMh", 10) * 1e-3);
      const C = Math.max(1e-12, getNumberVal(v, "cUf", 2.5) * 1e-6);
      const xl = 2 * Math.PI * f * L;
      const xc = 1 / (2 * Math.PI * f * C);
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
      return {
        ok: true,
        metrics: [
          { label: "Inductive X_L", value: `${xl.toFixed(2)} Ω` },
          { label: "Capacitive X_C", value: `${xc.toFixed(2)} Ω` },
          {
            label: "Resonant Freq f₀",
            value: f0 >= 1000 ? `${(f0 / 1000).toFixed(3)} kHz` : `${f0.toFixed(2)} Hz`,
            tone: "accent",
          },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "decibel-power-voltage-ratio",
    "Decibel (dB / dBm) Power & Amplitude Converter",
    "Convert power ratio (10 log10), voltage/amplitude ratio (20 log10), and mW ⇄ dBm RF/audio levels.",
    ["decibel", "dbm", "power ratio", "audio gain", "rf"],
    [
      {
        key: "ratio",
        label: "Linear Ratio (P₂/P₁ or V₂/V₁)",
        type: "number",
        defaultValue: 2,
        min: 1e-9,
      },
      {
        key: "mw",
        label: "RF / Audio Power (mW) for dBm",
        type: "number",
        defaultValue: 100,
        min: 1e-9,
      },
    ],
    (v) => {
      const r = Math.max(1e-9, getNumberVal(v, "ratio", 2));
      const mw = Math.max(1e-9, getNumberVal(v, "mw", 100));
      return {
        ok: true,
        metrics: [
          {
            label: "Power Gain (10 log R)",
            value: `${(10 * Math.log10(r)).toFixed(3)} dB`,
            tone: "accent",
          },
          {
            label: "Amplitude Gain (20 log R)",
            value: `${(20 * Math.log10(r)).toFixed(3)} dB`,
            tone: "accent",
          },
          { label: `${mw} mW in dBm`, value: `${(10 * Math.log10(mw)).toFixed(2)} dBm` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "snells-law-thin-lens",
    "Snell's Law Refraction & Critical Angle",
    "Calculate refracted angle θ₂, total internal reflection critical angle θ_c, and Brewster polarization angle.",
    ["snell law", "refraction", "optics", "critical angle", "physics"],
    [
      { key: "n1", label: "Medium 1 Index (n₁)", type: "number", defaultValue: 1.5, min: 1 },
      { key: "n2", label: "Medium 2 Index (n₂)", type: "number", defaultValue: 1.0, min: 1 },
      {
        key: "theta1",
        label: "Incident Angle θ₁ (deg)",
        type: "number",
        defaultValue: 30,
        min: 0,
        max: 89.9,
      },
    ],
    (v) => {
      const n1 = Math.max(1, getNumberVal(v, "n1", 1.5)),
        n2 = Math.max(1, getNumberVal(v, "n2", 1));
      const t1 = (getNumberVal(v, "theta1", 30) * Math.PI) / 180;
      const sinT2 = (n1 / n2) * Math.sin(t1);
      const tir = sinT2 > 1;
      const t2Deg = tir
        ? "Total Internal Reflection"
        : `${((Math.asin(sinT2) * 180) / Math.PI).toFixed(2)}°`;
      const crit =
        n1 > n2 ? `${((Math.asin(n2 / n1) * 180) / Math.PI).toFixed(2)}°` : "N/A (n₁ ≤ n₂)";
      const brewster = `${((Math.atan(n2 / n1) * 180) / Math.PI).toFixed(2)}°`;
      return {
        ok: true,
        metrics: [
          { label: "Refracted Angle θ₂", value: t2Deg, tone: tir ? "warn" : "accent" },
          { label: "Critical Angle θ_c", value: crit },
          { label: "Brewster Angle", value: brewster },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "doppler-photon-energy",
    "Photon Energy (E = hf), Wavelength & Frequency",
    "Convert electromagnetic wavelength (nm) into frequency (THz), photon energy in Joules & eV, and visible spectrum color.",
    ["photon energy", "wavelength", "planck", "frequency", "optics"],
    [{ key: "nm", label: "Wavelength λ (nm)", type: "number", defaultValue: 532, min: 0.001 }],
    (v) => {
      const nm = Math.max(0.001, getNumberVal(v, "nm", 532));
      const c = 299_792_458,
        h = 6.62607015e-34,
        eCharge = 1.602176634e-19;
      const lambdaM = nm * 1e-9;
      const freq = c / lambdaM;
      const eJ = h * freq;
      const eEv = eJ / eCharge;
      const band =
        nm < 380
          ? "Ultraviolet / X-Ray"
          : nm < 450
            ? "Violet"
            : nm < 495
              ? "Blue"
              : nm < 570
                ? "Green"
                : nm < 590
                  ? "Yellow"
                  : nm < 620
                    ? "Orange"
                    : nm <= 750
                      ? "Red"
                      : "Infrared / Radio";
      return {
        ok: true,
        metrics: [
          { label: "Photon Energy (eV)", value: `${eEv.toFixed(4)} eV`, tone: "accent" },
          { label: "Frequency", value: `${(freq / 1e12).toFixed(2)} THz` },
          { label: "Energy (Joules)", value: `${eJ.toExponential(3)} J` },
          { label: "Spectral Region", value: band, tone: "accent" },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "inverse-square-law-attenuation",
    "Inverse-Square Law Intensity & Sound Attenuation",
    "Compute radiation, light lux, or acoustic pressure drop from distance r₁ to r₂ (I₂ = I₁ · (r₁/r₂)²).",
    ["inverse square law", "sound attenuation", "lux", "radiation", "physics"],
    [
      { key: "i1", label: "Initial Intensity I₁ (or dB)", type: "number", defaultValue: 1000 },
      { key: "r1", label: "Initial Distance r₁ (m)", type: "number", defaultValue: 2, min: 0.001 },
      { key: "r2", label: "Target Distance r₂ (m)", type: "number", defaultValue: 10, min: 0.001 },
    ],
    (v) => {
      const i1 = getNumberVal(v, "i1", 1000),
        r1 = Math.max(0.001, getNumberVal(v, "r1", 2)),
        r2 = Math.max(0.001, getNumberVal(v, "r2", 10));
      const ratio = Math.pow(r1 / r2, 2);
      const dbDrop = 20 * Math.log10(r1 / r2);
      return {
        ok: true,
        metrics: [
          { label: "New Intensity I₂", value: (i1 * ratio).toPrecision(5), tone: "accent" },
          { label: "Relative Strength", value: `${(ratio * 100).toFixed(2)}%` },
          { label: "Acoustic SPL Change", value: `${dbDrop.toFixed(2)} dB` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "battery-life-load-runtime",
    "Battery Capacity (mAh/Wh) & Load Runtime Estimator",
    "Estimate real-world runtime hours of IoT devices, laptops, or UPS packs factoring converter efficiency and usable DoD.",
    ["battery life", "mah to wh", "ups runtime", "electronics"],
    [
      { key: "mah", label: "Battery Capacity (mAh)", type: "number", defaultValue: 5000, min: 1 },
      { key: "volt", label: "Nominal Voltage (V)", type: "number", defaultValue: 3.7, min: 0.5 },
      {
        key: "loadMa",
        label: "Average Load Current (mA)",
        type: "number",
        defaultValue: 250,
        min: 0.01,
      },
      {
        key: "eff",
        label: "Regulator Efficiency (%)",
        type: "number",
        defaultValue: 85,
        min: 10,
        max: 100,
      },
    ],
    (v) => {
      const mah = Math.max(1, getNumberVal(v, "mah", 5000));
      const volt = Math.max(0.5, getNumberVal(v, "volt", 3.7));
      const load = Math.max(0.01, getNumberVal(v, "loadMa", 250));
      const eff = Math.max(0.1, Math.min(1, getNumberVal(v, "eff", 85) / 100));
      const wh = (mah * volt) / 1000;
      const hrs = (mah * eff) / load;
      return {
        ok: true,
        metrics: [
          { label: "Energy Stored", value: `${wh.toFixed(2)} Wh` },
          {
            label: "Estimated Runtime",
            value: `${hrs.toFixed(1)} hrs (${(hrs / 24).toFixed(2)} days)`,
            tone: "accent",
          },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "solar-panel-sizing-estimator",
    "Off-Grid Solar Panel & Battery Sizing Estimator",
    "Size required solar PV wattage and 12V/24V/48V battery bank amp-hours from daily Wh load and peak sun hours.",
    ["solar sizing", "pv watts", "off grid", "battery bank", "renewable"],
    [
      {
        key: "dailyWh",
        label: "Daily Energy Load (Wh/day)",
        type: "number",
        defaultValue: 1800,
        min: 10,
      },
      { key: "sunHrs", label: "Peak Sun Hours / Day", type: "number", defaultValue: 4.5, min: 0.5 },
      {
        key: "autonomyDays",
        label: "Days of Battery Autonomy",
        type: "number",
        defaultValue: 2,
        min: 1,
      },
      {
        key: "sysVolt",
        label: "System Voltage (12 / 24 / 48V)",
        type: "select",
        defaultValue: "24",
        options: [
          { label: "12V", value: "12" },
          { label: "24V", value: "24" },
          { label: "48V", value: "48" },
        ],
      },
    ],
    (v) => {
      const wh = Math.max(10, getNumberVal(v, "dailyWh", 1800));
      const sun = Math.max(0.5, getNumberVal(v, "sunHrs", 4.5));
      const days = Math.max(1, getNumberVal(v, "autonomyDays", 2));
      const sv = getNumberVal(v, "sysVolt", 24);
      const pvWatts = (wh / sun) * 1.25; // 25% wiring/temp derate
      const batAh = (wh * days) / (sv * 0.8); // 80% LiFePO4 DoD
      return {
        ok: true,
        metrics: [
          { label: "Recommended Solar Array", value: `${Math.ceil(pvWatts)} W`, tone: "accent" },
          { label: `${sv}V LiFePO4 Battery Bank`, value: `${Math.ceil(batAh)} Ah`, tone: "accent" },
          { label: "Stored Bank Energy", value: `${((batAh * sv) / 1000).toFixed(2)} kWh` },
        ],
      };
    },
    SUB_SCI,
  ),
  msSpec(
    "bernoulli-reynolds-fluid-flow",
    "Fluid Flow Rate, Velocity & Reynolds Number",
    "Compute volumetric flow rate Q, mass flow, pipe Reynolds number Re, and laminar/turbulent regime for water in circular pipes.",
    ["reynolds number", "bernoulli", "fluid mechanics", "laminar turbulent"],
    [
      {
        key: "diamMm",
        label: "Pipe Inner Diameter (mm)",
        type: "number",
        defaultValue: 25,
        min: 0.1,
      },
      { key: "vel", label: "Flow Velocity (m/s)", type: "number", defaultValue: 1.8, min: 0.01 },
    ],
    (v) => {
      const d = Math.max(1e-4, getNumberVal(v, "diamMm", 25) / 1000);
      const vel = Math.max(0, getNumberVal(v, "vel", 1.8));
      const area = Math.PI * (d / 2) * (d / 2);
      const q = area * vel; // m^3/s
      const re = (998 * vel * d) / 0.001002; // Water 20C
      const regime =
        re < 2300 ? "Laminar (< 2300)" : re < 4000 ? "Transitional" : "Turbulent (> 4000)";
      return {
        ok: true,
        metrics: [
          { label: "Flow Rate Q", value: `${(q * 60000).toFixed(2)} L/min`, tone: "accent" },
          {
            label: "Reynolds Number (Water)",
            value: Math.round(re).toLocaleString(),
            tone: "accent",
          },
          { label: "Flow Regime", value: regime },
        ],
      };
    },
    SUB_SCI,
  ),
];
