import type { ImportIssue, ParseResult, RawDayRow } from "./types.ts";

/**
 * Parses the monthly table that the official FiANZ prayer page shows.
 *
 * Input is the plain text of the table as it appears on the page, one row per
 * line, with cells separated by "|". Example row from the live page:
 *   | 1 | Fri | 04:14 AM | 06:06 AM | 01:24 PM | 05:16 PM | 08:43 PM | 10:35 PM |
 *
 * The parser never guesses. It returns an error when the heading cannot be
 * identified, when the structure changes, or when a row does not have exactly
 * the expected cells. Nothing is repaired silently.
 */

const MONTHS: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
};

const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

/** Reads "Prayer Timetable - Nelson, New Zealand - January 2027" style headings. */
export function parseHeading(text: string): { city: string | null; period: { year: number; month: number } | null } {
  const monthMatch = text.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{4})\b/i);
  const cityMatch = text.match(/timetable\s*-\s*([A-Za-z' ]+?),\s*New Zealand/i);
  return {
    city: cityMatch ? cityMatch[1].trim() : null,
    period: monthMatch ? { year: Number(monthMatch[2]), month: MONTHS[monthMatch[1].toLowerCase()] } : null,
  };
}

function splitRow(line: string): string[] | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("|") || !trimmed.endsWith("|")) return null;
  return trimmed.slice(1, -1).split("|").map((cell) => cell.trim());
}

/**
 * Parse a FiANZ monthly table.
 *
 * @param text     the table text (heading lines and "|" rows)
 * @param expectedCity the city the importer was asked to import (e.g. "Nelson")
 */
export function parseFianzMonthlyTable(text: string, expectedCity: string): ParseResult {
  const issues: ImportIssue[] = [];
  const lines = text.split(/\r?\n/);

  const headingLine = lines.find((l) => /prayer\s+timetable/i.test(l)) ?? "";
  const heading = parseHeading(headingLine || text);

  if (!heading.period) {
    issues.push({
      severity: "error",
      code: "period-not-found",
      message: "The month and year could not be found in the source heading. Check that the copied text includes the timetable title.",
    });
  }
  if (!heading.city) {
    issues.push({
      severity: "error",
      code: "city-not-found",
      message: "The city could not be found in the source heading, so the timetable cannot be matched to Nelson.",
    });
  } else if (heading.city.toLowerCase() !== expectedCity.toLowerCase()) {
    issues.push({
      severity: "error",
      code: "city-mismatch",
      message: `The source is for ${heading.city}, but this import is for ${expectedCity}. Nothing was imported.`,
    });
  }

  const rows: RawDayRow[] = [];
  lines.forEach((line, index) => {
    if (!line.trim().startsWith("|")) return;
    const cells = splitRow(line);
    const rowNumber = index + 1;
    if (!cells) {
      issues.push({ severity: "error", code: "malformed-row", message: `Row ${rowNumber} is not a complete table row.`, row: rowNumber });
      return;
    }
    // Header and blank rows have no day number. Skip them without treating them as errors.
    if (cells.every((c) => c === "") || !/^\d{1,2}$/.test(cells[0] ?? "")) return;

    if (cells.length !== 8) {
      issues.push({
        severity: "error",
        code: "unexpected-column-count",
        message: `Row ${rowNumber} has ${cells.length} cells; expected 8 (day, weekday, six prayer times). The table layout may have changed.`,
        row: rowNumber,
      });
      return;
    }
    const weekday = cells[1].toLowerCase().slice(0, 3);
    if (!WEEKDAYS.includes(weekday)) {
      issues.push({ severity: "error", code: "invalid-weekday", message: `Row ${rowNumber} has an unrecognised weekday "${cells[1]}".`, row: rowNumber });
      return;
    }
    rows.push({ day: cells[0], weekday: cells[1], times: cells.slice(2) });
  });

  if (rows.length === 0) {
    issues.push({
      severity: "error",
      code: "no-rows-found",
      message: "No day rows were found. The source may be empty, incomplete, or its layout may have changed.",
    });
  }

  const hasErrors = issues.some((i) => i.severity === "error");
  return { ok: !hasErrors, period: heading.period ?? undefined, rows, issues };
}
