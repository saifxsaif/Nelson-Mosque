import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFianzMonthlyTable } from "../../src/lib/prayer-import/parse.ts";
import { validateMonth } from "../../src/lib/prayer-import/validate.ts";
import { AUCKLAND_JAN_2027_ROWS, HEADING, sourceText } from "./fixtures.ts";

const JAN_2027 = { year: 2027, month: 1 };

function validRows() {
  const parsed = parseFianzMonthlyTable(sourceText(HEADING, AUCKLAND_JAN_2027_ROWS), "Auckland");
  assert.equal(parsed.ok, true, "fixture must parse");
  return parsed.rows;
}

test("valid month converts to 31 ordered days with 24-hour times", () => {
  const result = validateMonth(validRows(), JAN_2027);
  assert.equal(result.ok, true, JSON.stringify(result.issues));
  assert.equal(result.days.length, 31);
  assert.deepEqual(result.days[0], {
    date: "2027-01-01",
    fajr: "04:14",
    sunrise: "06:06",
    dhuhr: "13:24",
    asr: "17:16",
    maghrib: "20:43",
    isha: "22:35",
  });
});

test("every converted day keeps the source order Fajr < Sunrise < Dhuhr < Asr < Maghrib < Isha", () => {
  const result = validateMonth(validRows(), JAN_2027);
  for (const d of result.days) {
    const seq = [d.fajr, d.sunrise, d.dhuhr, d.asr, d.maghrib, d.isha];
    for (let i = 1; i < seq.length; i++) assert.ok(seq[i] > seq[i - 1], `${d.date}: ${seq[i]} after ${seq[i - 1]}`);
  }
});

test("an invalid time makes the whole import invalid and returns no days", () => {
  const rows = validRows();
  rows[10].times[2] = "25:99 PM";
  const result = validateMonth(rows, JAN_2027);
  assert.equal(result.ok, false);
  assert.equal(result.days.length, 0, "no partial data may be returned");
  assert.ok(result.issues.some((i) => i.code === "invalid-time"));
});

test("a duplicate date is reported and blocks the import", () => {
  const rows = [...validRows(), validRows()[0]];
  const result = validateMonth(rows, JAN_2027);
  assert.equal(result.ok, false);
  assert.equal(result.days.length, 0);
  assert.ok(result.issues.some((i) => i.code === "duplicate-date" && i.message.includes("2027-01-01")));
});

test("an impossible day for the month is reported", () => {
  const rows = [...validRows(), { day: "31", weekday: "Sun", times: ["04:00 AM", "06:00 AM", "01:00 PM", "05:00 PM", "08:00 PM", "10:00 PM"] }];
  const feb = validateMonth(rows.slice(0, 31), { year: 2027, month: 2 });
  assert.equal(feb.ok, false);
  assert.ok(feb.issues.some((i) => i.code === "invalid-date"));
});

test("an incomplete month is reported and blocks the import", () => {
  const result = validateMonth(validRows().slice(0, 30), JAN_2027);
  assert.equal(result.ok, false);
  assert.equal(result.days.length, 0);
  assert.ok(result.issues.some((i) => i.code === "incomplete-month"));
});

test("out-of-order prayer times are reported as a likely misread", () => {
  const rows = validRows();
  rows[4].times = ["08:00 PM", "06:08 AM", "01:26 PM", "05:18 PM", "08:44 PM", "10:34 PM"];
  const result = validateMonth(rows, JAN_2027);
  assert.equal(result.ok, false);
  assert.ok(result.issues.some((i) => i.code === "out-of-order"));
});

test("a printed weekday that does not match the real date is a warning, not a block", () => {
  const rows = validRows();
  rows[0].weekday = "Mon";
  const result = validateMonth(rows, JAN_2027);
  assert.ok(result.issues.some((i) => i.code === "weekday-mismatch" && i.severity === "warning"));
  assert.equal(result.ok, true, "a weekday warning alone must not block a draft");
  assert.equal(result.days.length, 31);
});

test("February in a leap year is accepted with 29 days", () => {
  const rows = [];
  for (let d = 1; d <= 29; d++) {
    rows.push({ day: String(d), weekday: "Mon", times: ["04:00 AM", "06:00 AM", "01:00 PM", "05:00 PM", "08:00 PM", "10:00 PM"] });
  }
  const result = validateMonth(rows, { year: 2028, month: 2 });
  assert.equal(result.days.length, 29);
});
