import { runImport, NELSON_CITY, type ImportOutcome } from "./run.ts";
import { timetableDocumentId } from "./plan.ts";
import type { ImportInputFile } from "./input.ts";

/**
 * Decision logic for the local import command. No I/O here, so it can be tested.
 *
 * Flow: validate the whole input -> if blocked, stop (nothing written) -> show
 * the summary -> require an explicit "yes" -> only then write a draft.
 */

export type CommandStep =
  | { step: "blocked"; outcome: ImportOutcome; message: string }
  | { step: "confirm"; outcome: ImportOutcome; documentId: string; message: string };

/** The city must be Nelson. Anything else is refused before validation. */
export function checkCity(city: string): string | null {
  return city.trim().toLowerCase() === NELSON_CITY.toLowerCase()
    ? null
    : `This importer only accepts Nelson timetables. The input says "${city}".`;
}

export function decideStep(args: {
  input: ImportInputFile;
  batchId: string;
  existingDraftExists: boolean;
}): CommandStep {
  const cityProblem = checkCity(args.input.city);
  if (cityProblem) {
    const outcome: ImportOutcome = {
      status: "blocked",
      summary: cityProblem,
      issues: [{ severity: "error", code: "city-not-nelson", message: cityProblem }],
      plan: { action: "skip", reason: cityProblem },
    };
    return { step: "blocked", outcome, message: `${cityProblem} Nothing was written.` };
  }

  const outcome = runImport({
    sourceText: `${args.input.heading}\n${args.input.tableText}`,
    batchId: args.batchId,
    existingDraftExists: args.existingDraftExists,
    expectedPeriod: { year: args.input.year, month: args.input.month },
  });

  if (outcome.status === "blocked" || outcome.plan.action !== "write") {
    return {
      step: "blocked",
      outcome,
      message: `${outcome.summary} Fix the errors in the input file and run the command again.`,
    };
  }

  const documentId = outcome.plan.documentId.replace(/^drafts\./, "");
  return {
    step: "confirm",
    outcome,
    documentId: outcome.plan.documentId,
    message: `Ready to create a DRAFT ${documentId}. It will NOT be published.`,
  } as CommandStep;
}

/**
 * Only an explicit, full "yes" confirms. Blank input, "y", "yes please" and anything
 * else decline, so an accidental Enter never writes to Sanity.
 */
export function isExplicitConfirmation(answer: string): boolean {
  return answer.trim() === "yes";
}

export { timetableDocumentId };
