import { test } from "node:test";
import assert from "node:assert/strict";
import { runImport } from "../../src/lib/prayer-import/run.ts";
import { AUCKLAND_JAN_2027_ROWS, HEADING, sourceText } from "./fixtures.ts";

/** Nelson fixture: the same layout as the live page, with the heading set to Nelson. */
const NELSON_HEADING = HEADING.replace("Auckland", "Nelson");
const NELSON_ROWS = AUCKLAND_JAN_2027_ROWS;

test("a valid Nelson source produces a draft-ready outcome with no writes claimed", () => {
  const out = runImport({ sourceText: sourceText(NELSON_HEADING, NELSON_ROWS), batchId: "batch-1", existingDraftExists: false });
  assert.equal(out.status, "draft-ready", out.summary);
  assert.equal(out.plan.action, "write");
  assert.match(out.summary, /Review it in Sanity Studio before publishing/);
});

test("an Auckland source is refused for the Nelson import", () => {
  const out = runImport({ sourceText: sourceText(HEADING, NELSON_ROWS), batchId: "batch-2", existingDraftExists: false });
  assert.equal(out.status, "blocked");
  assert.equal(out.plan.action, "skip");
  assert.ok(out.issues.some((i) => i.code === "city-mismatch"));
});

test("a source for a different month than requested is blocked", () => {
  const out = runImport({
    sourceText: sourceText(NELSON_HEADING, NELSON_ROWS),
    batchId: "batch-3",
    existingDraftExists: false,
    expectedPeriod: { year: 2027, month: 2 },
  });
  assert.equal(out.status, "blocked");
  assert.ok(out.issues.some((i) => i.code === "period-mismatch"));
});

test("a damaged source is blocked and the summary says the published timetable is unchanged", () => {
  const rows = [...NELSON_ROWS];
  rows[6] = "| 7 | Thu | 04:20 AM | 06:10 AM | 01:27 PM | 05:18 PM | 08:44 PM |";
  const out = runImport({ sourceText: sourceText(NELSON_HEADING, rows), batchId: "batch-4", existingDraftExists: false });
  assert.equal(out.status, "blocked");
  assert.equal(out.plan.action, "skip");
  assert.match(out.summary, /published timetable is unchanged/);
});

test("an incomplete copy of the page is blocked rather than partly imported", () => {
  const out = runImport({ sourceText: sourceText(NELSON_HEADING, NELSON_ROWS.slice(0, 20)), batchId: "batch-5", existingDraftExists: false });
  assert.equal(out.status, "blocked");
  assert.ok(out.issues.some((i) => i.code === "incomplete-month"));
});

test("empty or unrecognisable input is blocked with an understandable message", () => {
  const out = runImport({ sourceText: "<html>not a timetable</html>", batchId: "batch-6", existingDraftExists: false });
  assert.equal(out.status, "blocked");
  assert.ok(out.issues.length > 0);
  assert.ok(out.issues.every((i) => i.message.length > 10));
});

test("an existing editor draft routes the new import to a review draft", () => {
  const out = runImport({ sourceText: sourceText(NELSON_HEADING, NELSON_ROWS), batchId: "batch-7", existingDraftExists: true });
  assert.equal(out.status, "draft-ready");
  if (out.plan.action !== "write") assert.fail("expected write");
  assert.match(out.plan.documentId, /-review-batch-7$/);
});
