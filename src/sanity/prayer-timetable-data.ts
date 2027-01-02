import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { groq } from "next-sanity";
import { fetchPublished } from "./fetch";
import { nelsonDateString } from "@/lib/nelson-time";
import { DEMO_MODE } from "@/demo/config";
import { DEMO_PRAYER_DAY } from "@/demo/fixtures";
import type { ApprovedPrayerDay } from "@/lib/prayer-summary";

/*
 * Published prayer timetable for the website. Only the published document is
 * read: the `!(_id in path("drafts.**"))` filter and the published perspective
 * both exclude drafts, so a pending import can never appear here.
 */

type StoredDay = {
  date: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
};

type StoredTimetable = { year: number; month: number; days: StoredDay[] } | null;

const publishedTimetableQuery = groq`
  *[_type == "prayerTimetable" && year == $year && month == $month && !(_id in path("drafts.**"))][0]{
    year, month, days[]{ date, fajr, sunrise, dhuhr, asr, maghrib, isha }
  }
`;

/**
 * Approved prayer day for a Nelson date, or null.
 *
 * Precedence: a published real timetable always wins. Demo values are used only
 * when demo mode is on and nothing has been published for that month. The demo
 * value is labelled by the UI and is never presented as official.
 */
export async function getPublishedPrayerDay(nelsonDate: string): Promise<ApprovedPrayerDay | null> {
  "use cache";
  cacheTag("prayer-timetable");
  cacheLife("cms");

  const [year, month] = nelsonDate.split("-").map(Number);
  const timetable = await fetchPublished<StoredTimetable>(
    publishedTimetableQuery,
    "prayer-timetable",
    { year, month },
    { fresh: true },
  );
  const day = timetable?.days.find((d) => d.date === nelsonDate);
  if (day) {
    return {
      date: day.date,
      fajr: day.fajr,
      sunrise: day.sunrise,
      dhuhr: day.dhuhr,
      asr: day.asr,
      maghrib: day.maghrib,
      isha: day.isha,
      source: "approved",
    };
  }
  if (DEMO_MODE) return { date: nelsonDate, ...DEMO_PRAYER_DAY, source: "demo" };
  return null;
}

/**
 * Raw published rows for one month, or null when no published document exists.
 *
 * One request per month, through the same published-only query and `prayer-timetable`
 * cache tag as the daily lookup. No per-day requests. Rows are returned unvalidated
 * and must pass through buildMonthView before display.
 */
export async function getPublishedMonthRows(
  key: { year: number; month: number },
): Promise<{ rows: unknown[] } | null> {
  "use cache";
  cacheTag("prayer-timetable");
  cacheLife("cms");

  const timetable = await fetchPublished<StoredTimetable>(
    publishedTimetableQuery,
    "prayer-timetable",
    { year: key.year, month: key.month },
    { fresh: true },
  );
  if (!timetable) return null;
  return { rows: Array.isArray(timetable.days) ? timetable.days : [] };
}

/** Current Nelson date, read inside a cache boundary. */
export async function getTodayForTimetable(): Promise<string> {
  "use cache";
  cacheLife("cms");
  return nelsonDateString();
}
