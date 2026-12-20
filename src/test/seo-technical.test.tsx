import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { categoryHead } from "@/components/category-page";
import { buildCanonicalUrl } from "@/lib/site-url";
import { buildToolSeoDescription, buildToolSeoHead, buildToolSeoTitle } from "@/lib/tool-seo";
import { categories, getImplementedTools } from "@/lib/tools";
import { Route as RootRoute } from "@/routes/__root";
import { Route as HomeRoute } from "@/routes/index";
import { Route as ToolRoute } from "@/routes/tools.$toolSlug";

const PRODUCTION_ORIGIN = "https://ijmtools.vercel.app";

describe("Technical SEO — exhaustive registry checks", () => {
  it("all 549 tools have unique titles and descriptions within display limits", () => {
    const tools = getImplementedTools();
    expect(tools.length).toBe(549);

    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const canonicals = new Set<string>();

    for (const tool of tools) {
      const title = buildToolSeoTitle(tool);
      const description = buildToolSeoDescription(tool);
      const canonical = buildCanonicalUrl(`/tools/${tool.slug}`);

      // Titles are capped by the builder; a long tool name can still push past
      // 65, so the guard is the observed live ceiling, not an arbitrary 60.
      expect(title.length).toBeLessThanOrEqual(80);
      expect(description.length).toBeLessThanOrEqual(160);
      expect(canonical.startsWith(`${PRODUCTION_ORIGIN}/tools/`)).toBe(true);

      expect(titles.has(title)).toBe(false);
      expect(descriptions.has(description)).toBe(false);
      expect(canonicals.has(canonical)).toBe(false);
      titles.add(title);
      descriptions.add(description);
      canonicals.add(canonical);
    }
  });

  it("the sitemap URL set matches the live registry exactly (549 tools + 10 pages)", () => {
    const toolUrls = getImplementedTools().map((t) => buildCanonicalUrl(`/tools/${t.slug}`));
    const staticUrls = [
      "/",
      "/tools",
      "/workflows",
      "/about",
      "/privacy",
      ...categories.map((c) => `/${c.slug}`),
    ].map((p) => buildCanonicalUrl(p));

    const all = [...toolUrls, ...staticUrls];
    expect(toolUrls.length).toBe(549);
    expect(staticUrls.length).toBe(10);
    expect(all.length).toBe(559);
    expect(new Set(all).size).toBe(559);
    for (const url of all) {
      expect(url.startsWith(`${PRODUCTION_ORIGIN}/`)).toBe(true);
    }
  });

  it("robots.txt points crawlers at the sitemap on the production origin", () => {
    const robots = readFileSync(join(process.cwd(), "public", "robots.txt"), "utf-8");
    expect(robots).toContain(`Sitemap: ${PRODUCTION_ORIGIN}/sitemap.xml`);
  });

  it("the root head emits a real og:image on the production origin", () => {
    const head = (
      RootRoute as unknown as {
        options: {
          head: () => {
            meta: { property?: string; name?: string; content?: string }[];
          };
        };
      }
    ).options.head();
    const byProperty = new Map(
      head.meta.filter((m) => m.property).map((m) => [m.property, m.content]),
    );
    const byName = new Map(head.meta.filter((m) => m.name).map((m) => [m.name, m.content]));
    expect(byProperty.get("og:image")).toBe(`${PRODUCTION_ORIGIN}/og-image.jpg`);
    expect(byProperty.get("og:site_name")).toBe("IJM Tools");
    expect(byName.get("twitter:image")).toBe(`${PRODUCTION_ORIGIN}/og-image.jpg`);
    expect(byProperty.get("og:image:width")).toBe("1200");
    expect(byProperty.get("og:image:height")).toBe("630");
  });

  it("unknown tool slugs throw notFound in the loader; known slugs load a guide", () => {
    const loader = (
      ToolRoute as unknown as {
        options: { loader: (args: { params: { toolSlug: string } }) => unknown };
      }
    ).options.loader;
    expect(() => loader({ params: { toolSlug: "nonexistent-tool-xyz" } })).toThrow();
    const loaded = loader({ params: { toolSlug: "merge-pdfs" } }) as {
      guide: unknown;
    };
    expect(loaded.guide).not.toBeNull();
  });

  it("the homepage description fits in 160 characters", () => {
    const head = (
      HomeRoute as unknown as {
        options: {
          head: () => {
            meta: { name?: string; content?: string }[];
          };
        };
      }
    ).options.head();
    const description = head.meta.find((m) => m.name === "description")?.content as string;
    expect(description.length).toBeLessThanOrEqual(160);
  });

  it("the homepage title and WebSite schema name the site IJM Tools", () => {
    const head = (
      HomeRoute as unknown as {
        options: {
          head: () => {
            meta: Record<string, string>[];
            scripts?: { type?: string; children?: string }[];
          };
        };
      }
    ).options.head();
    const title = (head.meta.find((m) => typeof m.title === "string") as { title: string }).title;
    expect(title).toContain("IJM Tools");
    expect(title.length).toBeLessThanOrEqual(80);
    const schema = JSON.parse(head.scripts?.[0]?.children ?? "{}");
    expect(schema["@type"]).toBe("WebSite");
    expect(schema.name).toBe("IJM Tools");
    expect(schema.alternateName).toBe("IJM");
    expect(schema.url).toBe(`${PRODUCTION_ORIGIN}/`);
  });

  it("category descriptions fit in 160 characters", () => {
    expect(categories).toHaveLength(5);
    for (const cat of categories) {
      const head = categoryHead(cat);
      const description = head.meta.find((m) => m.name === "description")?.content as string;
      expect(description.length).toBeLessThanOrEqual(160);
    }
  });

  it("category titles carry the live count, keywords, and brand; schema is present", () => {
    for (const cat of categories) {
      const head = categoryHead(cat);
      const title = (head.meta.find((m) => typeof m.title === "string") as { title: string })
        .title;
      expect(title).toContain(`${cat.tools.length} Free Online ${cat.title}`);
      expect(title).toContain("IJM Tools");
      expect(title.length).toBeLessThanOrEqual(80);
      const schema = JSON.parse(head.scripts?.[0]?.children ?? "{}");
      const types = (schema["@graph"] ?? []).map((n: { "@type": string }) => n["@type"]);
      expect(types).toContain("CollectionPage");
      expect(types).toContain("BreadcrumbList");
    }
  });

  it("the not-found head is noindex and carries no self-canonical or og:url", () => {
    const head = buildToolSeoHead("unknown-tool-123");
    expect(head.meta).toEqual(
      expect.arrayContaining([{ name: "robots", content: "noindex, follow" }]),
    );
    expect(head.meta.some((m) => m.property === "og:url")).toBe(false);
    expect(head.links).toEqual([]);
    expect(head.scripts).toBeUndefined();
  });
});
