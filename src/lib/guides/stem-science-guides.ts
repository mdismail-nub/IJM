import type { ToolGuideMap } from "./types";

const SCIENCE_PRIVACY =
  "Physics, chemistry, genetics, statistics, and audio/astronomy calculations execute locally inside your browser tab without uploading data or experiment entries to IJM servers. Hosted deployments load cookie-free analytics and Google Fonts.";

export const STEM_SCIENCE_GUIDES: ToolGuideMap = {
  "momentum-1d-collision-solver": {
    slug: "momentum-1d-collision-solver",
    summary:
      "Solve post-collision 1D velocities, total momentum conservation, and kinetic energy lost across perfectly elastic (`e = 1`) or inelastic (`0 <= e < 1`) collisions.",
    whenToUse:
      "Verify classical mechanics conservation-of-momentum and restitution problems in physics labs.",
    steps: [
      "Enter Mass 1, Initial `v1`, Mass 2, Initial `v2`, and Coefficient of Restitution `e` (`0–1`).",
      "Inspect final velocities `v1'`, `v2'`, total system momentum, and kinetic energy dissipated.",
    ],
    inputsAndOutputs: [
      "Inputs: Two masses (kg), signed initial velocities (m/s), and restitution `e`.",
      "Outputs: Post-collision velocities, momentum check, and energy loss metrics.",
    ],
    limitations: [
      "Models frictionless 1D point-mass collisions along a straight line without angular spin or external impulse.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "circular-motion-gravity": {
    slug: "circular-motion-gravity",
    summary:
      "Compute centripetal acceleration (`v^2 / r`), centripetal force (`m v^2 / r`), orbital velocity around Earth, and Keplerian orbital period for circular paths.",
    whenToUse:
      "Check physics circular dynamics exercises or estimate Low Earth Orbit (`r ~ 6.77e6 m`) satellite speeds and orbital periods.",
    steps: [
      "Enter Object Mass `m` (kg), Tangential Speed `v` (m/s), and Orbit/Turn Radius `r` (meters).",
      "Inspect centripetal force, G-force multiple, circular Earth-orbit reference velocity, and revolution period.",
    ],
    inputsAndOutputs: [
      "Inputs: Mass, tangential speed, and radius in SI units.",
      "Outputs: Centripetal acceleration, force (N), G-load, and circular orbital benchmarks.",
    ],
    limitations: [
      "Orbital reference metrics assume circular Keplerian orbits around Earth (`M = 5.9722e24 kg`) ignoring atmospheric drag or elliptical eccentricity.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "ohms-law-power-calculator": {
    slug: "ohms-law-power-calculator",
    summary:
      "Calculate DC circuit current (`I = V/R`), power dissipation (`P = V*I`), daily energy consumption (`Wh`/`kWh`), and monthly electrical cost benchmark from Voltage and Resistance.",
    whenToUse:
      "Verify electronics breadboard resistor heat wattage (e.g., whether a 1/4W resistor will overheat) quickly.",
    steps: [
      "Enter Voltage `V` (Volts) and Resistance `R` (Ohms > 0).",
      "Inspect current in Amps/mA, Watts dissipated, recommended resistor wattage rating, and energy per day.",
    ],
    inputsAndOutputs: [
      "Inputs: Supply voltage (V) and load resistance (Ohms).",
      "Outputs: Current (`A` and `mA`), power (`W`), and daily kWh consumption.",
    ],
    limitations: [
      "Applies linear resistive Ohm's Law (`V = I*R`)—non-linear components (diodes, LEDs, motors, reactive AC coils) require reactive or I-V curve models.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "resistors-series-parallel": {
    slug: "resistors-series-parallel",
    summary:
      "Compute both equivalent Series resistance (`R1 + R2 + ...`) and Parallel resistance (`1 / sum(1/Ri)`) for any list of positive resistor values in Ohms.",
    whenToUse:
      "Find how to hit an odd target resistance on a prototype bench using common resistor combinations on hand.",
    steps: [
      "Enter comma-separated Resistor Values in Ohms.",
      "Compare Series Total `R_series` and Parallel Equivalent `R_parallel` side-by-side.",
    ],
    inputsAndOutputs: [
      "Input: Comma-separated positive resistor values (Ohms).",
      "Outputs: Total series Ohms, equivalent parallel Ohms, and reciprocal summary.",
    ],
    limitations: [
      "Assumes ideal zero-tolerance nominal values and ideal copper wiring; real 1%/5% resistor tolerances compound across networks.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "resistor-color-code-4-5-band": {
    slug: "resistor-color-code-4-5-band",
    summary:
      "Decode 4-band axial through-hole resistor color stripes into formatted resistance (`Ohms`, `kOhm`, `MOhm`) and tolerance band (`±%` min/max range).",
    whenToUse:
      "Read tiny color stripes on through-hole electronics kits without squinting at printed reference charts.",
    steps: [
      "Select colors for Band 1 (1st Digit), Band 2 (2nd Digit), Multiplier Band, and Tolerance Band.",
      "Read exact resistance plus valid minimum/maximum tolerance bounds.",
    ],
    inputsAndOutputs: [
      "Inputs: Four axial band color selectors.",
      "Outputs: Nominal resistance (`Ohm / kOhm / MOhm`), tolerance %, and min/max resistance range.",
    ],
    limitations: [
      "Interactive dropdown maps standard 4-band IEC 60062 codes (for 5-band 1% precision resistors, inspect the 3rd significant digit separately).",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "rc-rl-time-constant": {
    slug: "rc-rl-time-constant",
    summary:
      "Calculate RC charging time constant (`tau = R*C`), 5*tau full-charge settling time, `-3dB` low-pass cutoff frequency (`1 / (2*pi*R*C)`), and voltage percentage at `1*tau..5*tau`.",
    whenToUse:
      "Size hardware debounce circuits, microcontroller ADC anti-aliasing RC filters, or timer delays cleanly.",
    steps: [
      "Enter Resistance `R` (Ohms) and Capacitance `C` (microfarads `uF`).",
      "Inspect `tau` (ms/s), `5*tau` steady-state time, `-3 dB` cutoff frequency (Hz), and exponential charge table.",
    ],
    inputsAndOutputs: [
      "Inputs: Resistance in Ohms and Capacitance in uF.",
      "Outputs: Time constant `tau`, settling `5*tau`, `-3dB` frequency, and step-response table.",
    ],
    limitations: [
      "Assumes ideal voltage source, zero capacitor ESR/leakage, and unloaded RC filter output.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "led-series-resistor-e12": {
    slug: "led-series-resistor-e12",
    summary:
      "Compute exact current-limiting resistor value (`(Vs - Vf) / I`), nearest standard E12 stocked resistor (`10, 12, 15, ... 82`), actual LED current, and resistor thermal dissipation.",
    whenToUse:
      "Protect 3.3V/5V/12V microcontroller or Arduino indicator LEDs cleanly without burning out pins or diodes.",
    steps: [
      "Enter Supply Voltage `Vs` (V), LED Forward Voltage `Vf` (V), and Desired LED Current (mA).",
      "Inspect exact resistor Ohms, nearest safe E12 series value, resulting current, and required resistor power rating.",
    ],
    inputsAndOutputs: [
      "Inputs: Supply voltage, LED forward drop, and target current in mA.",
      "Outputs: Exact Ohms, E12 standard pick, resulting mA, and wattage safety margin.",
    ],
    limitations: [
      "Blocks `Vs <= Vf` cleanly since a passive resistor cannot boost voltage; verify datasheet max forward current before choosing smaller E12 steps.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "ac-reactance-lc-resonance": {
    slug: "ac-reactance-lc-resonance",
    summary:
      "Compute inductive reactance (`X_L = 2*pi*f*L`), capacitive reactance (`X_C = 1 / (2*pi*f*C)`), series net reactance magnitude, and LC resonant frequency (`f0 = 1 / (2*pi*sqrt(LC))`).",
    whenToUse:
      "Design passive speaker crossovers, RF LC tank filters, or check impedance mismatches at target AC frequencies.",
    steps: [
      "Enter Frequency `f` (Hz), Inductance `L` (mH), and Capacitance `C` (uF).",
      "Inspect `X_L`, `X_C`, resonant `f0`, and inductive-vs-capacitive dominance at `f`.",
    ],
    inputsAndOutputs: [
      "Inputs: AC frequency (Hz), inductance (mH), and capacitance (uF).",
      "Outputs: Reactances `X_L`, `X_C` (Ohms), resonant frequency `f0` (Hz/kHz), and characteristic tank impedance.",
    ],
    limitations: [
      "Ideal lossless inductor/capacitor math—real coils have series DC winding resistance (ESR) that lowers Q-factor and shifts damped resonance slightly.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "decibel-power-voltage-ratio": {
    slug: "decibel-power-voltage-ratio",
    summary:
      "Convert linear ratios into logarithmic decibels for both Power (`10 * log10`) and Voltage/Amplitude (`20 * log10`), plus RF/audio milliwatts (`mW`) to `dBm`.",
    whenToUse:
      "Handy for Wi-Fi antenna link budgets, audio gain staging, and op-amp amplifier gain specs.",
    steps: [
      "Enter a positive Linear Ratio (`P2/P1` or `V2/V1`) and RF/Audio Power in `mW` for `dBm`.",
      "Inspect power dB (`10 log`), amplitude dB (`20 log`), and `dBm` / Watts equivalents.",
    ],
    inputsAndOutputs: [
      "Inputs: Positive linear ratio and milliwatt power level.",
      "Outputs: Power gain dB, voltage/field dB, and absolute `dBm` level.",
    ],
    limitations: [
      "Remember the key distinction: +3 dB doubles Power (`2x`), whereas +6 dB doubles Voltage/Amplitude (`2x` across equal impedance).",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "snells-law-thin-lens": {
    slug: "snells-law-thin-lens",
    summary:
      "Solve Snell's Law refraction angle `theta_2` (`n1 * sin(theta1) = n2 * sin(theta2)`), Total Internal Reflection critical angle `theta_c`, and Brewster polarization angle.",
    whenToUse:
      "Verify optics lab refraction angles for air-glass, water-diamond, or fiber-optic core/cladding interfaces.",
    steps: [
      "Enter Medium 1 Index `n1`, Medium 2 Index `n2`, and Incident Angle `theta_1` (0–90 deg).",
      "Inspect refracted angle `theta_2` (or Total Internal Reflection flag), critical angle `theta_c`, and Brewster angle.",
    ],
    inputsAndOutputs: [
      "Inputs: Two refractive indices (`n >= 1`) and incident angle (degrees).",
      "Outputs: Refracted angle, TIR status, critical angle, and Brewster polarization angle.",
    ],
    limitations: [
      "Models isotropic non-birefringent dielectric interfaces at a single monochromatic wavelength.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "doppler-photon-energy": {
    slug: "doppler-photon-energy",
    summary:
      "Convert electromagnetic wavelength in nanometers (`lambda nm`) into frequency (`THz`), wavenumber (`cm^-1`), single-photon energy in Joules and electron-volts (`eV`), and EM spectrum band.",
    whenToUse:
      "Handy for spectroscopy, laser safety specs, solar bandgap checks, and quantum mechanics homework.",
    steps: [
      "Enter Wavelength `lambda` in nanometers (e.g., `532` nm green laser or `650` nm red).",
      "Inspect Frequency (THz), Photon Energy (`eV` and `J`), and EM band classification.",
    ],
    inputsAndOutputs: [
      "Input: Wavelength in nanometers (`> 0`).",
      "Outputs: Frequency, photon energy (`eV` / `J`), wavenumber, and visible color/EM band tag.",
    ],
    limitations: [
      "Uses CODATA vacuum Planck constant `h` and speed of light `c`; visible color tags follow approximate human perceptual nm bands (`380–750 nm`).",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "inverse-square-law-attenuation": {
    slug: "inverse-square-law-attenuation",
    summary:
      "Calculate point-source light lux, sound intensity, or radiation falloff from distance `r1` to `r2` via `I2 = I1 * (r1 / r2)^2` plus acoustic free-field `-20 log10(r2/r1)` dB drop.",
    whenToUse:
      "Size photography strobe flash falloff, speaker SPL distance drop outdoors, or lab radiation safety distances.",
    steps: [
      "Enter Initial Intensity `I1`, Initial Distance `r1` (m), and Target Distance `r2` (m).",
      "Inspect new intensity `I2`, scale ratio, and dB attenuation.",
    ],
    inputsAndOutputs: [
      "Inputs: Reference intensity and two positive distances (`r1, r2`).",
      "Outputs: Scaled intensity `I2`, intensity multiplier, and free-field dB change.",
    ],
    limitations: [
      "Assumes an omnidirectional point source in a reflection-free far field—large softboxes, line arrays, or indoor room reflections decay slower than `1/r^2`.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "battery-life-load-runtime": {
    slug: "battery-life-load-runtime",
    summary:
      "Estimate real-world battery pack energy (`Wh`) and runtime hours for IoT sensors, portable packs, or UPS units accounting for voltage conversion efficiency %.",
    whenToUse:
      "Size LiPo/LiFePO4 cells realistically during embedded hardware power-budget reviews without assuming 100% ideal discharge.",
    steps: [
      "Enter Battery Capacity (mAh), Nominal Voltage (V), Average Load Current (mA), and Regulator Efficiency (%).",
      "Inspect Total Energy (Wh), Ideal vs Efficiency-Adjusted Runtime (hours & days), and average load Watts.",
    ],
    inputsAndOutputs: [
      "Inputs: Battery mAh, voltage, continuous load mA, and regulator efficiency %.",
      "Outputs: Pack Watt-hours, estimated runtime hours, and average load draw.",
    ],
    limitations: [
      "Real lithium cells exhibit voltage sag under high C-rate peaks, low-temperature capacity drops, and BMS low-voltage cutoff—keep at least 15%–20% design safety margin.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "solar-panel-sizing-estimator": {
    slug: "solar-panel-sizing-estimator",
    summary:
      "Size preliminary off-grid PV solar array wattage (`W`) and `12V / 24V / 48V` battery bank capacity (`Ah` & `kWh`) from daily Wh load, peak sun hours, and autonomy days.",
    whenToUse:
      "Sketch baseline power budgets for camper vans, off-grid telemetry stations, or backyard solar sheds before calling installers.",
    steps: [
      "Enter Daily Energy Load (Wh/day), Peak Sun Hours / Day, Days of Battery Autonomy, and System Voltage (`12`, `24`, or `48V`).",
      "Inspect recommended PV panel array Watts and battery Amp-hours accounting for ~25% system losses and 50%/80% Depth of Discharge notes.",
    ],
    inputsAndOutputs: [
      "Inputs: Daily Wh demand, site sun hours, autonomy days, and DC bus voltage.",
      "Outputs: Required Solar Array Watts, Storage Wh, and Battery Bank Ah.",
    ],
    limitations: [
      "Preliminary rule-of-thumb sizing—actual off-grid permits and MPPT controller choices depend on local winter shading, inverter standby draw, and battery chemistry (AGM vs LiFePO4).",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "bernoulli-reynolds-fluid-flow": {
    slug: "bernoulli-reynolds-fluid-flow",
    summary:
      "Compute circular pipe cross-sectional area, volumetric flow rate (`L/min` & `m^3/s`), water mass flow (`kg/s`), dimensionless Reynolds number `Re`, and Laminar/Transitional/Turbulent flow regime.",
    whenToUse:
      "Verify plumbing pipe sizing, lab fluid mechanics labs, or cooling-loop turbulence thresholds cleanly.",
    steps: [
      "Enter Pipe Inner Diameter (mm) and Flow Velocity (m/s).",
      "Inspect volumetric flow rate (`L/min`), dynamic head, Reynolds number `Re`, and flow classification.",
    ],
    inputsAndOutputs: [
      "Inputs: Inner pipe diameter (mm) and mean flow velocity (m/s).",
      "Outputs: Volumetric/mass flow rates, Reynolds number, and Laminar (`<2300`) / Turbulent (`>4000`) state.",
    ],
    limitations: [
      "Assumes standard water at 20 °C (`rho = 998.2 kg/m^3`, kinematic viscosity `1.004e-6 m^2/s`) inside smooth circular pipes.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "molar-mass-formula-calculator": {
    slug: "molar-mass-formula-calculator",
    summary:
      "Parse complex chemical formulas including nested parentheses and dot-hydrates (e.g., `Ca(OH)2`, `CuSO4.5H2O`, `C6H12O6`) across all 118 IUPAC elements to compute exact molar mass (`g/mol`), moles, and elemental mass percentage.",
    whenToUse:
      "Essential for analytical chemistry stoichiometry, solution prep, and empirical formula verification.",
    steps: [
      "Enter a case-sensitive Chemical Formula (e.g., `Mg(NO3)2` or `CuSO4.5H2O`) and optional Sample Mass (grams).",
      "Inspect Molar Mass (`g/mol`), Moles in Sample, and Elemental Mass % composition table.",
    ],
    inputsAndOutputs: [
      "Inputs: Chemical formula string and optional mass in grams.",
      "Outputs: Molar mass (`g/mol`), sample moles, and element-by-element mass % breakdown.",
    ],
    limitations: [
      "Element symbols are strictly case-sensitive (`Co` Cobalt vs `CO` Carbon Monoxide) per IUPAC standard—check capitalization carefully.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "ideal-gas-law-solver": {
    slug: "ideal-gas-law-solver",
    summary:
      "Solve any unknown in `PV = nRT` (Pressure in `atm`/`kPa`, Volume in `L`, Moles `n`, or Kelvin/`°C` Temperature) using `R = 0.082057 L·atm/(mol·K)`.",
    whenToUse:
      "Verify general chemistry gas stoichiometry and STP/NTP gas volume exercises quickly.",
    steps: [
      "Choose which variable to Solve For (`Pressure`, `Volume`, `Moles`, or `Temperature`).",
      "Enter the remaining three known values in matching units (`atm`, `L`, `mol`, `K`).",
      "Read the solved state variable plus unit conversions (`kPa`, `psi`, `°C`).",
    ],
    inputsAndOutputs: [
      "Inputs: Target variable selector plus three known state variables.",
      "Outputs: Solved variable in primary and converted units.",
    ],
    limitations: [
      "Ideal Gas Law neglects intermolecular attractions and molecular volume—real gases deviate significantly under high pressure or near condensation temperatures.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "combined-gas-law": {
    slug: "combined-gas-law",
    summary:
      "Compute final gas volume `V2` (and verify state ratio conservation) from initial `(P1, V1, T1)` and target `(P2, T2)` via `(P1*V1)/T1 = (P2*V2)/T2`.",
    whenToUse:
      "Solve weather-balloon expansion, scuba tank pressure-temperature shifts, and piston lab questions.",
    steps: [
      "Enter initial `P1 (atm)`, `V1 (L)`, `T1 (Kelvin)`, and final `P2 (atm)`, `T2 (Kelvin)`.",
      "Inspect solved final Volume `V2`, volume ratio, and constant `PV/T` check.",
    ],
    inputsAndOutputs: [
      "Inputs: Five pressure/volume/Kelvin-temperature parameters.",
      "Outputs: Resulting Volume `V2` (L) and conserved molar check `n`.",
    ],
    limitations: [
      "Temperatures must be absolute Kelvin (`K = °C + 273.15`)—entering Celsius values directly yields wrong pressure/volume ratios; fixed closed gas moles assumed.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "molarity-dilution-c1v1": {
    slug: "molarity-dilution-c1v1",
    summary:
      "Solve `C1 * V1 = C2 * V2` to compute the exact stock solution volume `V1` and diluent solvent volume (`V2 - V1`) needed to prepare target molar concentrations.",
    whenToUse:
      "Daily benchtop prep helper for biology PCR buffers, chemistry titrations, and microbiology serial dilutions.",
    steps: [
      "Enter Stock Concentration `C1` (M), desired Target Concentration `C2` (M), and Final Target Volume `V2` (mL).",
      "Read required Stock Aliquot `V1` (mL) and Solvent Top-Up volume (`V2 - V1` mL).",
    ],
    inputsAndOutputs: [
      "Inputs: Stock molarity, target molarity (`<= C1`), and final volume in mL.",
      "Outputs: Aliquot `V1`, diluent solvent volume, and dilution factor (`C1/C2`x).",
    ],
    limitations: [
      "Target `C2` cannot exceed Stock `C1`; ignores non-additive volume contraction on mixing concentrated acids/alcohols (always add acid to water safely).",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "ph-poh-henderson-hasselbalch": {
    slug: "ph-poh-henderson-hasselbalch",
    summary:
      "Calculate aqueous buffer `pH`, `pOH`, `[H+]`, `[OH-]`, and acidic/basic regime using the Henderson-Hasselbalch equation (`pH = pKa + log10([A-]/[HA])`).",
    whenToUse:
      "Design Tris, acetate, or phosphate lab buffers and verify equilibrium acid-base homework answers cleanly.",
    steps: [
      "Enter Weak Acid `pKa`, Conjugate Base `[A-]` (M), and Weak Acid `[HA]` (M).",
      "Inspect resulting buffer `pH`, `pOH`, `[H+]` molarity, `[OH-]` molarity, and effective buffering window (`pKa ± 1`).",
    ],
    inputsAndOutputs: [
      "Inputs: `pKa`, `[A-]` concentration, and `[HA]` concentration.",
      "Outputs: `pH`, `pOH`, hydronium/hydroxide concentrations, and buffer range check.",
    ],
    limitations: [
      "Henderson-Hasselbalch assumes dilute aqueous conditions at 25 °C (`pKw = 14.00`) and breaks down for very dilute (`< 10^-6 M`) or strong-acid systems where water auto-ionization dominates.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "stoichiometry-limiting-reactant": {
    slug: "stoichiometry-limiting-reactant",
    summary:
      "Identify the limiting reagent, excess reactant leftover moles, stoichiometric reaction extent, and theoretical product moles `C` for balanced reactions `aA + bB -> cC`.",
    whenToUse:
      "Verify balanced chemical reaction limiting-reactant exercises cleanly before converting moles back to grams.",
    steps: [
      "Enter balanced coefficients `a, b, c` and starting available moles of Reactant A and Reactant B.",
      "Inspect which reactant limits the reaction, excess moles remaining, and theoretical moles of Product C.",
    ],
    inputsAndOutputs: [
      "Inputs: Balanced stoichiometric coefficients (`a, b, c`) and starting moles (`A, B`).",
      "Outputs: Limiting reagent verdict, consumed vs excess moles, and theoretical product yield.",
    ],
    limitations: [
      "Assumes reaction goes 100% to completion stoichiometrically without reversible equilibrium limits or competing side reactions.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "periodic-table-explorer": {
    slug: "periodic-table-explorer",
    summary:
      "Search all 118 IUPAC chemical elements offline by atomic number, symbol, or element name to inspect standard atomic weights (`g/mol`) and molar equivalents.",
    whenToUse:
      "Fast classroom and lab reference for checking element atomic numbers and IUPAC standard atomic masses offline.",
    steps: [
      "Type a symbol (`Fe`), name (`Tungsten`), or atomic number (`74`) into the search box.",
      "Review matching rows displaying Atomic #, Symbol, Element Name, and Atomic Weight.",
    ],
    inputsAndOutputs: [
      "Input: Optional symbol, name, or atomic number query.",
      "Output: Filterable periodic reference table covering elements 1–118.",
    ],
    limitations: [
      "Displays core IUPAC atomic numbers, symbols, names, and standard atomic weights rather than full electron-shell orbitals or isotopic half-lives.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "radioactive-half-life-decay": {
    slug: "radioactive-half-life-decay",
    summary:
      "Compute remaining isotope quantity/activity (`N = N0 * 2^(-t/t_half)`), decay constant `lambda = ln(2)/t_half`, mean lifetime `tau`, and elapsed half-life counts.",
    whenToUse:
      "Check radiocarbon dating problems, nuclear medicine isotope decay schedules, or physics exponential decay labs.",
    steps: [
      "Enter Initial Quantity `N0` (grams or Bq), Half-Life `t1/2`, and Elapsed Time `t` in matching time units.",
      "Inspect Remaining Quantity, % Decayed, Decay Constant `lambda`, and step table.",
    ],
    inputsAndOutputs: [
      "Inputs: Starting quantity, half-life duration, and elapsed time (identical time units).",
      "Outputs: Remaining mass/activity, elapsed half-lives, `lambda`, and decay curve milestones.",
    ],
    limitations: [
      "Single-isotope first-order exponential decay model—parent-to-daughter decay chains require Bateman equations.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "calorimetry-specific-heat": {
    slug: "calorimetry-specific-heat",
    summary:
      "Calculate thermal energy absorbed or released (`q = m * c * deltaT`) in Joules, kilojoules, calories, and food kcal from mass, specific heat capacity, and temperature change.",
    whenToUse:
      "Solve general chemistry coffee-cup calorimetry worksheets or estimate water heating energy budgets quickly.",
    steps: [
      "Enter Mass `m` (grams), Specific Heat `c` (`J/(g·°C)`; Water = `4.184`), and Temperature Change `deltaT` (°C).",
      "Inspect thermal heat `q` in Joules, kJ, and calories.",
    ],
    inputsAndOutputs: [
      "Inputs: Sample mass (g), specific heat capacity, and signed temperature change.",
      "Outputs: Heat energy `q` in `J`, `kJ`, `cal`, and `kcal` plus endothermic/exothermic sign.",
    ],
    limitations: [
      "Assumes constant specific heat capacity without phase changes (melting/boiling requires adding latent heat of fusion/vaporization separately).",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "wind-chill-heat-index-dew-point": {
    slug: "wind-chill-heat-index-dew-point",
    summary:
      "Compute Magnus-formula Dew Point (°C/°F), NWS Apparent Wind Chill (for cold windy conditions), and NOAA Heat Index (for hot humid conditions) cleanly.",
    whenToUse:
      "Check outdoor safety conditions, HVAC condensation risk, or meteorology homework calculations.",
    steps: [
      "Enter Air Temperature (°C), Relative Humidity (0–100%), and Wind Speed (km/h).",
      "Inspect Dew Point, Frost/Condensation risk, Wind Chill, and Heat Index applicability.",
    ],
    inputsAndOutputs: [
      "Inputs: Temperature (°C), RH %, and wind speed (km/h).",
      "Outputs: Dew Point (°C), apparent feels-like index, and NOAA/NWS applicability notes.",
    ],
    limitations: [
      "Official NWS Wind Chill applies strictly at `T <= 10 °C` with wind `> 4.8 km/h`, and NOAA Heat Index applies at `T >= 26.7 °C` with `RH >= 40%`—out-of-range temperatures clearly show standard air temperature.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "astronomical-distance-converter": {
    slug: "astronomical-distance-converter",
    summary:
      "Convert vast astronomical distances across Kilometers (`km`), Astronomical Units (`AU`), Light-Years (`ly`), and Parsecs (`pc`) using exact IAU definitions.",
    whenToUse:
      "Helpful for astronomy coursework, exoplanet catalog reading, and sci-fi worldbuilding scale checks.",
    steps: [
      "Enter a distance Value and select its unit (`km`, `AU`, `ly`, or `pc`).",
      "Read equivalent distances in all four astronomical units plus light-travel minutes/years.",
    ],
    inputsAndOutputs: [
      "Inputs: Distance magnitude and source unit.",
      "Outputs: Converted `km`, `AU`, `ly`, and `pc` readout.",
    ],
    limitations: [
      "Uses exact IAU 2012/2015 definitions (`1 AU = 149,597,870.7 km`, `1 ly = 9.4607e12 km`, Julian year `365.25` days) in flat Euclidean space (excludes cosmological redshift distance variants).",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "density-buoyancy-archimedes": {
    slug: "density-buoyancy-archimedes",
    summary:
      "Calculate object density (`kg/m^3` and `g/cm^3`), specific gravity relative to fluid, Archimedes max buoyant force, submerged fraction %, and Float vs Sink verdict.",
    whenToUse:
      "Verify physics fluids problems or check hull/float displacement percentages in freshwater vs seawater.",
    steps: [
      "Enter Object Mass (kg), Object Volume (Liters), and Fluid Density (`kg/m^3`; Water = `1000`, Seawater ~`1025`).",
      "Inspect object density, specific gravity, submerged %, and buoyant force in Newtons.",
    ],
    inputsAndOutputs: [
      "Inputs: Mass (kg), volume (L), and surrounding fluid density.",
      "Outputs: Density, specific gravity, submerged %, weight vs buoyancy forces, and Float/Sink status.",
    ],
    limitations: [
      "Applies Archimedes principle to uniform solid/closed hulls without modeling surface-tension effects on tiny insects/needles.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "bmr-tdee-macro-planner": {
    slug: "bmr-tdee-macro-planner",
    summary:
      "Estimate Basal Metabolic Rate (Mifflin-St Jeor equation), Total Daily Energy Expenditure (`TDEE`), and balanced daily Protein/Carb/Fat gram targets from biometrics and activity factor.",
    whenToUse:
      "Establish baseline daily maintenance calorie intuition before consulting certified nutrition professionals.",
    steps: [
      "Select Sex equation coefficient, enter Weight (kg), Height (cm), Age, and Activity Multiplier.",
      "Inspect estimated BMR, TDEE (kcal/day), and balanced macro gram splits.",
    ],
    inputsAndOutputs: [
      "Inputs: Biometric measurements and physical activity level selector.",
      "Outputs: BMR kcal, TDEE kcal, and illustrative macro breakdown.",
    ],
    limitations: [
      "Mifflin-St Jeor is a population regression estimate with individual variance (±10%–15% depending on lean muscle mass and medical conditions)—informational wellness calculation only, not medical or clinical dietetic advice.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "dna-rna-codon-translator": {
    slug: "dna-rna-codon-translator",
    summary:
      "Compute DNA 3'<-5' complementary & reverse-complement strands, GC content %, transcribed mRNA sequence (`T -> U`), and standard 64-codon amino-acid translation locally.",
    whenToUse:
      "Quick molecular-biology check for cloning primers, Open Reading Frame codon verification, or genetics lab worksheets.",
    steps: [
      "Paste a 5' -> 3' DNA sequence (`A, T, C, G`, spaces ignored).",
      "Inspect Reverse Complement, GC %, mRNA transcript, and translated peptide chain.",
    ],
    inputsAndOutputs: [
      "Input: DNA nucleotide sequence (`A/T/C/G`).",
      "Outputs: Complement, reverse complement, GC%, mRNA, and amino acid 3-letter/1-letter sequence.",
    ],
    limitations: [
      "Translates strictly in Reading Frame +1 using the standard nuclear genetic code (mitochondrial variants differ slightly); non-ACGT ambiguous bases are flagged cleanly.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "punnett-square-mendelian-cross": {
    slug: "punnett-square-mendelian-cross",
    summary:
      "Generate exact Mendelian Punnett squares, gamete arrays, genotype probability ratios, and dominant/recessive phenotype splits for monohybrid (`Aa x Aa`) or dihybrid (`AaBb x AaBb`) crosses.",
    whenToUse:
      "Verify AP Biology / university genetics ratios (`1:2:1`, `9:3:3:1`) without drawing 4x4 grids by hand.",
    steps: [
      "Enter Parent 1 Genotype and Parent 2 Genotype (1 or 2 traits, e.g., `Aa` or `AaBb`).",
      "Inspect Punnett cross table, genotype probability fractions/percentages, and phenotype counts.",
    ],
    inputsAndOutputs: [
      "Inputs: Two 2-letter or 4-letter Mendelian parental genotypes.",
      "Outputs: Complete Punnett grid, genotype distribution table, and phenotype ratio.",
    ],
    limitations: [
      "Models independent assortment and complete autosomal dominance—epistasis, sex-linkage, incomplete dominance, and linked loci follow specialized rules.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "digital-logic-gate-simulator": {
    slug: "digital-logic-gate-simulator",
    summary:
      "Simulate basic boolean logic gates (`AND`, `OR`, `NAND`, `NOR`, `XOR`, `XNOR`) alongside a 1-bit Full Adder (`Sum` & `Carry Out`) for binary inputs `A`, `B`, and `C_in`.",
    whenToUse:
      "Verify digital logic homework or test combinational truth-table bit combinations cleanly.",
    steps: [
      "Set binary bit values (`0` or `1`) for Input A, Input B, and Carry In `C_in`.",
      "Inspect live output bits across all 6 logic gates and the 1-bit Full Adder.",
    ],
    inputsAndOutputs: [
      "Inputs: Three binary selectors (`0` or `1`).",
      "Outputs: Output truth states for AND, OR, NAND, NOR, XOR, XNOR, and Full Adder Sum/Cout.",
    ],
    limitations: [
      "Combinational steady-state evaluation without clock flip-flops or gate propagation delay timing.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "twos-complement-binary-converter": {
    slug: "twos-complement-binary-converter",
    summary:
      "Convert signed integers cleanly into 8-bit, 16-bit, or 32-bit Two's Complement binary and hexadecimal patterns, checking exact representable min/max overflow bounds.",
    whenToUse:
      "Essential for C/Rust/embedded systems students debugging integer underflow, signed byte casting, or microcontroller register bits.",
    steps: [
      "Enter a Signed Integer and choose Bit Width (`8`, `16`, or `32` bit).",
      "Inspect Binary bits (spaced by nibbles), Hexadecimal, and unsigned equivalence.",
    ],
    inputsAndOutputs: [
      "Inputs: Signed decimal integer and bit width (`8/16/32`).",
      "Outputs: Two's complement bitstring, hex word, and unsigned reinterpretation.",
    ],
    limitations: [
      "Integers outside `[-2^(w-1), 2^(w-1)-1]` trigger a clear range overflow error rather than silently wrapping.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "big-o-complexity-comparator": {
    slug: "big-o-complexity-comparator",
    summary:
      "Evaluate relative growth counts and rough CPU wall-clock budgets across `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n^2)`, and `O(2^n)` for a chosen input size `n`.",
    whenToUse:
      "Build concrete intuition during algorithm design on why `O(n^2)` stalls around `n = 100,000` while `O(n log n)` stays sub-second.",
    steps: [
      "Enter Input Size `n` and assumed Operations / sec CPU budget.",
      "Compare exact operation counts and rough wall-clock seconds/years per complexity class.",
    ],
    inputsAndOutputs: [
      "Inputs: Positive input size `n` and ops/second throughput assumption.",
      "Output: Comparative asymptotic operations & wall-clock time table.",
    ],
    limitations: [
      "Asymptotic Big-O ignores real constant factors, CPU cache locality, memory paging, and parallel threads—use real profilers (`perf`, Chrome DevTools) for production optimization.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "floating-point-error-demo": {
    slug: "floating-point-error-demo",
    summary:
      "Contrast standard IEEE-754 double-precision float64 addition (`0.1 + 0.2 = 0.30000000000000004`) against exact decimal-scaled integer addition and display residual ULP error.",
    whenToUse:
      "Illustrate why financial/currency ledgers store integer cents (`BigInt`/cents) instead of binary floats.",
    steps: [
      "Enter Decimal A and Decimal B (e.g., `0.1` and `0.2`).",
      "Inspect exact JavaScript `Number(A) + Number(B)` result vs exact base-10 arithmetic and absolute precision error.",
    ],
    inputsAndOutputs: [
      "Inputs: Two decimal strings.",
      "Outputs: Float64 binary sum, exact decimal sum, and difference magnitude.",
    ],
    limitations: [
      "Exact scaled addition supports standard terminating decimal notation without arbitrary `1000`-digit scientific exponents.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "confidence-interval-calculator": {
    slug: "confidence-interval-calculator",
    summary:
      "Compute standard error (`s / sqrt(n)`), Z-based Margin of Error, and Lower/Upper sample mean Confidence Intervals at 90%, 95%, or 99% confidence.",
    whenToUse:
      "Quickly wrap lab measurements or survey averages with proper margin-of-error bounds.",
    steps: [
      "Enter Sample Mean (`x_bar`), Standard Deviation `s`, Sample Size `n`, and Confidence Level (`90%`, `95%`, `99%`).",
      "Inspect Standard Error, Margin of Error (`±`), and exact `[Lower, Upper]` Confidence Interval.",
    ],
    inputsAndOutputs: [
      "Inputs: Sample mean, std dev, sample size `n`, and confidence selector.",
      "Outputs: SE, MOE, and CI interval bounds.",
    ],
    limitations: [
      "Uses normal Z critical multipliers (`1.645`, `1.960`, `2.576`), which match well for `n >= 30` or known population sigma; tiny samples (`n < 30`) with unknown sigma should widen slightly using Student's t critical values.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "chi-square-goodness-of-fit": {
    slug: "chi-square-goodness-of-fit",
    summary:
      "Compute Pearson's Chi-Square (`chi^2`) test statistic, degrees of freedom (`k - 1`), and per-category `(O - E)^2 / E` contributions from observed vs expected counts.",
    whenToUse:
      "Check Mendelian genetics ratios, die fairness tests, or categorical survey goodness-of-fit labs.",
    steps: [
      "Enter equal-length comma-separated Observed Counts and Expected Counts.",
      "Inspect total `chi^2` statistic, `df = k - 1`, approximate p-value guidance, and per-cell breakdown.",
    ],
    inputsAndOutputs: [
      "Inputs: Equal-length comma-separated observed and positive expected count lists.",
      "Outputs: `chi^2` value, degrees of freedom, and category-level contribution table.",
    ],
    limitations: [
      "Standard Chi-Square approximation expects expected counts `>= 5` in most cells.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "z-score-percentile-converter": {
    slug: "z-score-percentile-converter",
    summary:
      "Standardize raw score `x` against population mean `mu` and standard deviation `sigma` into a Z-score, cumulative Normal percentile (`%`), and two-tailed p-value.",
    whenToUse:
      "Interpret standardized test percentiles, biometric Z-scores, or manufacturing Six Sigma tolerances.",
    steps: [
      "Enter Raw Value `x`, Population Mean `mu`, and Standard Deviation `sigma > 0`.",
      "Inspect Z-score, lower-tail percentile, upper-tail probability, and two-tailed p-value.",
    ],
    inputsAndOutputs: [
      "Inputs: `x`, `mu`, and positive `sigma`.",
      "Outputs: Z-score, Normal CDF percentile %, and two-tailed p-value.",
    ],
    limitations: [
      "Assumes an underlying Normal (Gaussian) distribution; heavily skewed datasets distort Z-score percentiles.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "weighted-mean-gpa-calculator": {
    slug: "weighted-mean-gpa-calculator",
    summary:
      "Compute Weighted Arithmetic Mean alongside Harmonic Mean and Geometric Mean from multi-line `Value, Weight` pairs.",
    whenToUse:
      "Choose the right average cleanly—weighted arithmetic for course GPAs/portfolios, geometric for multi-year compound returns, and harmonic for equal-distance round-trip speeds.",
    steps: [
      "Enter `Value, Weight` rows one per line.",
      "Inspect Weighted Mean, Simple Mean, Geometric Mean (positive values), and Harmonic Mean.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line `Value, Weight` entries.",
      "Outputs: Weighted, Simple, Geometric, and Harmonic means plus total weight.",
    ],
    limitations: [
      "Geometric and Harmonic means require strictly positive values (`> 0`) and report N/A cleanly if any zero or negative entry is present.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "two-sample-t-test": {
    slug: "two-sample-t-test",
    summary:
      "Compare two independent sample groups directly from raw numeric values using Welch's unequal-variance two-sample t-test, Welch-Satterthwaite `df`, approximate p-value, and Cohen's `d` effect size.",
    whenToUse:
      "Evaluate control vs treatment experimental lab results cleanly without assuming equal group variances.",
    steps: [
      "Enter comma/space-separated numeric samples for Group A and Group B (>=2 samples each).",
      "Inspect Group A/B means & standard deviations, Welch `t`-statistic, `df`, two-tailed `p`-value, and Cohen's `d`.",
    ],
    inputsAndOutputs: [
      "Inputs: Two numeric sample arrays.",
      "Outputs: Descriptive comparison metrics, Welch `t`, `df`, `p`-value, and Cohen's `d`.",
    ],
    limitations: [
      "Assumes independent continuous samples (use paired tests for before/after measurements on identical subjects) and flags identical zero-variance groups cleanly.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "shannon-diversity-gini-index": {
    slug: "shannon-diversity-gini-index",
    summary:
      "Compute Shannon-Wiener Diversity Entropy `H'`, Pielou's Evenness `J'`, Simpson's Diversity `1 - D`, and Gini Inequality Coefficient (`0–1`) from species counts or income arrays.",
    whenToUse:
      "Handy for ecology biodiversity fieldwork labs, concentration audits, and economics inequality demonstrations.",
    steps: [
      "Enter comma-separated non-negative Category Counts or Incomes.",
      "Inspect `H'`, Pielou Evenness, Simpson `1 - D`, and Gini Coefficient.",
    ],
    inputsAndOutputs: [
      "Input: Comma-separated non-negative numbers.",
      "Outputs: Ecological diversity indices and Gini inequality ratio.",
    ],
    limitations: [
      "Uses natural log `ln` for Shannon `H'` (`nats`); multiply by `1 / ln(2)` if your curriculum uses base-2 bits.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "haversine-gps-distance-bearing": {
    slug: "haversine-gps-distance-bearing",
    summary:
      "Calculate great-circle Earth distance in kilometers, statute miles, and nautical miles—plus initial forward compass bearing—between two WGS84 lat/lon coordinates.",
    whenToUse:
      "Compute crow-flies flight paths, store-locator distance checks, or GPS track point spacing accurately.",
    steps: [
      "Enter Origin Latitude/Longitude and Destination Latitude/Longitude in decimal degrees.",
      "Inspect great-circle distance (km, miles, nmi) and initial compass heading (`0°–360°`).",
    ],
    inputsAndOutputs: [
      "Inputs: Four decimal degree coordinates (`[-90, 90]`, `[-180, 180]`).",
      "Outputs: Great-circle distance metrics and initial compass azimuth + cardinal sector.",
    ],
    limitations: [
      "Spherical Haversine model (`R = 6,371 km`) differs by up to ~0.3% from ellipsoidal Vincenty/WGS84 geodesics on transoceanic lines and reflects straight-line air distance rather than road routing.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "dms-decimal-coordinates": {
    slug: "dms-decimal-coordinates",
    summary:
      "Convert decimal GPS Latitude and Longitude coordinates cleanly into Degrees Minutes Seconds (`D° M' S\" N/S/E/W`) format and GeoURI notation.",
    whenToUse:
      "Translate smartphone/Google Maps decimal pins into aviation, marine chart, or geocaching DMS notation.",
    steps: [
      "Enter Decimal Latitude (`-90` to `+90`) and Decimal Longitude (`-180` to `+180`).",
      "Copy formatted N/S/E/W Degrees-Minutes-Seconds strings and `geo:` URI.",
    ],
    inputsAndOutputs: [
      "Inputs: Decimal latitude and longitude.",
      "Outputs: Standard DMS hemisphere notation and degrees decimal minutes (`DDM`).",
    ],
    limitations: [
      "Expects signed decimal degrees (`S` and `W` negative) within valid geographic Earth bounds.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "solar-day-length-calculator": {
    slug: "solar-day-length-calculator",
    summary:
      "Estimate solar declination angle, maximum solar noon elevation, sunrise/sunset hour angle, and total astronomical daylight duration for any Earth latitude and calendar date.",
    whenToUse:
      "Explore seasonal daylight shifts from equator to polar circles for astronomy, solar planning, or photography.",
    steps: [
      "Enter Latitude (`-90°` to `+90°`) and Calendar Date (`YYYY-MM-DD`).",
      "Inspect Solar Declination, Solar Noon Max Altitude, and Daylight vs Night duration (including polar day/night flags).",
    ],
    inputsAndOutputs: [
      "Inputs: Signed latitude degrees and calendar date.",
      "Outputs: Daylight hours/minutes, declination, and maximum sun elevation.",
    ],
    limitations: [
      "Uses standard spherical astronomical solar declination and `-0.833°` atmospheric refraction horizon approximation without local mountain/terrain obstruction or timezone local clock conversion.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "century-leap-year-checker": {
    slug: "century-leap-year-checker",
    summary:
      "Evaluate Gregorian 4/100/400 leap-year rules (`1900` vs `2000`), ISO-8601 week number, day of year (`1–366`), and Astronomical Julian Day Number (`JDN`) for any date.",
    whenToUse:
      "Verify tricky century leap-year edge cases, astronomical JD epochs, or calendar date math.",
    steps: [
      "Enter a Calendar Date (`YYYY-MM-DD`).",
      "Inspect Leap Year verdict + rule explanation, Day of Year, ISO Week, Weekday, and Julian Day Number.",
    ],
    inputsAndOutputs: [
      "Input: ISO calendar date string.",
      "Outputs: Leap-year classification, ordinal day, ISO week, and Julian Day.",
    ],
    limitations: [
      "Applies proleptic Gregorian rules cleanly across modern dates; historical pre-1582 Julian dates differ regionally.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "bpm-delay-ms-hz-calculator": {
    slug: "bpm-delay-ms-hz-calculator",
    summary:
      "Convert song tempo (`BPM`) into exact Quarter, Eighth, Sixteenth, Dotted, and Triplet audio delay times (`ms`) alongside matching LFO modulation frequencies (`Hz`).",
    whenToUse:
      "Dial reverb pre-delay, vocal slapback delays, and tempo-synced synth LFO rates cleanly inside any DAW or hardware pedal.",
    steps: [
      "Enter track Tempo (`BPM > 0`).",
      "Read straight, dotted (`1.5x`), and triplet (`2/3x`) millisecond timings plus `Hz` LFO rates from Whole notes down to 1/32.",
    ],
    inputsAndOutputs: [
      "Input: Positive tempo in Beats Per Minute.",
      "Output: Complete studio delay & LFO reference matrix.",
    ],
    limitations: [
      "Assumes steady grid tempo (constant BPM) with quarter-note beat basis (`60,000 / BPM`).",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "musical-chord-transposer": {
    slug: "musical-chord-transposer",
    summary:
      "Transpose chord sheets (`Am7`, `F#m/C#`, `G7sus4`, `Bb`) up or down by `-11` to `+11` chromatic semitones while preserving chord qualities, extensions, and slash bass notes.",
    whenToUse:
      "Shift guitar capo arrangements or vocal-range lead sheets quickly during band rehearsal without rewriting charts.",
    steps: [
      "Paste chords or chord lines into Chord Progression.",
      "Choose Semitones Shift (`-11` to `+11`).",
      "Copy the transposed chord progression.",
    ],
    inputsAndOutputs: [
      "Inputs: Chord symbols/progression text and integer semitone shift.",
      "Outputs: Transposed chord sheet plus original-vs-new root summary.",
    ],
    limitations: [
      "Picks standard enharmonic spellings cleanly (preferring sharps/flats per chromatic table), so occasional key-signature respelling (`G#` vs `Ab`) may be preferred by orchestral readers.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "musical-scale-interval-finder": {
    slug: "musical-scale-interval-finder",
    summary:
      "Generate scale notes, whole/half step interval formulas, MIDI note numbers, and equal-temperament frequencies (`A4 = 440 Hz`) for Major, Natural Minor, Dorian, Phrygian, Lydian, Mixolydian, and Pentatonic modes.",
    whenToUse:
      "Quick music-theory cheat sheet for songwriting, synth key-tuning, or fretboard ear training.",
    steps: [
      "Pick a Root Note (`C` through `B`) and Scale / Mode.",
      "Inspect scale degrees, step pattern, MIDI note numbers, and Hz pitches.",
    ],
    inputsAndOutputs: [
      "Inputs: Root pitch class and scale/mode selector.",
      "Outputs: Scale formula readout and note-by-note frequency table.",
    ],
    limitations: [
      "Uses 12-tone Equal Temperament (`A4 = 440 Hz`) without Pythagorean or Just Intonation microtonal offsets.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "chess-elo-rating-delta": {
    slug: "chess-elo-rating-delta",
    summary:
      "Compute pre-match Elo Win Expectancy (`E_A`) and exact post-game rating deltas for Win (`+`), Draw (`=`), and Loss (`-`) using FIDE/USCF `K`-factors (`10`, `20`, or `40`).",
    whenToUse: "Check live tournament rating swings right after classical or rapid club rounds.",
    steps: [
      "Enter Player A Rating, Opponent B Rating, and K-Factor (`10`, `20`, or `40`).",
      "Inspect Win Expectancy %, Expected Score, and exact Win/Draw/Loss rating changes.",
    ],
    inputsAndOutputs: [
      "Inputs: Two Elo ratings and K-factor selector.",
      "Outputs: Expected score probability and Win/Draw/Loss Elo delta table.",
    ],
    limitations: [
      "Applies standard logistic base-400 Elo formula (`1 / (1 + 10^((Rb-Ra)/400))`)—FIDE caps rating gaps at 400 in certain classical tiebreaks and Glicko-2 systems track rating deviation separately.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "poisson-binomial-probability": {
    slug: "poisson-binomial-probability",
    summary:
      "Evaluate discrete probability mass `P(X = k)`, cumulative lower-tail `P(X <= k)`, upper-tail `P(X >= k)`, expected mean, and variance for Binomial and Poisson random variables.",
    whenToUse:
      "Verify discrete probability coursework, server queue arrival probabilities (Poisson), or pass/fail trial counts (Binomial).",
    steps: [
      "Pick Binomial or Poisson Distribution.",
      "Enter Trials `n` / Mean `lambda`, Success Prob `p` (for Binomial), and Target Successes `k`.",
      "Inspect exact PMF, CDF, survival probability, mean, and standard deviation.",
    ],
    inputsAndOutputs: [
      "Inputs: Distribution selector, parameters, and non-negative integer `k`.",
      "Outputs: `P(X=k)`, `P(X<=k)`, `P(X>k)`, Mean, and Std Dev.",
    ],
    limitations: [
      "Target `k` must be a non-negative integer (`<= n` for Binomial); extreme `n` or `lambda` inputs use log-gamma/iterative stable ratios cleanly.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "quadratic-discriminant-vertex-solver": {
    slug: "quadratic-discriminant-vertex-solver",
    summary:
      "Analyze `f(x) = a*x^2 + b*x + c` (`a != 0`) to output discriminant `Delta`, real or complex conjugate roots, parabola vertex `(h, k)`, axis of symmetry, vertex form, and concavity.",
    whenToUse:
      "Verify Algebra II parabolas, optimization max/min vertices, and complex quadratic roots instantly.",
    steps: [
      "Enter coefficients `a` (non-zero), `b`, and `c`.",
      "Inspect Discriminant, Real/Complex Roots, Vertex `(h, k)`, and Vertex Form `a(x-h)^2 + k`.",
    ],
    inputsAndOutputs: [
      "Inputs: Numeric coefficients `a, b, c`.",
      "Outputs: Roots, discriminant, vertex coordinates, and opens-up/down classification.",
    ],
    limitations: [
      "Rejects `a = 0` cleanly because linear equations have no parabola vertex (use Linear/Equation Solver for `bx + c = 0`).",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "bayes-theorem-probability": {
    slug: "bayes-theorem-probability",
    summary:
      "Compute Bayesian posterior probability `P(A|B)` (Positive Predictive Value), negative predictive check, likelihood ratio, and base-rate confusion counts from Prior `P(A)`, Sensitivity `P(B|A)`, and False Positive Rate `P(B|not A)`.",
    whenToUse:
      "Explore medical-screening base-rate paradoxes, spam-filter precision, and conditional probability problems intuitively.",
    steps: [
      "Enter Prior `P(A)` (%), True Positive Rate `P(B|A)` (%), and False Positive Rate `P(B|¬A)` (%).",
      "Inspect Posterior `P(A|B)`, False Discovery Rate, and an illustrative 10,000-subject natural-frequency table.",
    ],
    inputsAndOutputs: [
      "Inputs: Three percentage probabilities (`0–100%`).",
      "Outputs: Posterior `P(A|B)` %, Positive/Negative Likelihood metrics, and 10,000-case contingency table.",
    ],
    limitations: [
      "Pure conditional probability identity—informational illustration only, never interpret simulated screening numbers as personal clinical diagnostics.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
  "monte-carlo-pi-estimator": {
    slug: "monte-carlo-pi-estimator",
    summary:
      "Run repeatable seeded deterministic pseudo-random `(x, y)` dart simulations inside a unit quarter-circle (`100` to `200,000` throws) to observe `1/sqrt(N)` Monte Carlo convergence toward `pi`.",
    whenToUse:
      "Demonstrate stochastic convergence, PRNG reproducibility, and error scaling visually in statistics or CS classes.",
    steps: [
      "Set Dart Throws `N` (`100–200,000`) and PRNG Seed.",
      "Inspect hits inside quarter-circle, estimated `pi`, absolute error vs `Math.PI`, and checkpoint convergence table.",
    ],
    inputsAndOutputs: [
      "Inputs: Throw count `N` and integer PRNG seed.",
      "Outputs: Estimated `pi`, error delta, and logarithmic convergence checkpoints.",
    ],
    limitations: [
      "Uses deterministic Mulberry32 PRNG so changing the seed lets you compare independent runs cleanly while matching seeds reproduce identical trials.",
    ],
    privacyNote: SCIENCE_PRIVACY,
  },
};
