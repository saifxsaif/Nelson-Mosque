import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { QueryParams } from "next-sanity";
import { publicClient, publicFreshClient } from "./client";

/**
 * Cached, published-only reads for public pages.
 *
 * Cache Components: data is dynamic by default, so each cached read opts in
 * with 'use cache', names its cache tag with cacheTag(), and sets a lifetime
 * with cacheLife(). The revalidation webhook (src/app/api/revalidate) expires
 * these tags when Sanity content changes (Requirement 5.7).
 *
 * The client uses perspective "published", so drafts cannot be returned.
 */

export type CacheTag = "site-settings" | "about" | "events" | "announcements" | "gallery" | "prayer-timetable";

export async function fetchPublished<T>(
  query: string,
  tag: CacheTag,
  params: QueryParams = {},
  options: { fresh?: boolean } = {},
): Promise<T> {
  "use cache";
  cacheTag(tag);
  // Revalidation expires tags on change. The "cms" profile (next.config.ts)
  // bounds staleness to 60 seconds if a webhook fails.
  cacheLife("cms");
  // `fresh` reads the uncached API host, so a write is visible as soon as the
  // webhook re-reads it. Used for prayer timetable reads only.
  const client = options.fresh ? publicFreshClient : publicClient;
  return client.fetch<T>(query, params);
}
