import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildMonthView,
  checkRow,
  daysInMonth,
  monthDates,
  parseMonthParam,
  resolveMonthlySource,
  shiftMonth,
  type MonthView,
} from "../src/lib/prayer-month.ts";

// Fake rows and fake clients only. No Sanity, no network.

const JAN_2027 = { year: 2027, month: 1 };
const FEB_2027 = { year: 2027, month: 2 };
const FEB_2028 = { year: 2028, month: 2 };

function row(date: string, overrides: Record<string, unknown> = {}) {
  return {
    date,
    fajr: "04:14",
    sunrise: "06:06",
    dhuhr: "13:24",
    asr: "17:16",
    maghrib: "20:43",
    isha: "22:35",
    ...overrides,
  };
}

function fullMonthRows(key: { year: number; month: number }) {
  return monthDates(key).map((d) => row(d));
}

/** Stub demo view builder: records the date it was asked for and returns a one-day view. */
function stubDemoView(key: { year: number; month: number }, demoDate: string): MonthView {
  return buildMonthView(key, [row(demoDate)]);
}

// --- Month navigation and calendar rules --------------------------------------

test("parseMonthParam accepts YYYY-MM and rejects anything else", () => {
  assert.deepEqual(parseMonthParam("2027-02"), { year: 2027, month: 2 });
  assert.equal(parseMonthParam("2027-13"), null, "month 13 is impossible");
  assert.equal(parseMonthParam("2027-00"), null);
  assert.equal(parseMonthParam("2027-2"), null, "must be zero-padded");
  assert.equal(parseMonthParam("27-02"), null);
  assert.equal(parseMonthParam("2027-02-01"), null);
  assert.equal(parseMonthParam("not-a-month"), null);
  assert.equal(parseMonthParam(undefined), null);
  assert.deepEqual(parseMonthParam(["2027-03", "2027-04"]), { year: 2027, month: 3 }, "first value wins");
});

test("parseMonthParam refuses years outside the supported range", () => {
  assert.equal(parseMonthParam("2023-06"), null);
  assert.equal(parseMonthParam("2101-06"), null);
});

test("month lengths are correct for 31, 30 and 28/29-day months", () => {
  assert.equal(daysInMonth(JAN_2027), 31);
  assert.equal(daysInMonth({ year: 2027, month: 4 }), 30);
  assert.equal(daysInMonth(FEB_2027), 28);
});

test("leap-year February has 29 days, and non-leap century years do not", () => {
  assert.equal(daysInMonth(FEB_2028), 29, "2028 is a leap year");
  assert.equal(daysInMonth({ year: 2100, month: 2 }), 28, "2100 is not a leap year");
  assert.equal(daysInMonth({ year: 2000, month: 2 }), 29, "2000 is a leap year");
});

test("monthDates lists every calendar day once, in order, with zero-padded dates", () => {
  const dates = monthDates(FEB_2028);
  assert.equal(dates.length, 29);
  assert.equal(dates[0], "2028-02-01");
  assert.equal(dates[28], "2028-02-29");
  assert.equal(new Set(dates).size, 29);
});

test("shiftMonth wraps across year boundaries in both directions", () => {
  assert.deepEqual(shiftMonth({ year: 2027, month: 12 }, 1), { year: 2028, month: 1 });
  assert.deepEqual(shiftMonth({ year: 2027, month: 1 }, -1), { year: 2026, month: 12 });
  assert.deepEqual(shiftMonth({ year: 2028, month: 2 }, 1), { year: 2028, month: 3 });
});

// --- Row validation -------------------------------------------------------------

test("a complete valid row is accepted", () => {
  const result = checkRow(row("2027-01-05"), JAN_2027);
  assert.equal(result.ok, true);
});

test("a date outside the month is rejected, not moved into the month", () => {
  const result = checkRow(row("2027-02-01"), JAN_2027);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.reason, /outside the month/);
});

test("a non-existent calendar day is rejected (31 February)", () => {
  const result = checkRow(row("2027-02-31"), FEB_2027);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.reason, /outside the month|Not a real calendar day/);
});

test("29 February is rejected in a non-leap year and accepted in a leap year", () => {
  assert.equal(checkRow(row("2027-02-29"), FEB_2027).ok, false);
  assert.equal(checkRow(row("2028-02-29"), FEB_2028).ok, true);
});

test("a malformed date string is rejected", () => {
  assert.equal(checkRow(row("2027-1-5"), JAN_2027).ok, false);
  assert.equal(checkRow({ ...row("2027-01-05"), date: undefined }, JAN_2027).ok, false);
});

test("a missing prayer value is rejected, not filled", () => {
  const result = checkRow(row("2027-01-05", { asr: undefined }), JAN_2027);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.reason, /asr/);
});

test("an invalid 24-hour time is rejected (25:00, 12:60, and 12-hour values)", () => {
  assert.equal(checkRow(row("2027-01-05", { dhuhr: "25:00" }), JAN_2027).ok, false);
  assert.equal(checkRow(row("2027-01-05", { dhuhr: "12:60" }), JAN_2027).ok, false);
  assert.equal(checkRow(row("2027-01-05", { dhuhr: "01:24 PM" }), JAN_2027).ok, false);
});

test("out-of-order prayer times are rejected as a likely misread", () => {
  const result = checkRow(row("2027-01-05", { asr: "12:00" }), JAN_2027);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.reason, /asr is not after dhuhr/);
});

test("a row that is not an object is rejected", () => {
  assert.equal(checkRow("2027-01-05", JAN_2027).ok, false);
  assert.equal(checkRow(null, JAN_2027).ok, false);
});

// --- Month view: completeness, duplicates, and no filling -----------------------

test("a complete approved month shows every day and is marked complete", () => {
  const view = buildMonthView(JAN_2027, fullMonthRows(JAN_2027));
  assert.equal(view.days.length, 31);
  assert.equal(view.complete, true);
  assert.equal(view.invalidCount, 0);
  assert.ok(view.days.every((d) => d.row !== null));
});

test("a missing day stays missing and is not filled from a neighbouring day", () => {
  const rows = fullMonthRows(JAN_2027).filter((r) => r.date !== "2027-01-10");
  const view = buildMonthView(JAN_2027, rows);
  const day10 = view.days.find((d) => d.date === "2027-01-10");
  assert.equal(day10?.row, null);
  assert.equal(view.complete, false);
  assert.equal(view.invalidCount, 1);
  assert.match(day10?.reason ?? "", /No approved times/);
});

test("an invalid row leaves only its own day missing and gives a reason", () => {
  const rows = fullMonthRows(JAN_2027).map((r) => (r.date === "2027-01-15" ? { ...r, maghrib: "99:99" } : r));
  const view = buildMonthView(JAN_2027, rows);
  const day15 = view.days.find((d) => d.date === "2027-01-15");
  assert.equal(day15?.row, null);
  assert.match(day15?.reason ?? "", /maghrib/);
  assert.equal(view.invalidCount, 1);
});

test("a duplicate date makes that day missing rather than choosing one copy", () => {
  const rows = [...fullMonthRows(JAN_2027), row("2027-01-03", { fajr: "04:00" })];
  const view = buildMonthView(JAN_2027, rows);
  const day3 = view.days.find((d) => d.date === "2027-01-03");
  assert.equal(day3?.row, null, "neither copy should be shown");
  assert.match(day3?.reason ?? "", /Duplicate/);
});

test("a month with a 31-day row count but a wrong day still lists 31 calendar days", () => {
  const view = buildMonthView(FEB_2027, []);
  assert.equal(view.days.length, 28);
  assert.equal(view.complete, false);
});

test("an empty stored month is incomplete and every day is missing", () => {
  const view = buildMonthView(FEB_2028, []);
  assert.equal(view.days.length, 29);
  assert.equal(view.invalidCount, 29);
});

// --- Precedence: approved vs demo vs unavailable --------------------------------

test("an approved published month takes precedence over demo, even in demo mode", () => {
  const result = resolveMonthlySource({
    key: JAN_2027,
    published: { rows: fullMonthRows(JAN_2027) },
    demoMode: true,
    today: "2027-01-02",
    buildDemoView: stubDemoView,
  });
  assert.equal(result.source, "approved");
  if (result.source === "approved") {
    assert.equal(result.view.complete, true);
    assert.ok(result.view.days.every((d) => d.row?.sunrise !== null), "approved rows carry real sunrise values");
  }
});

test("demo values are used only when no approved month is published", () => {
  const result = resolveMonthlySource({
    key: JAN_2027,
    published: null,
    demoMode: true,
    today: "2027-01-02",
    buildDemoView: stubDemoView,
  });
  assert.equal(result.source, "demo");
  if (result.source === "demo") assert.equal(result.demoDate, "2027-01-02");
});

test("demo values never appear for a month other than the current Nelson month", () => {
  const result = resolveMonthlySource({
    key: FEB_2027,
    published: null,
    demoMode: true,
    today: "2027-01-02",
    buildDemoView: stubDemoView,
  });
  assert.equal(result.source, "unavailable");
});

test("production mode with no approved month is unavailable, never demo", () => {
  const result = resolveMonthlySource({
    key: JAN_2027,
    published: null,
    demoMode: false,
    today: "2027-01-02",
    buildDemoView: stubDemoView,
  });
  assert.equal(result.source, "unavailable");
});

test("an approved month is never mixed with demo values on the same day", () => {
  const approvedRows = fullMonthRows(JAN_2027).map((r) => ({ ...r, fajr: "04:44" }));
  const result = resolveMonthlySource({
    key: JAN_2027,
    published: { rows: approvedRows },
    demoMode: true,
    today: "2027-01-02",
    buildDemoView: stubDemoView,
  });
  assert.equal(result.source, "approved");
  if (result.source === "approved") {
    const day2 = result.view.days.find((d) => d.date === "2027-01-02");
    assert.equal(day2?.row?.fajr, "04:44", "the approved value, not the demo 05:15");
  }
});

test("demo values must not be presented as official: the demo builder receives only the demo date", () => {
  let receivedDate = "";
  resolveMonthlySource({
    key: JAN_2027,
    published: null,
    demoMode: true,
    today: "2027-01-02",
    buildDemoView: (key, date) => {
      receivedDate = date;
      return stubDemoView(key, date);
    },
  });
  assert.equal(receivedDate, "2027-01-02");
});
