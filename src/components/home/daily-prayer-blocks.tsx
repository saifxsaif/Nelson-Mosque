import { getDailyPrayer } from "@/sanity/daily-prayer";
import { PrayerSummary, PrayerUnavailableHint } from "./prayer-summary";

/**
 * Homepage prayer blocks: the hero card and the daily summary.
 *
 * Rendered inside a Suspense boundary, so the values are read per request and are
 * never fixed into the prerendered page. Both blocks come from one getDailyPrayer()
 * call, so they always show the same day.
 */
export async function HomeDailyPrayerHero() {
  const { day } = await getDailyPrayer();
  return <PrayerUnavailableHint day={day} />;
}

export async function HomeDailyPrayerSummary() {
  const { day } = await getDailyPrayer();
  return <PrayerSummary day={day} />;
}
