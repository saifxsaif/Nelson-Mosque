/**
 * Sanity environment configuration.
 *
 * Public values (project ID, dataset, API version) are safe in the browser.
 * Anything named without NEXT_PUBLIC_ is server-only and must never be
 * imported into a Client Component.
 */

export const sanityProjectId = "9s8odfhd";
export const sanityDataset = "production";

/** Pinned API version so query behaviour does not drift between deploys. */
export const sanityApiVersion = "2026-01-01";

/*
 * Server-only secrets are NOT defined in this file.
 *
 * This module is imported by sanity.config.ts, which is bundled into the
 * browser for the Studio. Reading SANITY_REVALIDATE_SECRET or
 * SANITY_API_READ_TOKEN here would place those names in client code.
 * Server routes read them directly from process.env instead
 * (see src/app/api/revalidate/route.ts).
 */
