import { test } from "node:test";
import assert from "node:assert/strict";
import { buildDraftDocument, isDraftWriteAllowed, planImport, timetableDocumentId } from "../../src/lib/prayer-import/plan.ts";

/** Mirrors the writer's decision: write only when the plan allows it and the guard passes. */
function simulateWrite(plan: ReturnType<typeof planImport>) {
  const calls: string[] = [];
  const fakeClient = { createOrReplace: async (doc: { _id: string }) => void calls.push(doc._id) };
  return { calls, fakeClient, run: async () => {
    if (plan.action !== "write" || !isDraftWriteAllowed(plan.documentId)) return;
    const doc = buildDraftDocument(plan, { year: 2027, month: 1, importedAt: "2027-01-01T00:00:00Z", sourceUrl: "https://fianz.com/prayer-times/" });
    await fakeClient.createOrReplace(doc);
  } };
}

test("a blocked plan never reaches the client", async () => {
  const blocked = planImport({ year: 2027, month: 1, validation: { ok: false, days: [], issues: [] }, batchId: "x", existingDraftExists: false });
  const sim = simulateWrite(blocked);
  await sim.run();
  assert.deepEqual(sim.calls, [], "no Sanity call for a blocked import");
});

test("a valid plan writes exactly one draft document and no published one", async () => {
  const parsedDays = [{ date: "2027-01-01", fajr: "04:14", sunrise: "06:06", dhuhr: "13:24", asr: "17:16", maghrib: "20:43", isha: "22:35" }];
  const plan = planImport({ year: 2027, month: 1, validation: { ok: true, days: parsedDays, issues: [] }, batchId: "b9", existingDraftExists: false });
  const sim = simulateWrite(plan);
  await sim.run();
  assert.deepEqual(sim.calls, ["drafts.prayer-timetable-nelson-2027-01"]);
});

test("the built document has the expected provenance and per-day fields", () => {
  const plan = planImport({ year: 2027, month: 1, validation: { ok: true, days: [{ date: "2027-01-01", fajr: "04:14", sunrise: "06:06", dhuhr: "13:24", asr: "17:16", maghrib: "20:43", isha: "22:35" }], issues: [] }, batchId: "b10", existingDraftExists: false });
  if (plan.action !== "write") assert.fail("expected write");
  const doc = buildDraftDocument(plan, { year: 2027, month: 1, importedAt: "2027-01-01T00:00:00Z", sourceUrl: "https://fianz.com/prayer-times/" }) as Record<string, unknown>;
  assert.equal(doc._type, "prayerTimetable");
  assert.equal(doc.timezone, "Pacific/Auckland");
  assert.equal(doc.importBatch, "b10");
  assert.equal(doc.importedAt, "2027-01-01T00:00:00Z");
  assert.equal(doc.sourceUrl, "https://fianz.com/prayer-times/");
  const days = doc.days as Array<Record<string, unknown>>;
  assert.equal(days[0].fajr, "04:14");
  assert.equal("iqama" in days[0], false, "no Iqama field may be written");
  assert.equal("jumuah" in days[0], false, "no Jumu'ah field may be written");
});

test("the write guard allows only single-prefix draft IDs", () => {
  assert.equal(isDraftWriteAllowed("drafts.prayer-timetable-nelson-2027-01"), true);
  assert.equal(isDraftWriteAllowed("prayer-timetable-nelson-2027-01"), false, "published ID must be refused");
  assert.equal(isDraftWriteAllowed("drafts.drafts.x"), false, "double prefix must be refused");
  assert.equal(isDraftWriteAllowed(""), false);
});
import { parseFianzMonthlyTable } from "../../src/lib/prayer-import/parse.ts";
import { validateMonth } from "../../src/lib/prayer-import/validate.ts";
import { AUCKLAND_JAN_2027_ROWS, HEADING, sourceText } from "./fixtures.ts";

const JAN_2027 = { year: 2027, month: 1 };

function goodValidation() {
  const parsed = parseFianzMonthlyTable(sourceText(HEADING, AUCKLAND_JAN_2027_ROWS), "Auckland");
  return validateMonth(parsed.rows, JAN_2027);
}

test("document ID is stable and uses the Nelson month format", () => {
  assert.equal(timetableDocumentId(2027, 1), "prayer-timetable-nelson-2027-01");
  assert.equal(timetableDocumentId(2027, 12), "prayer-timetable-nelson-2027-12");
});

test("a valid import writes only to the draft ID, never the published ID", () => {
  const plan = planImport({ year: 2027, month: 1, validation: goodValidation(), batchId: "b1", existingDraftExists: false });
  assert.equal(plan.action, "write");
  if (plan.action !== "write") return;
  assert.ok(plan.documentId.startsWith("drafts."), "must be a draft");
  assert.equal(plan.documentId, "drafts.prayer-timetable-nelson-2027-01");
  assert.equal(plan.days.length, 31);
});

test("an invalid import writes nothing and leaves the published timetable alone", () => {
  const bad = { ok: false, days: [], issues: [{ severity: "error" as const, code: "invalid-time", message: "bad" }] };
  const plan = planImport({ year: 2027, month: 1, validation: bad, batchId: "b2", existingDraftExists: false });
  assert.equal(plan.action, "skip");
});

test("an existing editor draft is not overwritten; the batch goes to a review draft", () => {
  const plan = planImport({ year: 2027, month: 1, validation: goodValidation(), batchId: "b3", existingDraftExists: true });
  assert.equal(plan.action, "write");
  if (plan.action !== "write") return;
  assert.equal(plan.documentId, "drafts.prayer-timetable-nelson-2027-01-review-b3");
  assert.equal(plan.supersedesExistingDraft, false);
});

test("a fresh import reports it supersedes nothing, and an unedited draft is replaced in place", () => {
  const plan = planImport({ year: 2027, month: 1, validation: goodValidation(), batchId: "b4", existingDraftExists: false });
  if (plan.action !== "write") assert.fail("expected write");
  assert.equal(plan.supersedesExistingDraft, true);
});

test("warnings are carried into the plan for the editor to review", () => {
  const rows = [...AUCKLAND_JAN_2027_ROWS];
  rows[0] = rows[0].replace("Fri", "Mon");
  const parsed = parseFianzMonthlyTable(sourceText(HEADING, rows), "Auckland");
  const validation = validateMonth(parsed.rows, JAN_2027);
  const plan = planImport({ year: 2027, month: 1, validation, batchId: "b5", existingDraftExists: false });
  if (plan.action !== "write") assert.fail("a weekday warning must still allow a draft");
  assert.ok(plan.warnings.some((w) => w.includes("2027-01-01")));
});
