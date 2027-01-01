/**
 * Local prayer timetable import command (Milestone 2 follow-up).
 *
 *   npm run prayer:import -- path/to/input.json
 *
 * Creates a DRAFT only. It never publishes, never changes the published document,
 * and never prints the write token. See docs/prayer-timetable-import.md.
 */
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { createClient } from "next-sanity";
import { parseInputFile } from "../src/lib/prayer-import/input.ts";
import { decideStep, isExplicitConfirmation } from "../src/lib/prayer-import/command.ts";
import { writeDraft } from "../src/lib/prayer-import/sanity-draft.ts";

const PROJECT_ID = "9s8odfhd";
const DATASET = "production";
const API_VERSION = "2026-01-01";

/** Exit with a message. Never includes environment values. */
function fail(message: string, code = 1): never {
  console.error(`\n${message}\n`);
  process.exit(code);
}

/** Prints why an import was refused. Nothing is written in this case. */
function printBlocked(input: { year: number; month: number; city: string }, step: { outcome: { issues: { severity: string; message: string }[]; plan: { action: string; days?: unknown[] } }; message: string }) {
  const records = step.outcome.plan.action === "write" ? (step.outcome.plan.days?.length ?? 0) : 0;
  console.log(`\nMonth:     ${input.year}-${String(input.month).padStart(2, "0")}`);
  console.log(`Location:  ${input.city}`);
  console.log(`Records:   ${records}`);
  console.log("\nErrors and warnings:");
  for (const issue of step.outcome.issues) console.log(`  [${issue.severity}] ${issue.message}`);
  console.log(`\n${step.message}\nNothing was written.\n`);
}

export function requireWriteToken(env: NodeJS.ProcessEnv): string {
  const token = env.SANITY_API_WRITE_TOKEN?.trim();
  if (!token) {
    fail(
      "SANITY_API_WRITE_TOKEN is not set.\n" +
        "Add it to .env.local (local use only, never commit it) or set it in your shell, then run the command again.",
    );
  }
  return token;
}

async function main() {
  const file = process.argv[2];
  if (!file) fail("Usage: npm run prayer:import -- <input-file.json>");

  let raw: string;
  try {
    raw = readFileSync(file, "utf8");
  } catch {
    fail(`The input file could not be read: ${file}`);
  }

  const parsed = parseInputFile(raw);
  if (!parsed.ok) {
    console.error("The input file is not in the expected format:");
    for (const e of parsed.errors) console.error(`  - ${e}`);
    fail("Nothing was written.");
  }
  const input = parsed.input;

  const draftId = `drafts.prayer-timetable-nelson-${input.year}-${String(input.month).padStart(2, "0")}`;
  const publishedId = `prayer-timetable-nelson-${input.year}-${String(input.month).padStart(2, "0")}`;

  // Step 1: validate the whole timetable with no Sanity access at all. Invalid
  // input stops here, before any token is read or any network call is made.
  const offline = decideStep({ input, batchId: "validate-only", existingDraftExists: false });
  if (offline.step === "blocked") {
    printBlocked(input, offline);
    process.exitCode = 1;
    return;
  }

  // Step 2: the token is required only for valid input. It is never printed.
  const token = requireWriteToken(process.env);
  const authed = createClient({ projectId: PROJECT_ID, dataset: DATASET, apiVersion: API_VERSION, useCdn: false, token });

  // Step 3: read-only check for an existing draft, so the separate-review-draft rule applies.
  const existingDraft = await authed.fetch<string | null>(`*[_id == $id][0]._id`, { id: draftId });
  const step = decideStep({ input, batchId: `cli-${new Date().toISOString()}`, existingDraftExists: Boolean(existingDraft) });
  if (step.step === "blocked") {
    printBlocked(input, step);
    process.exitCode = 1;
    return;
  }

  const rl = createInterface({ input: stdin, output: stdout });
  try {
    console.log(`\nMonth:     ${input.year}-${String(input.month).padStart(2, "0")}`);
    console.log(`Location:  ${input.city}`);
    const warnings = step.outcome.issues.filter((i) => i.severity === "warning");
    console.log(`Records:   ${step.outcome.plan.action === "write" ? step.outcome.plan.days.length : 0}`);
    console.log(`Warnings:  ${warnings.length}`);
    for (const w of warnings) console.log(`  [warning] ${w.message}`);
    console.log(`Existing draft: ${existingDraft ? "yes. The new import will go to a separate review draft." : "no"}`);
    console.log(`Existing published document: ${publishedId} is NOT changed by this command.`);
    console.log(`\n${step.message}`);

    const answer = await rl.question('Type "yes" to create the draft, anything else to cancel: ');
    if (!isExplicitConfirmation(answer)) {
      console.log("\nCancelled. Nothing was written.\n");
      return;
    }

    if (step.outcome.plan.action !== "write") fail("Internal error: no write was planned. Nothing was written.");
    const plan = step.outcome.plan;
    const result = await writeDraft(authed, plan, {
      year: input.year,
      month: input.month,
      importedAt: new Date().toISOString(),
      sourceUrl: "https://fianz.com/prayer-times/",
    });
    if (!result.ok) fail(`The draft was not written: ${result.reason}`);

    console.log(`\nDraft created: ${result.documentId}`);
    console.log("It is NOT published. The public website still shows the last published timetable.");
    console.log("To review: open Sanity Studio (/admin), find 'Prayer timetable (Nelson, monthly)',");
    console.log("check the draft against the official FiANZ table, then click Publish if correct.\n");
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  // Log the error name only. Messages can echo request details, so they are not printed.
  console.error(
    `\nThe import stopped because Sanity did not complete the request (${error instanceof Error ? error.name : "unknown"}).\n` +
      "Check that SANITY_API_WRITE_TOKEN is a valid write token for project 9s8odfhd, dataset production.\n" +
      "Nothing was published. Any draft not shown in Studio was not created.",
  );
  process.exit(1);
});
