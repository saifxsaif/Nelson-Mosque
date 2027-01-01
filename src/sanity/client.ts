import { createClient } from "next-sanity";
import { sanityApiVersion, sanityDataset, sanityProjectId } from "./env";

/**
 * Public read client for the website.
 *
 * - `perspective: "published"` makes Sanity return only published documents,
 *   so drafts can never reach unauthenticated visitors (Requirement 5.6).
 * - No token is configured here. Public reads do not need one, and the
 *   browser bundle never receives a credential.
 * - Responses are fetched with Next's cache tags so webhook revalidation can
 *   refresh them (see src/app/api/revalidate).
 */
export const publicClient = createClient({
  projectId: sanityProjectId,
  dataset: sanityDataset,
  apiVersion: sanityApiVersion,
  useCdn: true,
  perspective: "published",
});

/**
 * Same published-only client, but reads the uncached API host.
 *
 * The Sanity CDN can lag a fresh write by several seconds. The revalidation
 * webhook re-reads the page right after a write, so a lagging CDN returns null
 * and Next caches that null. Prayer timetable reads use this client so a publish,
 * update or unpublish is visible as soon as the webhook expires the tag.
 * Drafts remain excluded by perspective "published".
 */
export const publicFreshClient = createClient({
  projectId: sanityProjectId,
  dataset: sanityDataset,
  apiVersion: sanityApiVersion,
  useCdn: false,
  perspective: "published",
});
