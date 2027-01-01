import { PRAYER_FIELDS, type ImportIssue, type RawDayRow, type TimetableDay, type ValidationResult } from "./types.ts";

/**
 * Converts "04:14 AM" or "1:24 PM" to 24-hour "04:14" / "13:24".
 * Returns null for anything that is not a valid 12-hour time.
 */
export function to24Hour(value: string): string | null {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  const hour12 = Number(match[1]);
  const minute = Number(match[2]);
  if (hour12 < 1 || hour12 > 12 || minute > 59) return null;
  const period = match[3].toUpperCase();
  const hour24 = (hour12 % 12) + (period === "PM" ? 12 : 0);
  return `${String(hour24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** Valid calendar date check. Rejects 31 Feb and similar. */
export function isRealDate(year: number, month: number, day: number): boolean {
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

/** Day-of-week (Mon..Sun) for a real date, so the printed weekday can be checked. */
function weekdayOf(year: number, month: number, day: number): string {
  const names = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  return names[new Date(Date.UTC(year, month - 1, day, 12)).getUTCDay()];
}

/** Minutes since midnight for an HH:mm string. Used to check prayer order within a day. */
function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Validates parsed rows for one calendar month and converts them to TimetableDay.
 *
 * Checks: real dates within the stated month, no duplicate days, all six times
 * present and valid, printed weekday matching the real weekday, and prayer times
 * in a plausible order within a day (Fajr < Sunrise < Dhuhr < Asr < Maghrib < Isha).
 * An out-of-order day is an error, because it usually means a misread table.
 *
 * Nothing is filled in or guessed. A bad cell makes the whole import invalid.
 */
export function validateMonth(rows: RawDayRow[], period: { year: number; month: number }): ValidationResult {
  const issues: ImportIssue[] = [];
  const days: TimetableDay[] = [];
  const seen = new Set<string>();

  for (const row of rows) {
    const dayNumber = Number(row.day);
    if (!isRealDate(period.year, period.month, dayNumber)) {
      issues.push({ severity: "error", code: "invalid-date", message: `Day ${row.day} does not exist in that month.` });
      continue;
    }
    const date = `${period.year}-${String(period.month).padStart(2, "0")}-${String(dayNumber).padStart(2, "0")}`;

    if (seen.has(date)) {
      issues.push({ severity: "error", code: "duplicate-date", message: `${date} appears more than once in the source table.` });
      continue;
    }
    seen.add(date);

    if (weekdayOf(period.year, period.month, dayNumber) !== row.weekday.toLowerCase().slice(0, 3)) {
      issues.push({
        severity: "warning",
        code: "weekday-mismatch",
        message: `${date} is printed as ${row.weekday}, but that date falls on a different weekday. Check the source.`,
      });
    }

    const converted = row.times.map((t) => to24Hour(t));
    const badIndex = converted.findIndex((t) => t === null);
    if (badIndex !== -1) {
      issues.push({
        severity: "error",
        code: "invalid-time",
        message: `${date}: the ${PRAYER_FIELDS[badIndex]} time "${row.times[badIndex]}" is not a valid time.`,
      });
      continue;
    }

    const day: TimetableDay = {
      date,
      fajr: converted[0]!,
      sunrise: converted[1]!,
      dhuhr: converted[2]!,
      asr: converted[3]!,
      maghrib: converted[4]!,
      isha: converted[5]!,
    };

    const ordered = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"] as const;
    for (let i = 1; i < ordered.length; i++) {
      if (minutesOf(day[ordered[i]]) <= minutesOf(day[ordered[i - 1]])) {
        issues.push({
          severity: "error",
          code: "out-of-order",
          message: `${date}: ${ordered[i]} (${day[ordered[i]]}) is not after ${ordered[i - 1]} (${day[ordered[i - 1]]}). The table may have been misread.`,
        });
        break;
      }
    }

    days.push(day);
  }

  const expectedDays = new Date(Date.UTC(period.year, period.month, 0)).getUTCDate();
  if (days.length !== expectedDays && !issues.some((i) => i.severity === "error")) {
    issues.push({
      severity: "error",
      code: "incomplete-month",
      message: `The table has ${days.length} valid days, but ${period.year}-${String(period.month).padStart(2, "0")} has ${expectedDays}. The source may be incomplete.`,
    });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  const ok = !issues.some((i) => i.severity === "error");
  return { ok, days: ok ? days : [], issues };
}
