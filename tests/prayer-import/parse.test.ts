import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFianzMonthlyTable, parseHeading } from "../../src/lib/prayer-import/parse.ts";
import { to24Hour, isRealDate } from "../../src/lib/prayer-import/validate.ts";
import { AUCKLAND_JAN_2027_ROWS, HEADING, sourceText } from "./fixtures.ts";

test("parses the heading for city and month", () => {
  const h = parseHeading(HEADING);
  assert.equal(h.city, "Auckland");
  assert.deepEqual(h.period, { year: 2027, month: 1 });
});

test("parses a complete official-style monthly table", () => {
  const result = parseFianzMonthlyTable(sourceText(HEADING, AUCKLAND_JAN_2027_ROWS), "Auckland");
  assert.equal(result.ok, true, JSON.stringify(result.issues));
  assert.equal(result.rows.length, 31);
  assert.deepEqual(result.period, { year: 2027, month: 1 });
});

test("rejects a source for a different city than requested", () => {
  const result = parseFianzMonthlyTable(sourceText(HEADING, AUCKLAND_JAN_2027_ROWS), "Nelson");
  assert.equal(result.ok, false);
  assert.ok(result.issues.some((i) => i.code === "city-mismatch"));
});

test("fails safely when the heading is missing", () => {
  const result = parseFianzMonthlyTable(AUCKLAND_JAN_2027_ROWS.join("\n"), "Auckland");
  assert.equal(result.ok, false);
  assert.ok(result.issues.some((i) => i.code === "period-not-found"));
});

test("reports an empty or incomplete source", () => {
  const result = parseFianzMonthlyTable(HEADING, "Auckland");
  assert.equal(result.ok, false);
  assert.ok(result.issues.some((i) => i.code === "no-rows-found"));
});

test("reports a row with the wrong number of cells as a layout change", () => {
  const rows = [...AUCKLAND_JAN_2027_ROWS];
  rows[4] = "| 5 | Tue | 04:18 AM | 06:08 AM | 01:26 PM | 05:18 PM | 08:44 PM |";
  const result = parseFianzMonthlyTable(sourceText(HEADING, rows), "Auckland");
  assert.equal(result.ok, false);
  assert.ok(result.issues.some((i) => i.code === "unexpected-column-count"));
});

test("reports an unrecognised weekday", () => {
  const rows = [...AUCKLAND_JAN_2027_ROWS];
  rows[0] = "| 1 | Funday | 04:14 AM | 06:06 AM | 01:24 PM | 05:16 PM | 08:43 PM | 10:35 PM |";
  const result = parseFianzMonthlyTable(sourceText(HEADING, rows), "Auckland");
  assert.equal(result.ok, false);
  assert.ok(result.issues.some((i) => i.code === "invalid-weekday"));
});

test("converts 12-hour times to 24-hour HH:mm", () => {
  assert.equal(to24Hour("04:14 AM"), "04:14");
  assert.equal(to24Hour("12:05 AM"), "00:05");
  assert.equal(to24Hour("12:30 PM"), "12:30");
  assert.equal(to24Hour("01:24 PM"), "13:24");
  assert.equal(to24Hour("10:35 pm"), "22:35");
});

test("rejects invalid time values", () => {
  assert.equal(to24Hour("13:00 PM"), null);
  assert.equal(to24Hour("00:30 AM"), null);
  assert.equal(to24Hour("09:61 AM"), null);
  assert.equal(to24Hour("9am"), null);
  assert.equal(to24Hour(""), null);
});

test("accepts only real calendar dates", () => {
  assert.equal(isRealDate(2027, 2, 28), true);
  assert.equal(isRealDate(2027, 2, 29), false);
  assert.equal(isRealDate(2028, 2, 29), true);
  assert.equal(isRealDate(2027, 4, 31), false);
});
