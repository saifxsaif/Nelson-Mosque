/**
 * Canonical site origin for metadata, the sitemap and robots.txt.
 *
 * Uses NEXT_PUBLIC_SITE_URL when it is set to a valid absolute URL. Otherwise it
 * uses the deployed public demo origin, so canonical links never point at
 * localhost in a production build. No environment variable is changed by this.
 *
 * The value is not a secret. Trailing slashes are removed so that joining paths
 * never creates a double slash.
 */
export const FALLBACK_SITE_URL = "https://nelson-mosque.vercel.app";

type SiteUrlEnv = Record<string, string | undefined>;

export function getSiteUrl(env: SiteUrlEnv = process.env): string {
  const configured = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === "https:" || url.protocol === "http:") {
        return url.origin;
      }
    } catch {
      // Fall through to the fallback. A malformed value must not leak into metadata.
    }
  }
  return FALLBACK_SITE_URL;
}

/** Absolute URL for a site path such as "/events". */
export function absoluteUrl(path: string, env?: SiteUrlEnv): string {
  return new URL(path, getSiteUrl(env)).toString();
}
