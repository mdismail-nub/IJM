import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ToolShell } from "@/components/tool-shell";
import { getToolGuide, TOOL_GUIDES, auditToolGuides } from "@/lib/guides";
import { hasVerifiedToolGuide, VERIFIED_GUIDE_SLUGS } from "@/lib/guides/verified-slugs";
import { buildCanonicalUrl } from "@/lib/site-url";
import { getImplementedTools, getToolBySlug } from "@/lib/tools";
import { buildToolSeoDescription, buildToolSeoHead, buildToolSeoTitle } from "@/lib/tool-seo";

afterEach(() => {
  cleanup();
});

async function renderToolShellInRouter(slug: string) {
  const tool = getToolBySlug(slug);
  const guide = getToolGuide(slug);
  if (!tool || !guide) {
    throw new Error(`Missing tool or guide for ${slug}`);
  }

  const rootRoute = createRootRoute({
    component: () => <Outlet />,
  });

  const toolRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/tools/$toolSlug",
    component: () => (
      <ToolShell tool={tool} guide={guide}>
        <div data-testid="tool-workspace-anchor">Workspace for {tool.name}</div>
      </ToolShell>
    ),
  });

  const fallbackRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$",
    component: () => null,
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([toolRoute, fallbackRoute]),
    history: createMemoryHistory({
      initialEntries: [`/tools/${slug}`],
    }),
  });

  await router.load();

  return render(<RouterProvider router={router} />);
}

describe("Tool Guides Completeness, SEO & Shell Rendering", () => {
  it("covers all 549 active tools with zero duplicates, zero mismatches, and zero weak entries", () => {
    const activeTools = getImplementedTools();
    expect(activeTools).toHaveLength(549);

    const activeSlugs = activeTools.map((t) => t.slug);
    const report = auditToolGuides(activeSlugs);

    expect(report.missingSlugs).toEqual([]);
    expect(report.extraSlugs).toEqual([]);
    expect(report.mismatchedSlugs).toEqual([]);
    expect(report.duplicateSummaries).toEqual([]);
    expect(report.duplicateWhenToUse).toEqual([]);
    expect(report.duplicateStepSequences).toEqual([]);
    expect(report.duplicateFaqAnswers).toEqual([]);
    expect(report.weakEntries).toEqual([]);

    expect(VERIFIED_GUIDE_SLUGS.size).toBe(549);
    expect(Object.keys(TOOL_GUIDES)).toHaveLength(549);
    for (const slug of activeSlugs) {
      expect(hasVerifiedToolGuide(slug)).toBe(true);
      expect(getToolGuide(slug)?.slug).toBe(slug);
    }
    expect(hasVerifiedToolGuide("nonexistent-tool-slug")).toBe(false);
    expect(getToolGuide("nonexistent-tool-slug")).toBeUndefined();
  });

  it("builds unique per-tool SEO titles, descriptions, canonical links, and factual JSON-LD", () => {
    const samples = [
      "tax-calculator",
      "merge-pdfs",
      "invoice-generator",
      "markdown-editor",
      "scientific-calculator",
      "aes-gcm-encrypt-decrypt",
      "molar-mass-formula-calculator",
      "cron-builder",
      "chmod-calculator",
      "http-status-lookup",
    ];

    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();

    for (const slug of samples) {
      const tool = getToolBySlug(slug)!;
      const guide = getToolGuide(slug)!;
      const title = buildToolSeoTitle(tool);
      const description = buildToolSeoDescription(tool);

      expect(title.length).toBeLessThanOrEqual(70);
      expect(description.length).toBeGreaterThanOrEqual(60);
      expect(description.length).toBeLessThanOrEqual(160);
      expect(seenTitles.has(title)).toBe(false);
      expect(seenDescriptions.has(description)).toBe(false);
      seenTitles.add(title);
      seenDescriptions.add(description);

      const head = buildToolSeoHead(slug);
      expect(head.links).toEqual([{ rel: "canonical", href: buildCanonicalUrl(`/tools/${slug}`) }]);
      expect(head.scripts).toHaveLength(1);

      const ldJson = JSON.parse(head.scripts![0].children);
      expect(ldJson["@context"]).toBe("https://schema.org");
      const graphTypes = (ldJson["@graph"] as { "@type": string }[]).map((item) => item["@type"]);
      expect(graphTypes).toContain("WebApplication");
      expect(graphTypes).toContain("BreadcrumbList");

      if (guide.faqs && guide.faqs.length > 0) {
        expect(graphTypes).toContain("FAQPage");
      } else {
        expect(graphTypes).not.toContain("FAQPage");
      }

      const webApp = (ldJson["@graph"] as Record<string, unknown>[]).find(
        (item) => item["@type"] === "WebApplication",
      );
      expect(webApp?.aggregateRating).toBeUndefined();
      expect(webApp?.review).toBeUndefined();
    }

    const notFoundHead = buildToolSeoHead("unknown-tool-123");
    expect(notFoundHead.meta).toEqual(
      expect.arrayContaining([{ name: "robots", content: "noindex, follow" }]),
    );
    expect(notFoundHead.scripts).toBeUndefined();
  });

  it("renders workspace first, then clearly separated ToolGuideSection, then Related Tools", async () => {
    const slugsToCheck = [
      "tax-calculator",
      "merge-pdfs",
      "invoice-generator",
      "markdown-editor",
      "scientific-calculator",
      "aes-gcm-encrypt-decrypt",
    ];

    for (const slug of slugsToCheck) {
      const tool = getToolBySlug(slug)!;
      await renderToolShellInRouter(slug);

      const workspace = screen.getByTestId("tool-workspace-anchor");
      const guideSection = screen.getByTestId("tool-guide-section");
      const relatedHeading = screen.getByRole("heading", { name: "Related Tools" });

      expect(
        workspace.compareDocumentPosition(guideSection) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(
        guideSection.compareDocumentPosition(relatedHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();

      expect(screen.getByRole("heading", { name: `About ${tool.name}` })).toBeVisible();
      expect(screen.getByRole("heading", { name: "When to use this tool" })).toBeVisible();
      expect(screen.getByRole("heading", { name: `How to use ${tool.name}` })).toBeVisible();
      expect(
        screen.getByRole("heading", { name: "Supported inputs, options, and outputs" }),
      ).toBeVisible();
      expect(screen.getByRole("heading", { name: "Accuracy notes and limitations" })).toBeVisible();
      expect(screen.getByRole("heading", { name: "Privacy and browser processing" })).toBeVisible();

      const privacyLink = screen.getByRole("link", { name: "IJM Privacy Policy" });
      expect(privacyLink).toHaveAttribute("href", "/privacy");

      cleanup();
    }
  }, 15_000);
});
