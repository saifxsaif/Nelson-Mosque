/**
 * Pure monthly timetable rules. No Sanity, no React, no I/O, so each rule can be
 * tested directly.
 *
 * Source fields are the six official FiANZ values only: Fajr, Sunrise, Dhuhr
 * (Zuhr), Asr, Maghrib and Isha. Iqama, Jumu'ah and calculated times are never
 * added here.
 */

export const MONTHLY_PRAYER_FIELDS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"] as const;
export type MonthlyPrayerField = (typeof MONTHLY_PRAYER_FIELDS)[number];

export type MonthKey = { year: number; month: number };

/** Parses "YYYY-MM". Returns null for anything else, including impossible months. */
export function parseMonthParam(value: string | string[] | undefined): MonthKey | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  const match = /^(\d{4})-(\d{2})$/.exec(raw);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (year < 2024 || year > 2100 || month < 1 || month > 12) return null;
  return { year, month };
}

/** Month key for a YYYY-MM-DD Nelson date. */
export function monthKeyFromDate(date: string): MonthKey {
  return { year: Number(date.slice(0, 4)), month: Number(date.slice(5, 7)) };
}

export function formatMonthKey({ year, month }: MonthKey): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** Number of days in a month, with leap years handled by the calendar itself. */
export function daysInMonth({ year, month }: MonthKey): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Previous and next month keys, wrapping the year correctly. */
export function shiftMonth({ year, month }: MonthKey, delta: number): MonthKey {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/** Every calendar date of the month as YYYY-MM-DD, in order. */
export function monthDates(key: MonthKey): string[] {
  const count = daysInMonth(key);
  return Array.from({ length: count }, (_, i) => `${formatMonthKey(key)}-${String(i + 1).padStart(2, "0")}`);
}

/** True when a 24-hour HH:mm value is valid (00:00 to 23:59). */
export function isValidTime(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export type MonthRow = {
  date: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
};

export type RowCheck =
  | { ok: true; row: MonthRow }
  | { ok: false; date: string | null; reason: string };

/**
 * Checks one stored row against the month it belongs to. A row is accepted only when
 * its date is a real calendar day inside the month, all six times are valid 24-hour
 * values, and the prayers are in order within the day. Anything else is reported,
 * never repaired.
 */
export function checkRow(raw: unknown, key: MonthKey): RowCheck {
  if (typeof raw !== "object" || raw === null) return { ok: false, date: null, reason: "Row is not an object." };
  const r = raw as Record<string, unknown>;
  const date = typeof r.date === "string" ? r.date : null;
  const expectedPrefix = formatMonthKey(key) + "-";
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, date, reason: "Date is missing or malformed." };
  if (!date.startsWith(expectedPrefix)) return { ok: false, date, reason: "Date is outside the month." };
  const dayNumber = Number(date.slice(8, 10));
  if (dayNumber < 1 || dayNumber > daysInMonth(key)) return { ok: false, date, reason: "Not a real calendar day." };

  for (const field of MONTHLY_PRAYER_FIELDS) {
    if (!isValidTime(r[field])) return { ok: false, date, reason: `${field} is missing or not a valid 24-hour time.` };
  }

  const minutes = (v: string) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3, 5));
  const ordered = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"] as const;
  for (let i = 1; i < ordered.length; i++) {
    if (minutes(r[ordered[i]] as string) <= minutes(r[ordered[i - 1]] as string)) {
      return { ok: false, date, reason: `${ordered[i]} is not after ${ordered[i - 1]}.` };
    }
  }

  return {
    ok: true,
    row: {
      date,
      fajr: r.fajr as string,
      sunrise: r.sunrise as string,
      dhuhr: r.dhuhr as string,
      asr: r.asr as string,
      maghrib: r.maghrib as string,
      isha: r.isha as string,
    },
  };
}

export type MonthlyResult =
  | { source: "approved"; view: MonthView }
  | { source: "demo"; view: MonthView; demoDate: string }
  | { source: "unavailable"; key: MonthKey };

/**
 * Chooses the source for a month. Pure, so precedence can be tested with fake inputs.
 *
 * - A published month always wins, and only its own rows are used.
 * - Demo values are considered only when no published month exists, and only for the
 *   current Nelson date when that date is inside the requested month.
 * - Otherwise the month is unavailable.
 * Approved and demo values are never combined.
 */
export function resolveMonthlySource(args: {
  key: MonthKey;
  published: { rows: unknown[] } | null;
  demoMode: boolean;
  /** Current Nelson date, YYYY-MM-DD. */
  today: string;
  /** Builds the one-day demo view. Supplied by the caller so the demo fixture stays out of this module. */
  buildDemoView: (key: MonthKey, demoDate: string) => MonthView;
}): MonthlyResult {
  const { key, published, demoMode, today, buildDemoView } = args;
  if (published) {
    return { source: "approved", view: buildMonthView(key, published.rows) };
  }
  if (demoMode && today.startsWith(formatMonthKey(key) + "-")) {
    return { source: "demo", demoDate: today, view: buildDemoView(key, today) };
  }
  return { source: "unavailable", key };
}

/** A day as displayed. Sunrise may be null only for a demo day (see prayer-month-data.ts). */
export type MonthDisplayRow = Omit<MonthRow, "sunrise"> & { sunrise: string | null };

export type MonthView = {
  key: MonthKey;
  /** One entry per calendar day, in order. Missing or invalid days have `row: null`. */
  days: { date: string; row: MonthDisplayRow | null; reason: string | null }[];
  /** True only when every calendar day has a valid row. */
  complete: boolean;
  invalidCount: number;
};

/**
 * Builds the month view from stored rows. Each calendar day appears exactly once.
 * A day with no valid stored row is shown as missing, never filled from another day,
 * from the demo fixture, or from a calculation.
 */
export function buildMonthView(key: MonthKey, rawRows: readonly unknown[]): MonthView {
  const byDate = new Map<string, MonthRow>();
  const reasons = new Map<string, string>();
  for (const raw of rawRows) {
    const check = checkRow(raw, key);
    if (check.ok) {
      if (byDate.has(check.row.date)) {
        reasons.set(check.row.date, "Duplicate row for this date.");
        byDate.delete(check.row.date);
      } else if (!reasons.has(check.row.date)) {
        byDate.set(check.row.date, check.row);
      }
    } else if (check.date) {
      reasons.set(check.date, check.reason);
    }
  }

  const days = monthDates(key).map((date) => {
    const row = byDate.get(date) ?? null;
    return { date, row, reason: row ? null : (reasons.get(date) ?? "No approved times published for this day.") };
  });
  // Approved rows already satisfy MonthDisplayRow, since sunrise is always a string there.
  const invalidCount = days.filter((d) => d.row === null).length;
  return { key, days, complete: invalidCount === 0, invalidCount };
}
