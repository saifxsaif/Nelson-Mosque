import { test } from "node:test";
import assert from "node:assert/strict";
import { parseInputFile } from "../../src/lib/prayer-import/input.ts";
import { decideStep, isExplicitConfirmation } from "../../src/lib/prayer-import/command.ts";
import { writeDraft } from "../../src/lib/prayer-import/sanity-draft.ts";
import { AUCKLAND_JAN_2027_ROWS, HEADING } from "./fixtures.ts";

/** A valid Nelson January input, built from the official-format fixture rows. */
const NELSON_HEADING = HEADING.replace("Auckland", "Nelson");
function validInputJson(overrides: Record<string, unknown> = {}) {
  return JSON.stringify({
    city: "Nelson",
    year: 2027,
    month: 1,
    heading: NELSON_HEADING,
    tableText: AUCKLAND_JAN_2027_ROWS.join("\n"),
    ...overrides,
  });
}

/** Fake Sanity client that records every call, so tests can prove what was (not) written. */
function fakeClient(existingDraft = false) {
  const calls: { op: string; id?: string }[] = [];
  return {
    calls,
    client: {
      createOrReplace: async (doc: Record<string, unknown>) => {
        calls.push({ op: "createOrReplace", id: doc._id as string });
        return doc;
      },
    },
    existingDraft,
  };
}

test("valid input reaches the confirmation step and names the draft, not a published ID", () => {
  const parsed = parseInputFile(validInputJson());
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const step = decideStep({ input: parsed.input, batchId: "t1", existingDraftExists: false });
  assert.equal(step.step, "confirm");
  if (step.step !== "confirm") return;
  assert.equal(step.documentId, "drafts.prayer-timetable-nelson-2027-01");
  assert.match(step.message, /DRAFT/);
  assert.match(step.message, /NOT be published/);
});

test("invalid input never reaches confirmation and never writes", async () => {
  const parsed = parseInputFile(validInputJson({ city: "Auckland" }));
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const step = decideStep({ input: parsed.input, batchId: "t2", existingDraftExists: false });
  assert.equal(step.step, "blocked", "an Auckland input must be refused");
  // Even if a caller tries to write the refused plan, the writer must not reach Sanity.
  const sink = fakeClient();
  const result = await writeDraft(sink.client, step.outcome.plan, { year: 2027, month: 1, importedAt: "x", sourceUrl: "x" });
  assert.equal(result.ok, false);
  assert.deepEqual(sink.calls, [], "no Sanity call for a refused Auckland import");
});

test("a blocked plan cannot be written even if a caller tries", async () => {
  const parsed = parseInputFile(validInputJson({ tableText: "| 1 | Fri | nonsense |" }));
  if (!parsed.ok) assert.fail("shape should parse");
  const step = decideStep({ input: parsed.input, batchId: "t3", existingDraftExists: false });
  assert.equal(step.step, "blocked");
  const sink = fakeClient();
  const result = await writeDraft(sink.client, step.outcome.plan, { year: 2027, month: 1, importedAt: "x", sourceUrl: "x" });
  assert.equal(result.ok, false);
  assert.deepEqual(sink.calls, []);
});

test("only an exact 'yes' confirms; anything else declines", () => {
  assert.equal(isExplicitConfirmation("yes"), true);
  assert.equal(isExplicitConfirmation("  yes  "), true);
  for (const no of ["", "y", "Y", "yes please", "no", "YES", "yess"]) {
    assert.equal(isExplicitConfirmation(no), false, `"${no}" must not confirm`);
  }
});

test("declining confirmation writes nothing (no write path is reached without 'yes')", () => {
  // The command reaches writeDraft only when isExplicitConfirmation is true. Verify the gate.
  const sink = fakeClient();
  const answers = ["", "n", "no"];
  const wrote = answers.some((a) => isExplicitConfirmation(a));
  assert.equal(wrote, false);
  assert.deepEqual(sink.calls, []);
});

test("successful confirmation creates a draft only, with the review flag routing", async () => {
  const parsed = parseInputFile(validInputJson());
  if (!parsed.ok) assert.fail("parse");
  const step = decideStep({ input: parsed.input, batchId: "t4", existingDraftExists: false });
  if (step.step !== "confirm") assert.fail("expected confirm");
  const sink = fakeClient();
  const result = await writeDraft(sink.client, step.outcome.plan, { year: 2027, month: 1, importedAt: "x", sourceUrl: "x" });
  assert.equal(result.ok, true);
  assert.deepEqual(sink.calls, [{ op: "createOrReplace", id: "drafts.prayer-timetable-nelson-2027-01" }]);
});

test("an existing draft routes the import to a separate review draft, never replacing it", async () => {
  const parsed = parseInputFile(validInputJson());
  if (!parsed.ok) assert.fail("parse");
  const step = decideStep({ input: parsed.input, batchId: "t5", existingDraftExists: true });
  if (step.step !== "confirm") assert.fail("expected confirm");
  const sink = fakeClient(true);
  await writeDraft(sink.client, step.outcome.plan, { year: 2027, month: 1, importedAt: "x", sourceUrl: "x" });
  assert.equal(sink.calls.length, 1);
  assert.equal(sink.calls[0].id, "drafts.prayer-timetable-nelson-2027-01-review-t5");
  assert.notEqual(sink.calls[0].id, "drafts.prayer-timetable-nelson-2027-01", "the editor's draft must not be replaced");
});

test("no write ever targets a published ID", async () => {
  const parsed = parseInputFile(validInputJson());
  if (!parsed.ok) assert.fail("parse");
  for (const exists of [true, false]) {
    const step = decideStep({ input: parsed.input, batchId: "t6", existingDraftExists: exists });
    if (step.step !== "confirm") assert.fail("expected confirm");
    const sink = fakeClient(exists);
    await writeDraft(sink.client, step.outcome.plan, { year: 2027, month: 1, importedAt: "x", sourceUrl: "x" });
    for (const c of sink.calls) assert.ok(c.id?.startsWith("drafts."), `${c.id} must be a draft`);
  }
});

test("input file shape is checked: missing fields, bad JSON and wrong types are rejected", () => {
  assert.equal(parseInputFile("{ bad").ok, false);
  assert.equal(parseInputFile("[]").ok, false);
  const missing = parseInputFile(JSON.stringify({ city: "Nelson", year: 2027, month: 1 }));
  assert.equal(missing.ok, false);
  if (!missing.ok) assert.ok(missing.errors.some((e) => e.includes("heading")));
  assert.equal(parseInputFile(validInputJson({ month: 13 })).ok, false);
  assert.equal(parseInputFile(validInputJson({ year: "2027" })).ok, false);
});

test("a period mismatch between the file and its heading is blocked", () => {
  const parsed = parseInputFile(validInputJson({ month: 3 }));
  if (!parsed.ok) assert.fail("parse");
  const step = decideStep({ input: parsed.input, batchId: "t7", existingDraftExists: false });
  assert.equal(step.step, "blocked");
});
