/**
 * Shape of an approved prayer day for the homepage summary.
 *
 * Phase 2 (timetable ingestion and approval) will supply this from Sanity.
 * Until then the source is always null, so the homepage shows an honest
 * unavailable state. No values are calculated, estimated or copied from the
 * Stitch prototype (Requirements 6.8, 7.10).
 */
export type ApprovedPrayerDay = {
  /** Nelson calendar date, YYYY-MM-DD. */
  date: string;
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
 * Returns the approved prayer day for a Nelson date, or null.
 * Always null until Phase 2 adds an approved timetable source.
 */
export async function getApprovedPrayerDay(nelsonDate: string): Promise<ApprovedPrayerDay | null> {
  // Phase 2 will look up the approved record for nelsonDate. Until then there is no
  // approved source, so no date can match.
  void nelsonDate;
  return null;
}
