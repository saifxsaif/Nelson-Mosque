/**
 * Types for the FiANZ prayer timetable importer (Milestone 2).
 *
 * Fields mirror what the official FiANZ monthly table publishes: Fajr, Sunrise,
 * Zuhr (Dhuhr), Asr, Maghrib and Isha. The source does not publish Iqama or
 * Jumu'ah times, so no field exists for them here. Iqama must never be derived
 * from Adhan or any other value.
 */

/** Times are stored as 24-hour HH:mm strings, exactly as the source shows them after conversion. */
export type TimeOfDay = string;

export type PrayerField = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export const PRAYER_FIELDS: readonly PrayerField[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

/** One calendar day as read from the source table, before validation. */
export type RawDayRow = {
  /** Day of month as printed in the table, e.g. "1". */
  day: string;
  /** Weekday abbreviation as printed, e.g. "Fri". */
  weekday: string;
  /** Six time cells in table order: fajr, sunrise, dhuhr, asr, maghrib, isha. */
  times: string[];
};

/** A validated day. All times are HH:mm in Nelson local time. */
export type TimetableDay = {
  /** YYYY-MM-DD in Pacific/Auckland. */
  date: string;
  fajr: TimeOfDay;
  sunrise: TimeOfDay;
  dhuhr: TimeOfDay;
  asr: TimeOfDay;
  maghrib: TimeOfDay;
  isha: TimeOfDay;
};

export type ImportIssue = {
  severity: "error" | "warning";
  /** Short machine-readable code, e.g. "duplicate-date". */
  code: string;
  /** Plain-language message an editor can act on. */
  message: string;
  /** Source row number (1-based) when the problem is tied to one row. */
  row?: number;
};

export type ParseResult = {
  ok: boolean;
  /** Year and month the table covers, if it could be identified. */
  period?: { year: number; month: number };
  rows: RawDayRow[];
  issues: ImportIssue[];
};

export type ValidationResult = {
  /** True only when there are no errors. Warnings do not block a draft. */
  ok: boolean;
  days: TimetableDay[];
  issues: ImportIssue[];
};
