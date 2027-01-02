import "server-only";
import { DEMO_MODE } from "@/demo/config";
import { DEMO_PRAYER_DAY } from "@/demo/fixtures";
import { nelsonDateString } from "@/lib/nelson-time";
import { buildMonthView, resolveMonthlySource, type MonthKey, type MonthlyResult, type MonthView } from "@/lib/prayer-month";
import { getPublishedMonthRows } from "./prayer-timetable-data";

/**
 * The monthly timetable for one Nelson month, with the source rules applied.
 *
 * Precedence (Requirement 7.7 and the brief):
 * 1. A published approved month is shown, with only its validated days. Days that
 *    are missing or invalid are shown as missing. They are never filled.
 * 2. Demo mode shows illustrative values only when there is no published month at
 *    all. Demo values are used for the current Nelson date only, because the demo
 *    fixture holds one day of values and repeating it across a month would present
 *    invented times as a schedule. Every demo row is labelled in the UI.
 * 3. Otherwise the result is "unavailable" and the page shows an honest empty state.
 *
 * Approved and demo values are never combined in one month.
 */

/**
 * Demo month view: only the demo day has values. Every other day is missing. The
 * demo fixture supplies no sunrise, so that field stays null and is displayed as
 * "Not supplied" rather than filled.
 */
function buildDemoMonthView(key: MonthKey, demoDate: string): MonthView {
  const base = buildMonthView(key, []);
  const days = base.days.map((d) =>
    d.date === demoDate
      ? {
          date: d.date,
          row: {
            date: d.date,
            fajr: DEMO_PRAYER_DAY.fajr,
            sunrise: null,
            dhuhr: DEMO_PRAYER_DAY.dhuhr,
            asr: DEMO_PRAYER_DAY.asr,
            maghrib: DEMO_PRAYER_DAY.maghrib,
            isha: DEMO_PRAYER_DAY.isha,
          },
          reason: null,
        }
      : d,
  );
  return { key, days, complete: false, invalidCount: days.filter((d) => d.row === null).length };
}

export async function getMonthlyTimetable(key: MonthKey): Promise<MonthlyResult> {
  const published = await getPublishedMonthRows(key);
  return resolveMonthlySource({
    key,
    published,
    demoMode: DEMO_MODE,
    today: nelsonDateString(),
    buildDemoView: buildDemoMonthView,
  });
}
