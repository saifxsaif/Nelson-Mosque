/**
 * Nelson local time helpers. All prayer, event and countdown dates are
 * interpreted in Pacific/Auckland regardless of the server or visitor timezone
 * (Requirements 7.12 and 9.11).
 */

export const NELSON_TIME_ZONE = "Pacific/Auckland";

/** Today's calendar date in Nelson, as YYYY-MM-DD. */
export function nelsonDateString(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: NELSON_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Format an ISO timestamp for display in Nelson local time. */
export function formatNelsonDate(iso: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-NZ", { timeZone: NELSON_TIME_ZONE, ...options }).format(new Date(iso));
}
