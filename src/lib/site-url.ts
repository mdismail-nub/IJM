/**
 * Canonical origin and URL resolution for IJM.
 * Reads VITE_SITE_URL (client/build) or APP_URL (server) when configured,
 * otherwise emits clean root-relative paths rather than hardcoding an unverified host.
 */
export function getConfiguredSiteOrigin(): string | null {
  const viteUrl =
    typeof import.meta !== "undefined" && import.meta.env
      ? (import.meta.env["VITE_SITE_URL"] as string | undefined)
      : undefined;
  const nodeUrl =
    typeof process !== "undefined" && process.env ? process.env["APP_URL"] : undefined;

  const raw = (viteUrl || nodeUrl || "").trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.origin;
  } catch {
    return null;
  }
}

export function buildCanonicalUrl(path: string, requestOrigin?: string | null): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const origin = getConfiguredSiteOrigin() || requestOrigin || null;
  if (!origin) return cleanPath;
  return `${origin.replace(/\/$/, "")}${cleanPath}`;
}
