/**
 * Shape of a prayer day for the homepage summary and the prayer page.
 *
 * `source` says where the values came from. The UI must never show demo values
 * as official, and must never mix approved and demo values in one day.
 *
 *  - "approved": a published FiANZ timetable the masjid has reviewed in Sanity.
 *  - "demo":     the labelled illustrative timetable, only when demo mode is on.
 */
export type ApprovedPrayerDay = {
  /** Nelson calendar date, YYYY-MM-DD. */
  date: string;
  source: "approved" | "demo";
  /** Source-supplied values. Each one is optional and shown only when present. */
  fajr?: string;
  sunrise?: string;
  dhuhr?: string;
  asr?: string;
  maghrib?: string;
  isha?: string;
  jumuah?: string;
};

/**
 * Prayer day for a Nelson date. Implemented in src/sanity/prayer-timetable-data.ts
 * (server-only). Re-exported here so existing imports keep working.
 */
export { getPublishedPrayerDay as getApprovedPrayerDay } from "@/sanity/prayer-timetable-data";
