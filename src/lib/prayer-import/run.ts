import { parseFianzMonthlyTable } from "./parse.ts";
import { validateMonth } from "./validate.ts";
import { planImport, type ImportPlan } from "./plan.ts";
import type { ImportIssue } from "./types.ts";

/**
 * End-to-end pure import pipeline for one Nelson month:
 *   source text -> parse -> validate -> plan.
 * No network access and no Sanity access happen here. The caller supplies the
 * text (a pasted or saved copy of the official FiANZ table) and performs the write.
 */

export const NELSON_CITY = "Nelson";

export type ImportOutcome = {
  /** Short status for an editor: "draft-ready", "blocked", or "not-nelson". */
  status: "draft-ready" | "blocked";
  /** Human-readable summary line for the operator. */
  summary: string;
  issues: ImportIssue[];
  plan: ImportPlan;
  period?: { year: number; month: number };
};

export function runImport(args: {
  sourceText: string;
  batchId: string;
  existingDraftExists: boolean;
  expectedPeriod?: { year: number; month: number };
}): ImportOutcome {
  const parsed = parseFianzMonthlyTable(args.sourceText, NELSON_CITY);
  const period = parsed.period ?? args.expectedPeriod;

  if (!parsed.ok || !period) {
    const issues = period ? parsed.issues : [...parsed.issues, { severity: "error" as const, code: "no-period", message: "The month could not be determined, so nothing was imported." }];
    return {
      status: "blocked",
      summary: `Import blocked: ${issues.filter((i) => i.severity === "error").length} error(s). Nothing was written; the published timetable is unchanged.`,
      issues,
      plan: { action: "skip", reason: "Source failed parsing." },
    };
  }

  if (args.expectedPeriod && (args.expectedPeriod.year !== period.year || args.expectedPeriod.month !== period.month)) {
    const issue: ImportIssue = {
      severity: "error",
      code: "period-mismatch",
      message: `The source is for ${period.year}-${String(period.month).padStart(2, "0")}, but the import was requested for ${args.expectedPeriod.year}-${String(args.expectedPeriod.month).padStart(2, "0")}. Nothing was written.`,
    };
    return {
      status: "blocked",
      summary: "Import blocked: the source month does not match the requested month.",
      issues: [issue],
      plan: { action: "skip", reason: issue.message },
      period,
    };
  }

  const validation = validateMonth(parsed.rows, period);
  const plan = planImport({
    year: period.year,
    month: period.month,
    validation,
    batchId: args.batchId,
    existingDraftExists: args.existingDraftExists,
  });
  const issues = [...parsed.issues, ...validation.issues];
  const errors = issues.filter((i) => i.severity === "error").length;
  const warnings = issues.filter((i) => i.severity === "warning").length;

  if (plan.action === "skip") {
    return {
      status: "blocked",
      summary: `Import blocked: ${errors} error(s). Nothing was written; the published timetable is unchanged.`,
      issues,
      plan,
      period,
    };
  }
  return {
    status: "draft-ready",
    summary: `Draft ready for ${period.year}-${String(period.month).padStart(2, "0")}: ${plan.days.length} days, ${warnings} warning(s). Review it in Sanity Studio before publishing.`,
    issues,
    plan,
    period,
  };
}
