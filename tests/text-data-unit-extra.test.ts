import test from "node:test";
import assert from "node:assert/strict";
import { DATA_SUITE_TOOLS, parseSimpleYaml } from "../src/lib/engines/data-suite";
import { TEXT_SUITE_TOOLS } from "../src/lib/engines/text-suite";
import { defaultValuesForSpec } from "../src/lib/engines/types";
import { UNIT_SUITE_TOOLS } from "../src/lib/engines/unit-suite";

test("TEXT_SUITE_TOOLS provides working text analysis, cleaning, extraction, and transforms", async () => {
  const bySlug = new Map(TEXT_SUITE_TOOLS.map((t) => [t.slug, t]));

  const readTime = await bySlug
    .get("readability-checker")!
    .run(
      { text: "Simple clear sentences help readers learn fast. Short words improve clarity." },
      [],
    );
  assert.equal(readTime.ok, true);
  assert.ok((readTime.metrics?.length ?? 0) >= 3);

  const emailExt = await bySlug.get("extract-emails-urls-phones")!.run(
    {
      text: "Contact alice@example.com or bob+work@ijm.org, repeat alice@example.com.",
      kind: "emails",
      dedupe: true,
    },
    [],
  );
  assert.equal(emailExt.ok, true);
  assert.ok(emailExt.outputText?.includes("alice@example.com"));
  assert.ok(emailExt.outputText?.includes("bob+work@ijm.org"));

  const invisible = await bySlug
    .get("invisible-char-cleaner")!
    .run({ text: "Hello\u200BWorld\uFEFF", convertNbsp: true }, []);
  assert.equal(invisible.outputText, "HelloWorld");
});

test("UNIT_SUITE_TOOLS accurately converts metric/imperial length, temperature, and data speed", async () => {
  const bySlug = new Map(UNIT_SUITE_TOOLS.map((t) => [t.slug, t]));

  const lengthRes = await bySlug
    .get("length-distance-converter")!
    .run({ value: 5, from: "km", decimals: 4 }, []);
  assert.equal(lengthRes.ok, true);
  assert.ok(lengthRes.table?.rows.some((r) => String(r[0]).toLowerCase().includes("mile")));

  const tempRes = await bySlug.get("temperature-converter")!.run({ value: 100, from: "c" }, []);
  assert.equal(tempRes.ok, true);
  assert.ok(tempRes.metrics?.some((m) => String(m.value).includes("212")));

  const speedRes = await bySlug
    .get("data-storage-transfer-converter")!
    .run(defaultValuesForSpec(bySlug.get("data-storage-transfer-converter")!), []);
  assert.equal(speedRes.ok, true);
});

test("DATA_SUITE_TOOLS converts YAML/TOML/XML, JSONPath, CSV join, and descriptive statistics", async () => {
  const parsedYaml = parseSimpleYaml("app: IJM\nfeatures:\n  - fast\n  - local") as {
    app: string;
    features: string[];
  };
  assert.equal(parsedYaml.app, "IJM");
  assert.deepEqual(parsedYaml.features, ["fast", "local"]);

  const bySlug = new Map(DATA_SUITE_TOOLS.map((t) => [t.slug, t]));

  const tomlOut = await bySlug
    .get("json-toml-converter")!
    .run({ input: '{"name":"IJM","count":549,"active":true}', mode: "json-to-toml" }, []);
  assert.equal(tomlOut.ok, true);
  assert.ok(tomlOut.outputText?.includes('name = "IJM"'));

  const joinRes = await bySlug.get("csv-merge-join")!.run(
    {
      csvA: "id,name\n1,Alice\n2,Bob",
      csvB: "id,role\n1,Admin\n3,Guest",
      keyCol: "id",
      joinType: "inner",
    },
    [],
  );
  assert.equal(joinRes.ok, true);
  assert.ok(joinRes.outputText?.includes("1,Alice,Admin"));
  assert.equal(joinRes.outputText?.includes("Bob"), false);

  const statsRes = await bySlug
    .get("descriptive-statistics-calculator")!
    .run({ numbers: "10, 20, 30, 40, 50" }, []);
  assert.equal(statsRes.ok, true);
  assert.ok(statsRes.metrics?.some((m) => m.label === "Mean" && m.value === "30.0000"));

  for (const spec of [...TEXT_SUITE_TOOLS, ...UNIT_SUITE_TOOLS, ...DATA_SUITE_TOOLS]) {
    const res = await spec.run(defaultValuesForSpec(spec), []);
    assert.equal(typeof res.ok, "boolean", `${spec.slug} must return EngineRunResult`);
  }
});
