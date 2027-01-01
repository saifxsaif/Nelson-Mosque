import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/page-metadata";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { PrayerDailySection } from "./daily-section";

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
export default function PrayerTimesPage() {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-8 pb-16 pt-12 lg:pt-16">
        <Suspense fallback={<p className="text-sm text-on-surface-variant">Loading today&apos;s prayer times…</p>}>
          <PrayerDailySection />
        </Suspense>

        {/* Monthly timetable: no per-request value, so it stays static. */}
        <section aria-labelledby="monthly-timetable" className="flex flex-col gap-4">
          <h2 id="monthly-timetable" className="font-display text-2xl font-semibold text-on-surface">
            Monthly timetable
          </h2>
          <div className="rounded-lg border border-dashed border-outline bg-surface-container-low p-6 text-sm text-on-surface-variant">
            The monthly timetable will be shown here once approved.
          </div>
        </section>
      </Container>
    </main>
  );
}
