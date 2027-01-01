import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site-url";

/**
 * robots.txt.
 *
 * - Allows crawling of every public page and public asset.
 * - Disallows /admin (Sanity Studio) and /api (including the revalidation webhook).
 *   /_next/ is left crawlable, because blocking it can stop search engines from
 *   rendering pages correctly.
 * - Points crawlers at the sitemap on the canonical origin.
 * - Does not add noindex. The public demo must stay discoverable.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
