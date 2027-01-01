import { buildDraftDocument, isDraftWriteAllowed, type ImportPlan } from "./plan.ts";

/**
 * Sanity draft writing that does not depend on Next.js. Used by the server-only
 * writer and by the local import command. The caller supplies the client, so
 * tests can pass a fake one.
 *
 * Rules enforced here, in addition to the plan:
 * - Only "drafts." IDs are written.
 * - Nothing is written for a blocked plan.
 * - A published document is never read for writing and never replaced.
 */

export type DraftClient = {
  /** Returns the document with this ID from the draft perspective, or null. */
  getDocument(id: string): Promise<unknown | null>;
  createOrReplace(doc: Record<string, unknown>): Promise<unknown>;
};

export type DraftWriteResult =
  | { ok: true; documentId: string; dayCount: number }
  | { ok: false; reason: string };

export async function writeDraft(
  client: Pick<DraftClient, "createOrReplace">,
  plan: ImportPlan,
  meta: { year: number; month: number; importedAt: string; sourceUrl: string },
): Promise<DraftWriteResult> {
  if (plan.action !== "write") return { ok: false, reason: plan.reason };
  if (!isDraftWriteAllowed(plan.documentId)) {
    return { ok: false, reason: "Refused: the import would write to a published document." };
  }
  await client.createOrReplace(buildDraftDocument(plan, meta));
  return { ok: true, documentId: plan.documentId, dayCount: plan.days.length };
}
