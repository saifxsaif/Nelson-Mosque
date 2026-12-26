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
