import "server-only";
import { connection } from "next/server";
import { nelsonDateString } from "@/lib/nelson-time";
import type { ApprovedPrayerDay } from "@/lib/prayer-summary";
import { getPublishedPrayerDay } from "./prayer-timetable-data";

/**
 * The single source of today's prayer values for every public page.
 *
 * Why this exists: a prayer value baked into a prerendered page shell is not
 * refreshed when a cache tag expires. The page must read it at request time. This
 * function is called inside a Suspense boundary on each page, so the prayer block
 * streams in on each request while the rest of the page stays static.
 *
 * The date is read here, once per request, in Pacific/Auckland time. Both pages
 * use this function, so they always agree on the Nelson date and the day.
 *
 * The underlying lookup (getPublishedPrayerDay) is cached by tag "prayer-timetable".
 * The signed webhook expires that tag, so the next request returns the new value.
 */
export async function getDailyPrayer(): Promise<{ today: string; day: ApprovedPrayerDay | null }> {
  // Marks this read as request-time, so the date is never fixed at build time.
  await connection();
  const today = nelsonDateString();
  const day = await getPublishedPrayerDay(today);
  return { today, day };
}
