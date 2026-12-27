/**
 * Demo dates are built relative to the current Nelson date, so demo events stay
 * upcoming and demo notices stay recent. Times are Pacific/Auckland local times.
 */

/** Add `days` to a YYYY-MM-DD string and return YYYY-MM-DD. */
export function addDays(day: string, days: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * A Nelson-local wall-clock time on `dayOffset` days from `today`, as an ISO
 * instant. The offset is taken from the Pacific/Auckland timezone for that date.
 */
export function demoInstant(today: string, dayOffset: number, hour: number, minute: number): string {
  const day = addDays(today, dayOffset);
  const probe = new Date(`${day}T12:00:00Z`);
  const raw =
    new Intl.DateTimeFormat("en-US", { timeZone: "Pacific/Auckland", timeZoneName: "longOffset" })
      .formatToParts(probe)
      .find((p) => p.type === "timeZoneName")?.value ?? "GMT+00:00";
  const offset = raw.replace("GMT", "") || "+00:00";
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return new Date(`${day}T${hh}:${mm}:00${offset}`).toISOString();
}

/** A Nelson calendar date `dayOffset` days from today, as YYYY-MM-DD. */
export function demoDate(today: string, dayOffset: number): string {
  return addDays(today, dayOffset);
}
