import type { CategorySlug } from "../catalog/types";

export type EngineFieldType =
  "text" | "textarea" | "number" | "select" | "checkbox" | "range" | "color" | "date";

export interface EngineFieldOption {
  label: string;
  value: string;
}

export interface EngineFieldSpec {
  key: string;
  label: string;
  type: EngineFieldType;
  defaultValue: string | number | boolean;
  placeholder?: string;
  helpText?: string;
  min?: number;
  max?: number;
  step?: number;
  rows?: number;
  options?: EngineFieldOption[];
  accept?: string;
}

export interface EngineMetricCard {
  label: string;
  value: string;
  tone?: "default" | "accent" | "warn";
}

export interface EngineTableOutput {
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface EngineSwatchOutput {
  label: string;
  hex: string;
  sublabel?: string;
}

export interface EngineDownloadOutput {
  filename: string;
  mimeType: string;
  content: string | Uint8Array;
  label?: string;
}

export interface EngineRunResult {
  ok: boolean;
  summary?: string;
  error?: string;
  warnings?: string[];
  metrics?: EngineMetricCard[];
  outputText?: string;
  outputLabel?: string;
  secondaryText?: string;
  secondaryLabel?: string;
  table?: EngineTableOutput;
  swatches?: EngineSwatchOutput[];
  previewSvg?: string;
  steps?: string[];
  download?: EngineDownloadOutput;
}

export type EngineValues = Record<string, string | number | boolean>;

export interface EngineFileInput {
  name: string;
  size: number;
  type: string;
  bytes: Uint8Array;
  text?: string;
}

export interface EngineToolSpec {
  slug: string;
  family: string;
  categorySlug: CategorySlug;
  subcategory: string;
  name: string;
  desc: string;
  keywords: string[];
  inputTypes: string[];
  outputTypes: string[];
  capabilities: string[];
  acceptFiles?: string;
  allowMultipleFiles?: boolean;
  filePrompt?: string;
  fields: EngineFieldSpec[];
  sampleLabel?: string;
  sampleValues?: EngineValues;
  run: (
    values: EngineValues,
    files?: EngineFileInput[],
  ) => EngineRunResult | Promise<EngineRunResult>;
}

export function getStringVal(values: EngineValues, key: string, fallback = ""): string {
  const v = values[key];
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return fallback;
}

export function getNumberVal(values: EngineValues, key: string, fallback = 0): number {
  const v = values[key];
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;
  if (typeof v === "string") {
    const parsed = Number(v.trim());
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

export function getBoolVal(values: EngineValues, key: string, fallback = false): boolean {
  const v = values[key];
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return v === "true" || v === "1";
  return fallback;
}

export function defaultValuesForSpec(spec: EngineToolSpec): EngineValues {
  const out: EngineValues = {};
  for (const field of spec.fields) {
    out[field.key] = field.defaultValue;
  }
  return out;
}
