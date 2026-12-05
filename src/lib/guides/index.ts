import { BUSINESS_EXTRA_GUIDES_A } from "./business-extra-guides-a";
import { BUSINESS_EXTRA_GUIDES_B } from "./business-extra-guides-b";
import { CORE_BIZ_DEV_STUDENT_GUIDES } from "./core-biz-dev-student-guides";
import { CORE_FILE_DATA_GUIDES } from "./core-file-data-guides";
import { DATA_EXTRA_GUIDES } from "./data-extra-guides";
import { DESIGN_SEO_GUIDES } from "./design-seo-guides";
import { DEV_EXTRA_GUIDES_A } from "./dev-extra-guides-a";
import { DEV_EXTRA_GUIDES_B } from "./dev-extra-guides-b";
import { FILE_PDF_EXTRA_GUIDES } from "./file-pdf-extra-guides";
import { MEDIA_EXTRA_GUIDES } from "./media-extra-guides";
import { STEM_SCIENCE_GUIDES } from "./stem-science-guides";
import { STEM_STUDY_MATH_GUIDES } from "./stem-study-math-guides";
import { TEXT_UNIT_GUIDES } from "./text-unit-guides";
import type { ToolGuide, ToolGuideMap } from "./types";

export type {
  ToolGuide,
  ToolGuideExample,
  ToolGuideFaq,
  ToolGuideMap,
  ToolGuideSection,
} from "./types";

export const TOOL_GUIDES: ToolGuideMap = {
  ...CORE_FILE_DATA_GUIDES,
  ...CORE_BIZ_DEV_STUDENT_GUIDES,
  ...TEXT_UNIT_GUIDES,
  ...DATA_EXTRA_GUIDES,
  ...FILE_PDF_EXTRA_GUIDES,
  ...MEDIA_EXTRA_GUIDES,
  ...BUSINESS_EXTRA_GUIDES_A,
  ...BUSINESS_EXTRA_GUIDES_B,
  ...DEV_EXTRA_GUIDES_A,
  ...DEV_EXTRA_GUIDES_B,
  ...DESIGN_SEO_GUIDES,
  ...STEM_STUDY_MATH_GUIDES,
  ...STEM_SCIENCE_GUIDES,
};

export const TOOL_GUIDE_SLUGS = new Set(Object.keys(TOOL_GUIDES));

export function getToolGuide(slug: string): ToolGuide | undefined {
  const guide = TOOL_GUIDES[slug];
  if (!guide || guide.slug !== slug) return undefined;
  return guide;
}

export interface GuideAuditReport {
  missingSlugs: string[];
  extraSlugs: string[];
  mismatchedSlugs: string[];
  duplicateSummaries: string[][];
  duplicateWhenToUse: string[][];
  duplicateStepSequences: string[][];
  duplicateFaqAnswers: string[][];
  weakEntries: { slug: string; reason: string }[];
}

export function auditToolGuides(activeSlugs: string[]): GuideAuditReport {
  const activeSet = new Set(activeSlugs);
  const missingSlugs = activeSlugs.filter((slug) => !TOOL_GUIDES[slug]);
  const extraSlugs = Object.keys(TOOL_GUIDES).filter((slug) => !activeSet.has(slug));
  const mismatchedSlugs: string[] = [];
  const weakEntries: { slug: string; reason: string }[] = [];

  const summaryMap = new Map<string, string[]>();
  const whenMap = new Map<string, string[]>();
  const stepsMap = new Map<string, string[]>();
  const faqAnswerMap = new Map<string, string[]>();

  for (const [key, guide] of Object.entries(TOOL_GUIDES)) {
    if (guide.slug !== key) {
      mismatchedSlugs.push(key);
    }

    const summaryNorm = guide.summary.trim().toLowerCase();
    const whenNorm = guide.whenToUse.trim().toLowerCase();
    const stepsNorm = guide.steps.map((s) => s.trim().toLowerCase()).join(" | ");

    summaryMap.set(summaryNorm, [...(summaryMap.get(summaryNorm) ?? []), key]);
    whenMap.set(whenNorm, [...(whenMap.get(whenNorm) ?? []), key]);
    stepsMap.set(stepsNorm, [...(stepsMap.get(stepsNorm) ?? []), key]);

    if (guide.summary.trim().length < 40) {
      weakEntries.push({ slug: key, reason: "summary too short (<40 chars)" });
    }
    if (guide.whenToUse.trim().length < 25) {
      weakEntries.push({ slug: key, reason: "whenToUse too short (<25 chars)" });
    }
    if (guide.steps.length < 2) {
      weakEntries.push({ slug: key, reason: "fewer than 2 steps" });
    }
    if (guide.inputsAndOutputs.length < 2) {
      weakEntries.push({ slug: key, reason: "fewer than 2 inputsAndOutputs bullets" });
    }
    if (guide.limitations.length < 1) {
      weakEntries.push({ slug: key, reason: "missing limitations note" });
    }
    if (guide.privacyNote.trim().length < 30) {
      weakEntries.push({ slug: key, reason: "missing or short privacyNote" });
    }

    const fullText = [
      guide.summary,
      guide.whenToUse,
      ...guide.steps,
      ...guide.inputsAndOutputs,
      ...guide.limitations,
      guide.privacyNote,
      ...(guide.faqs ?? []).flatMap((f) => [f.question, f.answer]),
    ]
      .join(" ")
      .toLowerCase();

    if (
      /guarantee\s+adsense|adsense\s+approval|coming\s+soon|lorem\s+ipsum\s+placeholder|\btbd\b|\bfixme\b/.test(
        fullText,
      )
    ) {
      weakEntries.push({ slug: key, reason: "contains banned overclaim or placeholder text" });
    }

    for (const faq of guide.faqs ?? []) {
      const ansNorm = faq.answer.trim().toLowerCase();
      faqAnswerMap.set(ansNorm, [...(faqAnswerMap.get(ansNorm) ?? []), key]);
    }
  }

  return {
    missingSlugs,
    extraSlugs,
    mismatchedSlugs,
    duplicateSummaries: [...summaryMap.values()].filter((g) => g.length > 1),
    duplicateWhenToUse: [...whenMap.values()].filter((g) => g.length > 1),
    duplicateStepSequences: [...stepsMap.values()].filter((g) => g.length > 1),
    duplicateFaqAnswers: [...faqAnswerMap.values()].filter((g) => g.length > 1),
    weakEntries,
  };
}
