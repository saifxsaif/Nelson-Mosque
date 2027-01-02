import Link from "next/link";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";
import { PlaceholderLabel } from "@/components/ui/placeholder-label";
import { getMonthlyTimetable } from "@/sanity/prayer-month-data";
import { formatMonthKey, shiftMonth, type MonthKey, type MonthlyPrayerField } from "@/lib/prayer-month";

const COLUMNS: { key: MonthlyPrayerField; label: string }[] = [
  { key: "fajr", label: "Fajr" },
  { key: "sunrise", label: "Sunrise" },
  { key: "dhuhr", label: "Dhuhr (Zuhr)" },
  { key: "asr", label: "Asr" },
  { key: "maghrib", label: "Maghrib" },
  { key: "isha", label: "Isha" },
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function monthTitle(key: MonthKey): string {
  return `${MONTH_NAMES[key.month - 1]} ${key.year}`;
}

/** Date label in Nelson conventions, formatted in UTC so a date-only value never shifts. */
function dayLabel(date: string): string {
  return new Intl.DateTimeFormat("en-NZ", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

function monthHref(key: MonthKey): string {
  return `/prayer-times?month=${formatMonthKey(key)}#monthly-timetable`;
}

/**
 * Monthly timetable (Requirement 7.13). Server-rendered from published data only.
 *
 * - One published month is read per request, and every calendar day is listed.
 * - A missing or invalid day shows its reason and "Not supplied" cells. It is never
 *   filled from another day or from the demo fixture.
 * - Month navigation uses plain links, so it works without JavaScript.
 */
export async function PrayerMonthlySection({ month }: { month: MonthKey }) {
  const result = await getMonthlyTimetable(month);
  const previous = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);

  return (
    <section aria-labelledby="monthly-timetable-heading" id="monthly-timetable" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="monthly-timetable-heading" className="font-display text-2xl font-semibold text-on-surface">
            Monthly timetable: {monthTitle(month)}
          </h2>
          {result.source === "approved" && (
            <p className="text-sm text-on-surface-variant">
              {result.view.complete
                ? "Every day of this month has approved times."
                : `${result.view.invalidCount} day(s) of this month have no approved times and are marked as not supplied.`}
            </p>
          )}
          {result.source === "demo" && (
            <p className="flex flex-wrap items-center gap-2 text-sm text-on-surface-variant">
              <Info aria-hidden="true" className="size-4 shrink-0" />
              Only today has illustrative demo times. All other days are not available.
              <PlaceholderLabel>Not official prayer times</PlaceholderLabel>
            </p>
          )}
        </div>

        <nav aria-label="Change month" className="flex items-center gap-2">
          <Link
            href={monthHref(previous)}
            aria-label={`Previous month: ${monthTitle(previous)}`}
            className="inline-flex min-h-11 items-center gap-1 rounded-sm border border-outline-variant bg-soft-white px-3 text-sm font-semibold text-deep-forest-green transition-colors duration-state-change hover:bg-primary-95"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            Previous
          </Link>
          <span className="px-2 text-sm font-semibold text-on-surface">{monthTitle(month)}</span>
          <Link
            href={monthHref(next)}
            aria-label={`Next month: ${monthTitle(next)}`}
            className="inline-flex min-h-11 items-center gap-1 rounded-sm border border-outline-variant bg-soft-white px-3 text-sm font-semibold text-deep-forest-green transition-colors duration-state-change hover:bg-primary-95"
          >
            Next
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        </nav>
      </div>

      {result.source === "unavailable" ? (
        <div className="rounded-lg border border-dashed border-outline bg-surface-container-low p-6 text-sm text-on-surface-variant">
          No approved timetable is published for {monthTitle(month)}. Times are never estimated or calculated on this site.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-outline-variant bg-soft-white shadow-soft">
          <table className="w-full min-w-[56rem] border-collapse text-left">
            <caption className="sr-only">Prayer times for {monthTitle(month)}, one row per day</caption>
            <thead className="bg-surface-container-low">
              <tr>
                <th scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                  Date
                </th>
                {COLUMNS.map((c) => (
                  <th key={c.key} scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.view.days.map(({ date, row, reason }) => (
                <tr key={date} className="border-t border-outline-variant">
                  <th scope="row" className="px-4 py-3 text-sm font-semibold text-on-surface">
                    <time dateTime={date}>{dayLabel(date)}</time>
                  </th>
                  {row ? (
                    COLUMNS.map((c) => (
                      <td key={c.key} className="px-4 py-3 font-mono tabular-nums text-on-surface">
                        {row[c.key] ?? <span className="text-on-surface-variant">Not supplied</span>}
                      </td>
                    ))
                  ) : (
                    <td colSpan={COLUMNS.length} className="px-4 py-3 text-sm text-on-surface-variant">
                      {reason}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
