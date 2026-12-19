import { getToolGuide } from "./guides";
import { buildCanonicalUrl } from "./site-url";
import {
  type CategorySlug,
  getCategory,
  getImplementedTools,
  getToolBySlug,
  type Tool,
} from "./tools";

const SCHEMA_CATEGORY_MAP: Record<CategorySlug, string> = {
  "file-tools": "UtilitiesApplication",
  "data-tools": "UtilitiesApplication",
  "business-tools": "BusinessApplication",
  "developer-tools": "DeveloperApplication",
  "student-tools": "EducationalApplication",
};

export function trimAtWordBoundary(text: string, maxLength: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const slice = clean.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const base = lastSpace > maxLength * 0.55 ? slice.slice(0, lastSpace) : slice;
  return `${base.replace(/[.,;:\-–—\s]+$/, "")}.`;
}

export function buildToolSeoTitle(tool: Tool): string {
  const withSubcategory = tool.subcategory
    ? `${tool.name} — Free Online ${tool.subcategory} | IJM Tools`
    : `${tool.name} — Free Browser Tool | IJM Tools`;
  if (withSubcategory.length <= 70) return withSubcategory;
  const concise = `${tool.name} — Free Browser Tool | IJM Tools`;
  if (concise.length <= 70) return concise;
  return `${tool.name} | IJM Tools`;
}

export function buildToolSeoDescription(tool: Tool): string {
  const baseDesc = tool.desc.trim().replace(/\.+$/, "");
  const full = `${baseDesc}. Runs locally in your browser with no file uploads.`;
  if (full.length <= 160) return full;
  const shorter = `${baseDesc}. Processed locally in your browser.`;
  if (shorter.length <= 160) return shorter;
  return trimAtWordBoundary(full, 160);
}

export function buildToolSeoHead(toolSlug: string) {
  const tool = getToolBySlug(toolSlug);
  const guide = tool ? getToolGuide(tool.slug) : undefined;
  const totalCount = getImplementedTools().length;
  const canonicalUrl = buildCanonicalUrl(`/tools/${toolSlug}`);

  if (!tool) {
    // Unknown slugs are real 404s (the route loader throws notFound), so this
    // head intentionally carries no self-canonical and no og:url: an error
    // page must not claim the bad URL as its own canonical address.
    const title = "Tool Not Found | IJM Tools";
    const description = `Browse ${totalCount} browser-first online tools for files, text, data, business, students, and developers.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "robots", content: "noindex, follow" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [],
    };
  }

  const category = getCategory(tool.categorySlug);
  const title = buildToolSeoTitle(tool);
  const description = buildToolSeoDescription(tool);

  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebApplication",
      name: tool.name,
      url: canonicalUrl,
      description,
      applicationCategory: SCHEMA_CATEGORY_MAP[tool.categorySlug],
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript enabled in a modern browser",
      isAccessibleForFree: true,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: buildCanonicalUrl("/"),
        },
        {
          "@type": "ListItem",
          position: 2,
          name: category.label,
          item: buildCanonicalUrl(`/${category.slug}`),
        },
        {
          "@type": "ListItem",
          position: 3,
          name: tool.name,
          item: canonicalUrl,
        },
      ],
    },
  ];

  if (guide?.faqs && guide.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: guide.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  const schemaJson = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replace(/</g, "\\u003c");

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
    scripts: [
      {
        type: "application/ld+json",
        children: schemaJson,
      },
    ],
  };
}
