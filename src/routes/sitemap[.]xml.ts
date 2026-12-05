import { createFileRoute } from "@tanstack/react-router";
import { buildCanonicalUrl } from "@/lib/site-url";
import { categories, getImplementedTools } from "@/lib/tools";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const requestOrigin = new URL(request.url).origin;
        const paths = [
          { path: "/", priority: "1.0" },
          { path: "/tools", priority: "0.9" },
          { path: "/workflows", priority: "0.8" },
          { path: "/about", priority: "0.5" },
          { path: "/privacy", priority: "0.5" },
          ...categories.map((c) => ({ path: `/${c.slug}`, priority: "0.8" })),
          ...getImplementedTools().map((t) => ({ path: `/tools/${t.slug}`, priority: "0.7" })),
        ];

        const urlsXml = paths
          .map(
            (entry) =>
              `  <url>\n    <loc>${escapeXml(buildCanonicalUrl(entry.path, requestOrigin))}</loc>\n    <priority>${entry.priority}</priority>\n  </url>`,
          )
          .join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;

        return new Response(xml, {
          status: 200,
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
