/**
 * Canonical origin and URL resolution for IJM.
 * Production origin is https://ijmtools.vercel.app (Vercel project
 * `ijm-2zps`, the confirmed live deployment). VITE_SITE_URL (client/build)
 * or APP_URL (server) override it when configured; otherwise the
 * production origin is used so canonical, Open Graph and JSON-LD URLs are
 * always absolute instead of root-relative.
 */
export const DEFAULT_SITE_ORIGIN = "https://ijmtools.vercel.app";

export function getConfiguredSiteOrigin(): string | null {
  const viteUrl =
    typeof import.meta !== "undefined" && import.meta.env
      ? (import.meta.env["VITE_SITE_URL"] as string | undefined)
      : undefined;
  const nodeUrl =
    typeof process !== "undefined" && process.env ? process.env["APP_URL"] : undefined;

  const raw = (viteUrl || nodeUrl || "").trim();
  if (!raw) return DEFAULT_SITE_ORIGIN;
  try {
    const parsed = new URL(raw);
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_ORIGIN;
  }
}

export function buildCanonicalUrl(path: string, requestOrigin?: string | null): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const origin = getConfiguredSiteOrigin() || requestOrigin || null;
  if (!origin) return cleanPath;
  return `${origin.replace(/\/$/, "")}${cleanPath}`;
}
