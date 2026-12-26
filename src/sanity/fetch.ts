import "server-only";
import type { QueryParams } from "next-sanity";
import { publicClient } from "./client";

/**
 * Typed, cache-tagged fetch for public content.
 *
 * Each call names the cache tag it belongs to. The revalidation webhook
 * (src/app/api/revalidate) refreshes that tag when Sanity content changes,
 * so visitors see published changes without a redeploy.
 *
 * The client is fixed to the published perspective, so drafts cannot be returned.
 */

export type CacheTag = "site-settings" | "about" | "events" | "announcements" | "gallery";

export function fetchPublished<T>(query: string, tag: CacheTag, params: QueryParams = {}): Promise<T> {
  return publicClient.fetch<T>(query, params, {
    next: { tags: [tag] },
  });
}
