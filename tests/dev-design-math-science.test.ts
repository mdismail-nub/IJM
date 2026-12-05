import test from "node:test";
import assert from "node:assert/strict";
import {
  DESIGN_SEO_SUITE_TOOLS,
  parseHexRgb,
  rgbToOklch,
  wcagContrastRatio,
} from "../src/lib/engines/design-seo-suite";
import { DEV_SUITE_TOOLS } from "../src/lib/engines/dev-suite";
import { parseChemicalFormula, SUB_MATH } from "../src/lib/engines/math-science-helpers";
import { MATH_SCIENCE_SUITE_TOOLS } from "../src/lib/engines/math-science-suite";
import { defaultValuesForSpec } from "../src/lib/engines/types";

test("DEV_SUITE_TOOLS computes Web Crypto AES-GCM, TOTP codes, and CIDR subnets accurately", async () => {
  const bySlug = new Map(DEV_SUITE_TOOLS.map((t) => [t.slug, t]));

  const cidr = await bySlug
    .get("ipv4-subnet-cidr-calculator")!
    .run({ cidr: "192.168.10.25/24" }, []);
  assert.equal(cidr.ok, true);
  assert.ok(cidr.metrics?.some((m) => m.value === "192.168.10.0/24"));
  assert.ok(cidr.metrics?.some((m) => m.value === "254"));

  const totp = await bySlug.get("totp-2fa-generator")!.run({ secret: "JBSWY3DPEHPK3PXP" }, []);
  assert.equal(totp.ok, true);
  assert.match(String(totp.metrics?.[0]?.value ?? ""), /^\d{6}$/);

  const aesEncrypt = await bySlug
    .get("aes-gcm-encrypt-decrypt")!
    .run(
      { input: "Secret Browser Payload", passphrase: "correct-horse-battery", mode: "encrypt" },
      [],
    );
  assert.equal(aesEncrypt.ok, true);
  assert.ok(aesEncrypt.outputText && aesEncrypt.outputText.length > 10);

  const aesDecrypt = await bySlug
    .get("aes-gcm-encrypt-decrypt")!
    .run(
      { input: aesEncrypt.outputText!, passphrase: "correct-horse-battery", mode: "decrypt" },
      [],
    );
  assert.equal(aesDecrypt.ok, true);
  assert.equal(aesDecrypt.outputText, "Secret Browser Payload");
});

test("DESIGN_SEO_SUITE_TOOLS enforces WCAG contrast, converts OKLCH, and generates Code-39 SVG barcodes", async () => {
  const ratio = wcagContrastRatio(parseHexRgb("#141418"), parseHexRgb("#D6F538"));
  assert.ok(ratio > 12, `IJM ink on primary lime contrast should exceed 12:1, got ${ratio}`);

  const [L, C] = rgbToOklch(214, 245, 56);
  assert.ok(L > 0.8 && C > 0.1);

  const bySlug = new Map(DESIGN_SEO_SUITE_TOOLS.map((t) => [t.slug, t]));
  const fixer = await bySlug
    .get("wcag-contrast-shade-fixer")!
    .run({ fg: "#999999", bg: "#FFFFFF", target: "4.5" }, []);
  assert.equal(fixer.ok, true);
  assert.ok((fixer.swatches?.length ?? 0) >= 1);

  const barcode = await bySlug.get("barcode-code39-svg-generator")!.run({ value: "IJM-549" }, []);
  assert.equal(barcode.ok, true);
  assert.ok(barcode.previewSvg?.includes("<svg"));
});

test("MATH_SCIENCE_SUITE_TOOLS solves 3x3 systems, integrals, 118-element chemical formulas, DNA codons, and stats", async () => {
  assert.equal(SUB_MATH, "Mathematics & Logic");

  const chem = parseChemicalFormula("CuSO4.5H2O");
  assert.equal(chem.counts["Cu"], 1);
  assert.equal(chem.counts["S"], 1);
  assert.equal(chem.counts["O"], 9);
  assert.equal(chem.counts["H"], 10);
  assert.ok(Math.abs(chem.totalMass - 249.68) < 0.5);

  const caoh2 = parseChemicalFormula("Ca(OH)2");
  assert.equal(caoh2.counts["Ca"], 1);
  assert.equal(caoh2.counts["O"], 2);
  assert.equal(caoh2.counts["H"], 2);
  assert.ok(Math.abs(caoh2.totalMass - 74.09) < 0.2);

  const bySlug = new Map(MATH_SCIENCE_SUITE_TOOLS.map((t) => [t.slug, t]));

  const sysRes = await bySlug
    .get("linear-system-3x3-gaussian")!
    .run({ eqs: "2, 1, -1, 8\n-3, -1, 2, -11\n-2, 1, 2, -3" }, []);
  assert.equal(sysRes.ok, true);
  assert.ok(sysRes.metrics?.some((m) => m.label === "x" && Number(m.value) === 2));
  assert.ok(sysRes.metrics?.some((m) => m.label === "y" && Number(m.value) === 3));
  assert.ok(sysRes.metrics?.some((m) => m.label === "z" && Number(m.value) === -1));

  const intRes = await bySlug
    .get("numerical-integration-simpson")!
    .run({ expr: "x^2", a: 0, b: 3, n: 100 }, []);
  assert.equal(intRes.ok, true);
  assert.ok(Math.abs(Number(intRes.metrics?.[0]?.value) - 9) < 1e-4);

  const dnaRes = await bySlug
    .get("dna-rna-codon-translator")!
    .run({ seq: "ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG" }, []);
  assert.equal(dnaRes.ok, true);
  assert.ok(dnaRes.outputText && dnaRes.outputText.includes("Polypeptide:"));

  for (const spec of [...DEV_SUITE_TOOLS, ...DESIGN_SEO_SUITE_TOOLS, ...MATH_SCIENCE_SUITE_TOOLS]) {
    const res = await spec.run(defaultValuesForSpec(spec), []);
    assert.equal(typeof res.ok, "boolean", `${spec.slug} must return EngineRunResult`);
  }
});
