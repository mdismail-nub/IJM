import type { LucideIcon } from "lucide-react";

export type CategorySlug =
  "file-tools" | "data-tools" | "business-tools" | "developer-tools" | "student-tools";

export type ToolImplementationStatus =
  "planned" | "in-progress" | "implemented" | "tested" | "blocked";

export type ToolRelease =
  "core" | "release-1" | "release-2" | "release-3" | "release-4" | "release-5";

export type ToolFamily =
  | "core-file"
  | "core-data"
  | "core-business"
  | "core-dev"
  | "core-student"
  | "release-1"
  | "release-2"
  | "release-3"
  | "bold-text"
  | "text-extra"
  | "data-extra"
  | "unit-extra"
  | "file-extra"
  | "image-audio-extra"
  | "business-extra"
  | "dev-extra"
  | "student-extra";

export interface Tool {
  slug: string;
  name: string;
  desc: string;
  categorySlug: CategorySlug;
  categoryLabel: string;
  subcategory: string;
  tag?: string;
  icon: LucideIcon;
  keywords: string[];
  inputTypes: string[];
  outputTypes: string[];
  capabilities: string[];
  featured?: boolean;
  family: ToolFamily;
  status: ToolImplementationStatus;
  release: ToolRelease;
}

export interface Category {
  slug: CategorySlug;
  label: string;
  title: string;
  tagline: string;
  intro: string;
  icon: LucideIcon;
  tone: "primary" | "ink" | "muted" | "card" | "data";
  tools: Tool[];
}
