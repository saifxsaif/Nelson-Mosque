import { test } from "node:test";
import assert from "node:assert/strict";
import { formatNelsonDate, nelsonDateString } from "../src/lib/nelson-time.ts";

// Nelson (Pacific/Auckland) is UTC+13 during NZDT (daylight saving) and UTC+12 during NZST.
// Instants are given in UTC so the result never depends on the machine's timezone.

test("Nelson midnight in daylight saving (NZDT, UTC+13) starts the new date", () => {
  // 2027-01-03 00:00 NZDT is 2027-01-02 11:00 UTC.
  assert.equal(nelsonDateString(new Date("2027-01-02T10:59:59Z")), "2027-01-02");
  assert.equal(nelsonDateString(new Date("2027-01-02T11:00:00Z")), "2027-01-03");
  assert.equal(nelsonDateString(new Date("2027-01-02T11:00:01Z")), "2027-01-03");
});

test("Nelson midnight outside daylight saving (NZST, UTC+12) starts the new date", () => {
  // 2026-06-01 00:00 NZST is 2026-05-31 12:00 UTC.
  assert.equal(nelsonDateString(new Date("2026-05-31T11:59:59Z")), "2026-05-31");
  assert.equal(nelsonDateString(new Date("2026-05-31T12:00:00Z")), "2026-06-01");
});

test("UTC date differs from Nelson date during the morning hours in Nelson", () => {
  // 2027-01-03 08:00 NZDT is 2027-01-02 19:00 UTC: UTC still says the 2nd, Nelson says the 3rd.
  const instant = new Date("2027-01-02T19:00:00Z");
  assert.equal(instant.toISOString().slice(0, 10), "2027-01-02");
  assert.equal(nelsonDateString(instant), "2027-01-03");
});

test("DST end boundary is handled (NZDT ends on the first Sunday of April)", () => {
  // DST ends on Sunday 2027-04-04 at 03:00 NZDT (2027-04-03 14:00 UTC). The Nelson
  // calendar date is 2027-04-04 on both sides of the change, so the date must not jump.
  assert.equal(nelsonDateString(new Date("2027-04-03T13:59:59Z")), "2027-04-04");
  assert.equal(nelsonDateString(new Date("2027-04-03T14:00:00Z")), "2027-04-04");
  assert.equal(nelsonDateString(new Date("2027-04-03T15:00:00Z")), "2027-04-04");
});

test("formatNelsonDate renders the Nelson weekday for the instant", () => {
  // 2027-01-02 is a Saturday. 2027-01-02T12:00Z is 2027-01-03 01:00 in Nelson: Sunday.
  assert.match(formatNelsonDate("2027-01-02T12:00:00Z", { weekday: "long" }), /Sunday/);
  // 2027-01-02T11:00Z is 2027-01-03 00:00 NZDT, so still Sunday; 10:59Z is Saturday 23:59.
  assert.match(formatNelsonDate("2027-01-02T10:59:00Z", { weekday: "long" }), /Saturday/);
});
