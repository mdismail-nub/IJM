import {
  AlignLeft,
  ArrowDownAZ,
  ArrowLeftRight,
  Atom,
  AudioLines,
  Award,
  BadgeDollarSign,
  BarChart3,
  Binary,
  BookOpen,
  Braces,
  Calculator,
  CalendarClock,
  CalendarDays,
  CaseSensitive,
  Clock,
  Code2,
  Columns3,
  Compass,
  CopyX,
  DatabaseZap,
  FileArchive,
  FileCode2,
  Files,
  FileSignature,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  FlaskConical,
  GitCompare,
  Globe,
  GraduationCap,
  Hash,
  ImageDown,
  Images,
  KeyRound,
  Landmark,
  Layers,
  Link2,
  ListChecks,
  LockKeyhole,
  Maximize2,
  Merge,
  Minimize2,
  Music,
  Network,
  Palette,
  Percent,
  QrCode,
  ReceiptText,
  Regex,
  Replace,
  RotateCw,
  Ruler,
  Scissors,
  SearchCode,
  ShieldCheck,
  ShieldQuestion,
  Sigma,
  Sparkles,
  SquareTerminal,
  Tags,
  Timer,
  TrendingUp,
  Type,
  Video,
  WrapText,
  type LucideIcon,
} from "lucide-react";
import type { CategorySlug, Tool, ToolFamily } from "./types";

export const CATEGORY_ICONS = {
  Files,
  DatabaseZap,
  ReceiptText,
  SquareTerminal,
  GraduationCap,
} as const;

export function pickEngineIcon(
  subcategory: string,
  family: ToolFamily,
  keywords: string[],
): LucideIcon {
  const joined = `${subcategory} ${keywords.join(" ")}`.toLowerCase();
  if (family === "bold-text") return Type;
  if (
    joined.includes("audio") ||
    joined.includes("wav") ||
    joined.includes("bpm") ||
    joined.includes("chord") ||
    joined.includes("scale") ||
    joined.includes("music")
  ) {
    return joined.includes("chord") || joined.includes("scale") ? Music : AudioLines;
  }
  if (joined.includes("video") || joined.includes("subtitle") || joined.includes("srt"))
    return Video;
  if (joined.includes("pdf")) return FileText;
  if (joined.includes("zip") || joined.includes("gzip") || joined.includes("archive"))
    return FileArchive;
  if (
    joined.includes("image") ||
    joined.includes("svg") ||
    joined.includes("ico") ||
    joined.includes("pixel")
  )
    return Images;
  if (
    joined.includes("color") ||
    joined.includes("wcag") ||
    joined.includes("oklch") ||
    joined.includes("cmyk")
  )
    return Palette;
  if (joined.includes("qr") || joined.includes("barcode")) return QrCode;
  if (
    joined.includes("css") ||
    joined.includes("flexbox") ||
    joined.includes("grid") ||
    joined.includes("gradient")
  )
    return Layers;
  if (
    joined.includes("seo") ||
    joined.includes("schema") ||
    joined.includes("og") ||
    joined.includes("hreflang") ||
    joined.includes("utm")
  )
    return Globe;
  if (
    joined.includes("aes") ||
    joined.includes("hmac") ||
    joined.includes("totp") ||
    joined.includes("password") ||
    joined.includes("entropy")
  )
    return ShieldCheck;
  if (
    joined.includes("cidr") ||
    joined.includes("ipv") ||
    joined.includes("dns") ||
    joined.includes("http") ||
    joined.includes("webhook") ||
    joined.includes("websocket")
  )
    return Network;
  if (
    joined.includes("chem") ||
    joined.includes("molar") ||
    joined.includes("ph") ||
    joined.includes("gas") ||
    joined.includes("dna") ||
    joined.includes("punnett")
  )
    return FlaskConical;
  if (
    joined.includes("physics") ||
    joined.includes("ohm") ||
    joined.includes("resistor") ||
    joined.includes("photon") ||
    joined.includes("kinematics")
  )
    return Atom;
  if (
    joined.includes("stat") ||
    joined.includes("chi-square") ||
    joined.includes("bayes") ||
    joined.includes("regression") ||
    joined.includes("t-test")
  )
    return BarChart3;
  if (joined.includes("gps") || joined.includes("haversine") || joined.includes("solar"))
    return Compass;
  if (
    joined.includes("study") ||
    joined.includes("cornell") ||
    joined.includes("flashcard") ||
    joined.includes("thesis") ||
    joined.includes("gpa") ||
    joined.includes("attendance")
  )
    return BookOpen;
  if (
    joined.includes("unit") ||
    joined.includes("length") ||
    joined.includes("weight") ||
    joined.includes("pace") ||
    joined.includes("recipe") ||
    joined.includes("ppi")
  )
    return Ruler;
  if (
    joined.includes("csv") ||
    joined.includes("tsv") ||
    joined.includes("json") ||
    joined.includes("yaml") ||
    joined.includes("toml") ||
    joined.includes("xml")
  )
    return Braces;
  if (
    joined.includes("sql") ||
    joined.includes("matrix") ||
    joined.includes("integral") ||
    joined.includes("derivative") ||
    joined.includes("polynomial")
  )
    return Sigma;
  if (
    joined.includes("invoice") ||
    joined.includes("margin") ||
    joined.includes("roi") ||
    joined.includes("loan") ||
    joined.includes("payroll") ||
    joined.includes("tax")
  )
    return BadgeDollarSign;
  if (
    joined.includes("text") ||
    joined.includes("word") ||
    joined.includes("readability") ||
    joined.includes("nato") ||
    joined.includes("morse")
  )
    return AlignLeft;
  if (
    joined.includes("code") ||
    joined.includes("regex") ||
    joined.includes("docker") ||
    joined.includes("git")
  )
    return Code2;
  return Calculator;
}

export type CompactEngineToolRow = [
  slug: string,
  name: string,
  desc: string,
  subcategory: string,
  family: ToolFamily,
  keywords: string[],
  inputTypes: string[],
  outputTypes: string[],
  capabilities: string[],
];

export function hydrateEngineCatalog(
  categorySlug: CategorySlug,
  categoryLabel: string,
  rows: CompactEngineToolRow[],
): Tool[] {
  return rows.map(
    ([slug, name, desc, subcategory, family, keywords, inputTypes, outputTypes, capabilities]) => ({
      slug,
      name,
      desc,
      categorySlug,
      categoryLabel,
      subcategory,
      family,
      icon: pickEngineIcon(subcategory, family, keywords),
      keywords,
      inputTypes,
      outputTypes,
      capabilities,
      status: "tested",
      release: "release-4",
    }),
  );
}

export {
  AlignLeft,
  ArrowDownAZ,
  ArrowLeftRight,
  Award,
  BadgeDollarSign,
  Binary,
  Braces,
  Calculator,
  CalendarClock,
  CalendarDays,
  CaseSensitive,
  Clock,
  Columns3,
  CopyX,
  DatabaseZap,
  FileCode2,
  Files,
  FileSignature,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  GitCompare,
  Globe,
  GraduationCap,
  Hash,
  ImageDown,
  Images,
  KeyRound,
  Landmark,
  Link2,
  ListChecks,
  LockKeyhole,
  Maximize2,
  Merge,
  Minimize2,
  Palette,
  Percent,
  QrCode,
  ReceiptText,
  Regex,
  Replace,
  RotateCw,
  Scissors,
  SearchCode,
  ShieldQuestion,
  Sigma,
  Sparkles,
  SquareTerminal,
  Tags,
  Timer,
  TrendingUp,
  Type,
  WrapText,
};
