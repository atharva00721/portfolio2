/**
 * Canonical site origin, used for metadataBase and absolute share-preview URLs.
 * Set NEXT_PUBLIC_SITE_URL in the deployment environment; on Vercel the production
 * host is used as a fallback.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelHost) return `https://${vercelHost}`;
  return "https://arvie.tech";
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "Atharva Raj";
