import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fetchPublished } from "./fetch";
import { siteSettingsQuery } from "./queries";
import type { SiteSettings } from "./homepage-data";

/** Published site settings. Null until the settings document is published. */
export async function getSiteSettings(): Promise<SiteSettings | null> {
  "use cache";
  cacheTag("site-settings");
  cacheLife("cms");
  return fetchPublished<SiteSettings | null>(siteSettingsQuery, "site-settings");
}
