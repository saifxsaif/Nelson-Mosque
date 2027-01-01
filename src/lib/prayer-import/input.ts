/**
 * Input file format for the local import command.
 *
 * The file is JSON with three fields:
 *
 *   {
 *     "city": "Nelson",                 // must be Nelson; any other city is refused
 *     "year": 2027,                     // calendar year of the timetable
 *     "month": 1,                       // 1-12
 *     "heading": "Prayer Timetable - Nelson, New Zealand — January 2027",
 *     "tableText": "| 1 | Fri | 04:14 AM | ... |\n| 2 | Sat | ... |"
 *   }
 *
 * `heading` and `tableText` are copied from the official FiANZ page, without
 * editing the values. The parser checks them against `city`, `year` and `month`.
 */

export type ImportInputFile = {
  city: string;
  year: number;
  month: number;
  heading: string;
  tableText: string;
};

export type InputParseResult =
  | { ok: true; input: ImportInputFile }
  | { ok: false; errors: string[] };

/** Read and check the input file's shape. No values are invented or repaired. */
export function parseInputFile(raw: string): InputParseResult {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, errors: ["The input file is not valid JSON. Check for missing commas or quotes."] };
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return { ok: false, errors: ["The input file must be a JSON object with city, year, month, heading and tableText."] };
  }
  const o = data as Record<string, unknown>;
  const errors: string[] = [];

  if (typeof o.city !== "string" || o.city.trim() === "") errors.push('"city" is required (for example "Nelson").');
  if (typeof o.year !== "number" || !Number.isInteger(o.year) || o.year < 2024 || o.year > 2100) {
    errors.push('"year" must be a whole number such as 2027.');
  }
  if (typeof o.month !== "number" || !Number.isInteger(o.month) || o.month < 1 || o.month > 12) {
    errors.push('"month" must be a whole number from 1 to 12.');
  }
  if (typeof o.heading !== "string" || o.heading.trim() === "") errors.push('"heading" is required (copy the title line from the official page).');
  if (typeof o.tableText !== "string" || o.tableText.trim() === "") errors.push('"tableText" is required (copy the table rows from the official page).');

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    input: {
      city: (o.city as string).trim(),
      year: o.year as number,
      month: o.month as number,
      heading: o.heading as string,
      tableText: o.tableText as string,
    },
  };
}
