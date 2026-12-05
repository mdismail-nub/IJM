import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SmartImageRecommender } from "@/components/smart-image-recommender";
import { BoldTextWorkspace } from "@/components/tools/bold-text-workspace";
import { BusinessToolWorkspace } from "@/components/tools/business-tools-workspace";
import { DataToolWorkspace } from "@/components/tools/data-tools-workspace";
import { DeveloperToolWorkspace } from "@/components/tools/developer-tools-workspace";
import { BusinessExtraWorkspace } from "@/components/tools/family-workspaces/business-extra-workspace";
import { DataExtraWorkspace } from "@/components/tools/family-workspaces/data-extra-workspace";
import { DevExtraWorkspace } from "@/components/tools/family-workspaces/dev-extra-workspace";
import { FileExtraWorkspace } from "@/components/tools/family-workspaces/file-extra-workspace";
import { StudentExtraWorkspace } from "@/components/tools/family-workspaces/student-extra-workspace";
import { TextExtraWorkspace } from "@/components/tools/family-workspaces/text-extra-workspace";
import { FileToolWorkspace } from "@/components/tools/file-tools-workspace";
import {
  isRelease1ToolSlug,
  Release1ToolWorkspace,
} from "@/components/tools/release1-tools-workspace";
import {
  isRelease2ToolSlug,
  Release2ToolWorkspace,
} from "@/components/tools/release2-tools-workspace";
import {
  isRelease3ToolSlug,
  Release3ToolWorkspace,
} from "@/components/tools/release3-tools-workspace";
import { StudentToolWorkspace } from "@/components/tools/student-tools-workspace";
import {
  clearFavoriteTools,
  clearRecentTools,
  formatBytes,
  getFavoriteToolSlugs,
  getRecentToolSlugs,
  isFavoriteTool,
  recordRecentTool,
  toggleFavoriteTool,
  validateFile,
} from "@/lib/file-utils";
import { categories, getImplementedTools, getToolBySlug, searchTools } from "@/lib/tools";
import { routeTree } from "@/routeTree.gen";

describe("App routing, Foundation & 549-Tool Registry QA", () => {
  it("matches all core platform routes, /workflows, and all 549 individual tool routes", () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
    });

    const corePaths = [
      "/",
      "/tools",
      "/workflows",
      "/about",
      "/privacy",
      "/file-tools",
      "/data-tools",
      "/business-tools",
      "/developer-tools",
      "/student-tools",
    ];

    const toolPaths = getImplementedTools().map((t) => `/tools/${t.slug}`);

    for (const path of [...corePaths, ...toolPaths]) {
      const matches = router.matchRoutes(path);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    }
  });

  it("registers >= 500 distinct tools across 5 categories and supports ranked keyword search", () => {
    expect(categories).toHaveLength(5);
    const all = getImplementedTools();
    expect(all.length).toBeGreaterThanOrEqual(500);
    expect(getToolBySlug("bold-text-generator")?.categorySlug).toBe("data-tools");
    expect(getToolBySlug("molar-mass-formula-calculator")?.categorySlug).toBe("student-tools");
    expect(getToolBySlug("wcag-contrast-shade-fixer")?.categorySlug).toBe("developer-tools");
    expect(getToolBySlug("aes-gcm-encrypt-decrypt")?.categorySlug).toBe("developer-tools");
    expect(getToolBySlug("npv-irr-calculator")?.categorySlug).toBe("business-tools");
    expect(getToolBySlug("zip-archive-creator")?.categorySlug).toBe("file-tools");
    expect(searchTools("bold")[0]?.slug).toBe("bold-text-generator");
    expect(searchTools("nonexistent-tool-xyz")).toHaveLength(0);
  });

  it("renders baseline workspaces and representative workspaces across all 15 tool families cleanly", () => {
    const samples = [
      "merge-pdfs",
      "csv-cleaner",
      "invoice-generator",
      "json-formatter",
      "examsprint-planner",
      "word-counter",
      "sign-pdf",
      "equation-solver",
      "bold-text-generator",
      "readability-checker",
      "length-distance-converter",
      "json-toml-converter",
      "text-to-pdf",
      "bpm-metronome-click-track",
      "npv-irr-calculator",
      "aes-gcm-encrypt-decrypt",
      "wcag-contrast-shade-fixer",
      "barcode-code39-svg-generator",
      "molar-mass-formula-calculator",
      "typing-speed-wpm-accuracy",
    ];

    for (const slug of samples) {
      const tool = getToolBySlug(slug);
      expect(tool).toBeDefined();
      const family = tool!.family;
      let element = null;

      if (family === "bold-text") element = <BoldTextWorkspace />;
      else if (family === "text-extra") element = <TextExtraWorkspace toolSlug={slug} />;
      else if (family === "data-extra" || family === "unit-extra")
        element = <DataExtraWorkspace toolSlug={slug} />;
      else if (family === "file-extra" || family === "image-audio-extra")
        element = <FileExtraWorkspace toolSlug={slug} />;
      else if (family === "business-extra") element = <BusinessExtraWorkspace toolSlug={slug} />;
      else if (family === "dev-extra" || family === "design-seo-extra")
        element = <DevExtraWorkspace toolSlug={slug} />;
      else if (family === "student-extra") element = <StudentExtraWorkspace toolSlug={slug} />;
      else if (isRelease1ToolSlug(slug)) element = <Release1ToolWorkspace toolSlug={slug} />;
      else if (isRelease2ToolSlug(slug)) element = <Release2ToolWorkspace toolSlug={slug} />;
      else if (isRelease3ToolSlug(slug)) element = <Release3ToolWorkspace toolSlug={slug} />;
      else if (tool!.categorySlug === "developer-tools")
        element = <DeveloperToolWorkspace toolSlug={slug} />;
      else if (tool!.categorySlug === "file-tools") element = <FileToolWorkspace toolSlug={slug} />;
      else if (tool!.categorySlug === "data-tools") element = <DataToolWorkspace toolSlug={slug} />;
      else if (tool!.categorySlug === "business-tools")
        element = <BusinessToolWorkspace toolSlug={slug} />;
      else element = <StudentToolWorkspace />;

      const { container, unmount } = render(element);
      expect(container.firstChild).not.toBeNull();
      unmount();
    }
  });

  it("renders BoldTextWorkspace safely with XSS escaping and SmartImageRecommender", () => {
    const { container, unmount } = render(<BoldTextWorkspace />);
    const input = screen.getByLabelText("Enter text to convert to bold");
    fireEvent.change(input, { target: { value: "<script>alert(1)</script>" } });
    fireEvent.click(screen.getByRole("tab", { name: /HTML \(<strong>\)/i }));
    const output = container.querySelector("pre");
    expect(output?.textContent).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(container.querySelector("script")).toBeNull();
    unmount();

    const imgRender = render(<SmartImageRecommender compact />);
    expect(imgRender.container.textContent).toContain("Drop an image");
    imgRender.unmount();
  });

  it("validates files and manages recent + favorite tools in localStorage", () => {
    expect(formatBytes(2048)).toBe("2.00 KB");
    expect(
      validateFile(
        { name: "report.pdf", size: 1024, type: "application/pdf" },
        { allowedExtensions: ["pdf"] },
      ).valid,
    ).toBe(true);
    expect(
      validateFile(
        { name: "bad.exe", size: 1024, type: "application/octet-stream" },
        { allowedExtensions: ["pdf"] },
      ).valid,
    ).toBe(false);

    clearRecentTools();
    expect(getRecentToolSlugs()).toEqual([]);
    recordRecentTool("merge-pdfs");
    recordRecentTool("json-formatter");
    recordRecentTool("merge-pdfs");
    expect(getRecentToolSlugs()).toEqual(["merge-pdfs", "json-formatter"]);
    clearRecentTools();

    clearFavoriteTools();
    expect(getFavoriteToolSlugs()).toEqual([]);
    expect(isFavoriteTool("bold-text-generator")).toBe(false);
    toggleFavoriteTool("bold-text-generator");
    expect(isFavoriteTool("bold-text-generator")).toBe(true);
    toggleFavoriteTool("bold-text-generator");
    expect(isFavoriteTool("bold-text-generator")).toBe(false);
    clearFavoriteTools();
  });
});
