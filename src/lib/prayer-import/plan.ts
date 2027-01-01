import type { TimetableDay, ValidationResult } from "./types.ts";

/**
 * Pure planning step: decides which Sanity documents an import would write.
 * It performs no I/O, so the safety rules can be tested directly.
 *
 * Rules:
 * - Only draft IDs are ever written (prefix "drafts."). The published ID is never
 *   touched, so the current public timetable keeps serving.
 * - An invalid validation result writes nothing.
 * - If an editor's draft already exists, the new batch goes to a separate
 *   "review" draft instead of overwriting the editor's work.
 */

export type ImportPlan =
  | { action: "skip"; reason: string }
  | { action: "write"; documentId: string; days: TimetableDay[]; warnings: string[]; batchId: string; supersedesExistingDraft: boolean };

/**
 * Guard used before any Sanity write. Only IDs in the drafts namespace may be
 * written by the importer. A published ID is refused, so the live timetable can
 * never be changed by an import.
 */
export function isDraftWriteAllowed(documentId: string): boolean {
  return documentId.startsWith("drafts.") && !documentId.slice("drafts.".length).startsWith("drafts.");
}

/** Document body written to Sanity. Pure, so the shape is testable without Sanity. */
export function buildDraftDocument(plan: Extract<ImportPlan, { action: "write" }>, meta: { year: number; month: number; importedAt: string; sourceUrl: string }) {
  return {
    _id: plan.documentId,
    _type: "prayerTimetable",
    location: "Nelson, New Zealand",
    year: meta.year,
    month: meta.month,
    timezone: "Pacific/Auckland",
    sourceName: "FiANZ (Federation of Islamic Associations of New Zealand)",
    sourceUrl: meta.sourceUrl,
    importBatch: plan.batchId,
    importedAt: meta.importedAt,
    validation: {
      status: plan.warnings.length ? "passed-with-warnings" : "passed",
      warnings: plan.warnings,
    },
    days: plan.days.map((d, i) => ({
      _key: `d${i}-${d.date}`,
      _type: "prayerDay",
      date: d.date,
      fajr: d.fajr,
      sunrise: d.sunrise,
      dhuhr: d.dhuhr,
      asr: d.asr,
      maghrib: d.maghrib,
      isha: d.isha,
    })),
  };
}

export function timetableDocumentId(year: number, month: number): string {
  return `prayer-timetable-nelson-${year}-${String(month).padStart(2, "0")}`;
}

export function planImport(args: {
  year: number;
  month: number;
  validation: ValidationResult;
  batchId: string;
  existingDraftExists: boolean;
}): ImportPlan {
  const { year, month, validation, batchId, existingDraftExists } = args;
  if (!validation.ok) {
    return { action: "skip", reason: "The source failed validation, so no draft was written. The published timetable is unchanged." };
  }
  const base = timetableDocumentId(year, month);
  const documentId = existingDraftExists ? `${base}-review-${batchId}` : base;
  const warnings = validation.issues.filter((i) => i.severity === "warning").map((i) => i.message);
  return {
    action: "write",
    documentId: `drafts.${documentId}`,
    days: validation.days,
    warnings,
    batchId,
    // True only when this import replaces a draft that nobody has edited: the
    // base ID is reused. When an editor's draft exists, a separate review draft
    // is created and nothing is replaced.
    supersedesExistingDraft: !existingDraftExists,
  };
}
