import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { absoluteUrl } from "@/lib/site-url";
import { getPublishedAnnouncementSlugs, getPublishedEventSlugs } from "@/sanity/slugs";

/**
 * XML sitemap for the public website.
 *
 * - Lists only public routes and published event and announcement detail pages.
 *   Slugs come from published-only Sanity queries, so drafts never appear.
 * - Does not list /admin, /api, unknown or reserved slugs.
 * - Sets no lastModified. The slug queries return no dates, and dates must not be
 *   invented. Add them only when Sanity returns a reliable timestamp.
 * - Cached with 'use cache' so it is prerendered under Cache Components. The
 *   published slug lists have the "cms" 60-second lifetime, and the sitemap has
 *   the same window.
 */

/** Public listing and top-level routes, with priorities set by editorial judgement. */
const STATIC_ROUTES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/prayer-times", priority: 0.9, changeFrequency: "daily" },
  { path: "/events", priority: 0.8, changeFrequency: "weekly" },
  { path: "/announcements", priority: 0.8, changeFrequency: "weekly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/gallery", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.6, changeFrequency: "monthly" },
];

/** Reserved placeholder used by generateStaticParams when nothing is published. Never listed. */
const RESERVED_PLACEHOLDER_SLUG = "__no-published-slug__";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheTag("events", "announcements");
  cacheLife("cms");

  const [eventSlugs, announcementSlugs] = await Promise.all([
    getPublishedEventSlugs(),
    getPublishedAnnouncementSlugs(),
  ]);

  const entries = new Map<string, MetadataRoute.Sitemap[number]>();

  for (const route of STATIC_ROUTES) {
    entries.set(route.path, {
      url: absoluteUrl(route.path),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    });
  }

  for (const slug of eventSlugs) {
    if (!slug || slug === RESERVED_PLACEHOLDER_SLUG) continue;
    const path = `/events/${encodeURIComponent(slug)}`;
    if (!entries.has(path)) {
      entries.set(path, { url: absoluteUrl(path), changeFrequency: "weekly", priority: 0.7 });
    }
  }

  for (const slug of announcementSlugs) {
    if (!slug || slug === RESERVED_PLACEHOLDER_SLUG) continue;
    const path = `/announcements/${encodeURIComponent(slug)}`;
    if (!entries.has(path)) {
      entries.set(path, { url: absoluteUrl(path), changeFrequency: "weekly", priority: 0.7 });
    }
  }

  return Array.from(entries.values());
}
