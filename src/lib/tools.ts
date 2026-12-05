import { BUSINESS_TOOLS } from "./catalog/business-catalog";
import { DATA_TOOLS } from "./catalog/data-catalog";
import { DEV_TOOLS } from "./catalog/dev-catalog";
import { FILE_TOOLS } from "./catalog/file-catalog";
import { CATEGORY_ICONS } from "./catalog/icons";
import { STUDENT_TOOLS } from "./catalog/student-catalog";
import type { Category, CategorySlug, Tool } from "./catalog/types";
import { hasVerifiedToolGuide } from "./guides/verified-slugs";

export type {
  Category,
  CategorySlug,
  Tool,
  ToolFamily,
  ToolImplementationStatus,
  ToolRelease,
} from "./catalog/types";

const isActiveTool = (t: Tool): boolean =>
  (t.status === "implemented" || t.status === "tested") && hasVerifiedToolGuide(t.slug);

export const categories: Category[] = [
  {
    slug: "file-tools",
    label: "File Tools",
    title: "File Tools",
    icon: CATEGORY_ICONS.Files,
    tone: "muted",
    tagline: "Convert, inspect, compress & process PDFs, images, audio, and archives locally.",
    intro:
      "Work with PDFs, images, WAV audio, video frames, subtitles, checksums, and ZIP archives right in your browser. Zero uploads.",
    tools: FILE_TOOLS.filter(isActiveTool),
  },
  {
    slug: "data-tools",
    label: "Data Tools",
    title: "Data Tools",
    icon: CATEGORY_ICONS.DatabaseZap,
    tone: "data",
    tagline: "Clean spreadsheets, convert data formats, transform text & convert practical units.",
    intro:
      "Clean CSV/Excel datasets, convert JSON/YAML/TOML/XML, format bold Unicode & Markdown text, and convert global units in seconds.",
    tools: DATA_TOOLS.filter(isActiveTool),
  },
  {
    slug: "business-tools",
    label: "Business Tools",
    title: "Business Tools",
    icon: CATEGORY_ICONS.ReceiptText,
    tone: "primary",
    tagline: "Invoices, PDF paperwork, SaaS metrics, payroll, loans & financial calculators.",
    intro:
      "Create invoices, quotes, purchase orders, receipts, and run accurate margin, tax, SaaS, real-estate, A/B test, and payroll math.",
    tools: BUSINESS_TOOLS.filter(isActiveTool),
  },
  {
    slug: "developer-tools",
    label: "Developer Tools",
    title: "Developer Tools",
    icon: CATEGORY_ICONS.SquareTerminal,
    tone: "ink",
    tagline: "Format code, encrypt with Web Crypto, debug networks, build CSS & tune SEO.",
    intro:
      "Inspect JWTs, test regexes, compute AES-GCM & HMAC hashes, plan CIDR subnets, craft WCAG palettes, and generate valid SEO schemas locally.",
    tools: DEV_TOOLS.filter(isActiveTool),
  },
  {
    slug: "student-tools",
    label: "Student Tools",
    title: "Student Tools",
    icon: CATEGORY_ICONS.GraduationCap,
    tone: "card",
    tagline: "Study planners, SM-2 flashcards, math, physics, chemistry, biology & statistics.",
    intro:
      "Plan revisions, track habits, solve linear systems & calculus integrals, calculate 118-element molar masses, and analyze lab stats locally.",
    tools: STUDENT_TOOLS.filter(isActiveTool),
  },
];

export const getCategory = (slug: CategorySlug): Category => {
  const found = categories.find((c) => c.slug === slug);
  if (!found) {
    throw new Error(`Unknown category slug: ${slug}`);
  }
  return found;
};

export const getAllTools = (): Tool[] => categories.flatMap((c) => c.tools);

export const getImplementedTools = (): Tool[] => getAllTools().filter(isActiveTool);

const SLUG_INDEX = new Map<string, Tool>(getAllTools().map((t) => [t.slug, t]));

export const getToolBySlug = (slug: string): Tool | undefined => SLUG_INDEX.get(slug);

export const getFeaturedTools = (limit = 12): Tool[] => {
  const featured = getImplementedTools().filter((t) => t.featured);
  return featured.slice(0, limit);
};

export interface CapabilityFilterOption {
  id: string;
  label: string;
  count: number;
}

const CAPABILITY_LABELS: Record<string, string> = {
  pdf: "PDF",
  image: "Images",
  audio: "Audio & Video",
  csv: "CSV & Sheets",
  text: "Text & Writing",
  unit: "Unit Converters",
  data: "Data & Formats",
  finance: "Finance & SaaS",
  developer: "Code & Crypto",
  design: "Color & CSS",
  student: "Study & STEM",
  convert: "Converters",
};

export const getCapabilityFilters = (): CapabilityFilterOption[] => {
  const counts = new Map<string, number>();
  for (const t of getImplementedTools()) {
    for (const c of t.capabilities) {
      if (CAPABILITY_LABELS[c]) {
        counts.set(c, (counts.get(c) ?? 0) + 1);
      }
    }
  }
  return Object.entries(CAPABILITY_LABELS)
    .map(([id, label]) => ({ id, label, count: counts.get(id) ?? 0 }))
    .filter((item) => item.count > 0);
};

export const getSubcategoriesForCategory = (
  slug: CategorySlug,
): { name: string; count: number }[] => {
  const cat = getCategory(slug);
  const map = new Map<string, number>();
  for (const t of cat.tools) {
    const sub = t.subcategory || cat.label;
    map.set(sub, (map.get(sub) ?? 0) + 1);
  }
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
};

export const searchTools = (
  query: string,
  categoryFilter: CategorySlug | "all" = "all",
  capabilityFilter = "all",
): Tool[] => {
  const basePool =
    categoryFilter === "all"
      ? getImplementedTools()
      : (categories.find((c) => c.slug === categoryFilter)?.tools ?? []);

  const capPool =
    capabilityFilter === "all"
      ? basePool
      : basePool.filter(
          (t) =>
            t.capabilities.includes(capabilityFilter) ||
            t.inputTypes.includes(capabilityFilter) ||
            t.outputTypes.includes(capabilityFilter),
        );

  const normalized = query.trim().toLowerCase();
  if (!normalized) return capPool;

  const terms = normalized.split(/\s+/).filter(Boolean);
  const scored: { tool: Tool; score: number }[] = [];

  for (const tool of capPool) {
    const nameL = tool.name.toLowerCase();
    const slugL = tool.slug.toLowerCase();
    const descL = tool.desc.toLowerCase();
    const subL = tool.subcategory.toLowerCase();
    const kwJoined = tool.keywords.join(" ").toLowerCase();
    const ioJoined = [...tool.inputTypes, ...tool.outputTypes, ...tool.capabilities]
      .join(" ")
      .toLowerCase();
    const haystack = `${nameL} ${slugL} ${descL} ${tool.categoryLabel.toLowerCase()} ${subL} ${kwJoined} ${ioJoined}`;

    if (!terms.every((term) => haystack.includes(term))) continue;

    let score = 0;
    if (slugL === normalized || nameL === normalized) score += 200;
    else if (nameL.startsWith(normalized) || slugL.startsWith(normalized)) score += 90;
    if (nameL.includes(normalized)) score += 50;
    for (const term of terms) {
      if (nameL.includes(term)) score += 25;
      if (slugL.includes(term)) score += 16;
      if (kwJoined.includes(term)) score += 12;
      if (subL.includes(term)) score += 8;
      if (ioJoined.includes(term)) score += 6;
      if (descL.includes(term)) score += 4;
    }
    if (tool.featured) score += 3;
    scored.push({ tool, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
    .map((s) => s.tool);
};

export const getRelatedTools = (tool: Tool, limit = 6): Tool[] => {
  const pool = getImplementedTools().filter((t) => t.slug !== tool.slug);
  const inSet = new Set(tool.inputTypes);
  const outSet = new Set(tool.outputTypes);
  const capSet = new Set(tool.capabilities);

  const ranked = pool
    .map((candidate) => {
      let score = 0;
      if (candidate.categorySlug === tool.categorySlug) score += 8;
      if (candidate.subcategory === tool.subcategory) score += 12;
      for (const i of candidate.inputTypes) if (inSet.has(i)) score += 6;
      for (const o of candidate.outputTypes) if (outSet.has(o)) score += 5;
      for (const c of candidate.capabilities) if (capSet.has(c)) score += 4;
      return { candidate, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.name.localeCompare(b.candidate.name));

  return ranked.slice(0, limit).map((r) => r.candidate);
};
