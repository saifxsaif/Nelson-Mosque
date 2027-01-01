import "server-only";
import { createClient, type SanityClient } from "next-sanity";
import { sanityApiVersion, sanityDataset, sanityProjectId } from "./env";
import type { ImportPlan } from "@/lib/prayer-import/plan";
import { writeDraft } from "@/lib/prayer-import/sanity-draft";

/**
 * Writes an import plan to Sanity as a draft. This is the only code that writes
 * timetable data, and it runs on the server only.
 *
 * The write token comes from SANITY_API_WRITE_TOKEN. It is never exposed to the
 * browser: this module is server-only, and the variable name has no NEXT_PUBLIC_
 * prefix. If the token is missing, the write is refused rather than attempted
 * anonymously.
 */

export type WriteResult =
  | { ok: true; documentId: string; dayCount: number }
  | { ok: false; reason: string };

/** Build a write client. Exported so tests can substitute a fake client. */
export function createWriteClient(token: string | undefined): SanityClient | null {
  if (!token) return null;
  return createClient({
    projectId: sanityProjectId,
    dataset: sanityDataset,
    apiVersion: sanityApiVersion,
    token,
    useCdn: false,
  });
}

/**
 * Creates or replaces the draft described by a plan. Only `drafts.` IDs are
 * written. A plan that is not a write is refused, so nothing reaches Sanity.
 */
export async function writeDraftFromPlan(client: Pick<SanityClient, "createOrReplace">, plan: ImportPlan, meta: { year: number; month: number; importedAt: string; sourceUrl: string }): Promise<WriteResult> {
  return writeDraft(client, plan, meta);
}
