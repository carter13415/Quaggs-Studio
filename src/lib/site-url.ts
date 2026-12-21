/**
 * Public address of the site from NEXT_PUBLIC_SITE_URL, used for SEO metadata,
 * the sitemap and robots.txt. Accepts the value with or without https://
 * (e.g. "quaggs-studio.example.workers.dev") so a missing protocol can't break the build.
 */
const FALLBACK = "http://localhost:3000";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (!raw) return FALLBACK;
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withProtocol).origin;
  } catch {
    console.warn(`NEXT_PUBLIC_SITE_URL "${raw}" is not a valid web address; using ${FALLBACK}.`);
    return FALLBACK;
  }
}
