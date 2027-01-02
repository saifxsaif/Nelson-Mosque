import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/page-metadata";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { parseMonthParam, monthKeyFromDate } from "@/lib/prayer-month";
import { getTodayNelson } from "@/sanity/today";
import { PrayerDailySection } from "./daily-section";
import { PrayerMonthlySection } from "./monthly-section";

export const metadata: Metadata = buildPageMetadata({
  title: "Prayer times",
  description: "Daily and monthly prayer times for Nelson, as approved by the masjid.",
  path: "/prayer-times",
});

/**
 * Prayer times page.
 *
 * Today's date, status, next-prayer card and daily table are read per request
 * (PrayerDailySection), so a publish shows without a rebuild. The monthly table
 * has no per-request value and stays in the static shell.
 *
 * No Adhan, Iqama, Sunrise, Jumu'ah or countdown value is calculated. Times appear
 * only when an approved timetable exists or when demo mode is on (labelled).
 */
export default function PrayerTimesPage({ searchParams }: { searchParams: Promise<{ month?: string | string[] }> }) {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-8 pb-16 pt-12 lg:pt-16">
        <Suspense fallback={<p className="text-sm text-on-surface-variant">Loading today&apos;s prayer times…</p>}>
          <PrayerDailySection />
        </Suspense>

        <Suspense fallback={<p className="text-sm text-on-surface-variant">Loading the monthly timetable…</p>}>
          <MonthlyBody searchParams={searchParams} />
        </Suspense>
      </Container>
    </main>
  );
}

/**
 * Reads the requested month from the URL. An invalid or missing month falls back to
 * the current Nelson month, so a bad link shows a real month instead of a blank page.
 */
async function MonthlyBody({ searchParams }: { searchParams: Promise<{ month?: string | string[] }> }) {
  const params = await searchParams;
  const requested = parseMonthParam(params.month);
  const month = requested ?? monthKeyFromDate(await getTodayNelson());
  return <PrayerMonthlySection month={month} />;
}
