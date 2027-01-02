import { CalendarClock, Info } from "lucide-react";
import { PlaceholderLabel } from "@/components/ui/placeholder-label";
import type { ApprovedPrayerDay } from "@/lib/prayer-summary";
import { getDailyPrayer } from "@/sanity/daily-prayer";

const PRAYERS: { key: keyof ApprovedPrayerDay; label: string }[] = [
  { key: "fajr", label: "Fajr" },
  { key: "dhuhr", label: "Dhuhr" },
  { key: "asr", label: "Asr" },
  { key: "maghrib", label: "Maghrib" },
  { key: "isha", label: "Isha" },
];

/**
 * Today's prayer page content: the date, the status, the next-prayer card and the
 * daily table. Read per request through getDailyPrayer(), so it always matches the
 * homepage and is never fixed at build time.
 */
export async function PrayerDailySection() {
  const { today, day } = await getDailyPrayer();
  // `today` is already the Nelson calendar date (YYYY-MM-DD). Format it as a date
  // only, in UTC, so no timezone shift can move it to the next day.
  const todayLabel = new Intl.DateTimeFormat("en-NZ", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(today + "T00:00:00Z"));

  return (
    <>
      <header className="flex flex-col gap-6 border-b border-outline-variant pb-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            <CalendarClock aria-hidden="true" className="size-4" />
            Nelson, New Zealand
          </p>
          <h1 className="font-display text-display-md font-semibold text-on-surface sm:text-display-md-desktop">Prayer times</h1>
          <p className="max-w-2xl text-base leading-7 text-on-surface-variant">
            Daily and monthly timetables for the masjid. Times are shown only once the masjid has approved them.
          </p>
        </div>
        <div className="flex flex-col gap-1 rounded-lg border border-outline-variant bg-soft-white px-5 py-4 shadow-soft">
          <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Today in Nelson</span>
          <time dateTime={today} className="font-display text-lg font-semibold text-on-surface">
            {todayLabel}
          </time>
        </div>
      </header>

      <section aria-labelledby="timetable-status" className="flex flex-col gap-3 rounded-lg border border-dashed border-outline bg-surface-container-low p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="timetable-status" className="font-display text-xl font-semibold text-on-surface">
            {day?.source === "demo" ? "Illustrative demo timetable" : day ? "Approved timetable" : "Timetable not yet published"}
          </h2>
          {!day && <PlaceholderLabel>No approved timetable</PlaceholderLabel>}
          {day?.source === "demo" && <PlaceholderLabel>Not official prayer times</PlaceholderLabel>}
        </div>
        <p className="flex items-start gap-2 text-sm leading-6 text-on-surface-variant">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {day?.source === "demo"
            ? "Illustrative demo timetable only. These times are not from FiANZ or any verified source and must not be used for prayer."
            : day
              ? "Times below are from the masjid's approved timetable."
              : "No prayer times are shown until the masjid has approved the timetable. Times are never estimated or calculated on this site."}
        </p>
      </section>

      <section aria-labelledby="next-prayer" className="rounded-xl bg-deep-forest-green p-6 text-soft-white sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-gold">Next prayer</p>
        <h2 id="next-prayer" className="mt-3 font-display text-2xl font-semibold">
          Not yet available
        </h2>
        <p className="mt-3 max-w-prose text-sm leading-6 text-primary-95">
          The next prayer and its countdown will appear here once an approved timetable is published.
        </p>
      </section>

      <section aria-labelledby="daily-timetable" className="flex flex-col gap-4">
        <h2 id="daily-timetable" className="font-display text-2xl font-semibold text-on-surface">
          Today&apos;s timetable
        </h2>
        {day ? (
          <div className="overflow-x-auto rounded-lg border border-outline-variant bg-soft-white shadow-soft">
            <table className="w-full min-w-[32rem] border-collapse text-left">
              <caption className="sr-only">Today&apos;s prayer times</caption>
              <thead className="bg-surface-container-low">
                <tr>
                  {PRAYERS.map((p) => (
                    <th key={p.key} scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                      {p.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-outline-variant">
                  {PRAYERS.map((p) => (
                    <td key={p.key} className="px-4 py-3 font-mono tabular-nums text-on-surface">
                      {(day[p.key] as string | undefined) ?? "Not supplied"}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-outline bg-surface-container-low p-6 text-sm text-on-surface-variant">
            No approved times for today.
          </div>
        )}
      </section>
    </>
  );
}

