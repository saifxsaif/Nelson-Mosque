import { NELSON_TIME_ZONE, nelsonDateString } from "./nelson-time";

/**
 * Event date classification in Pacific/Auckland (Requirements 4.2, 7.12).
 *
 * An event is "upcoming" when its Nelson calendar date is today or later, and
 * "past" when its Nelson calendar date is before today. Comparing calendar dates
 * in Nelson time, not UTC or the visitor's clock, keeps the classification right
 * across the Nelson midnight boundary, including daylight-saving changes.
 */

export type EventTiming = "upcoming" | "past" | "invalid";

/** Nelson calendar date (YYYY-MM-DD) of an ISO instant. */
export function nelsonDateOf(iso: string): string | null {
  const instant = new Date(iso);
  if (Number.isNaN(instant.getTime())) return null;
  return nelsonDateString(instant);
}

/**
 * Classify an event start time against the Nelson date `today`.
 * Invalid or missing timestamps are reported as "invalid" so they are not shown
 * as upcoming or past.
 */
export function classifyEvent(startsAt: string | null | undefined, today: string): EventTiming {
  if (!startsAt) return "invalid";
  const eventDay = nelsonDateOf(startsAt);
  if (!eventDay) return "invalid";
  return eventDay >= today ? "upcoming" : "past";
}

/** Nelson wall-clock midnight of `day` as an ISO instant, for GROQ cut-offs. */
export function nelsonMidnightIso(day: string): string {
  const probe = new Date(`${day}T12:00:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: NELSON_TIME_ZONE,
    timeZoneName: "longOffset",
  }).formatToParts(probe);
  const raw = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  const offset = raw.replace("GMT", "") || "+00:00";
  return new Date(`${day}T00:00:00${offset}`).toISOString();
}
