import type { Metadata } from "next";
import { CalendarClock, Info } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PlaceholderLabel } from "@/components/ui/placeholder-label";
import { getApprovedPrayerDay, type ApprovedPrayerDay } from "@/lib/prayer-summary";
import { DEMO_MODE } from "@/demo/config";
import { formatNelsonDate } from "@/lib/nelson-time";
import { getTodayNelson } from "@/sanity/today";

export const metadata: Metadata = {
  title: "Prayer times",
  description: "Daily and monthly prayer times for Nelson, as approved by the masjid.",
  alternates: { canonical: "/prayer-times" },
};

const PRAYERS: { key: keyof ApprovedPrayerDay; label: string }[] = [
  { key: "fajr", label: "Fajr" },
  { key: "dhuhr", label: "Dhuhr" },
  { key: "asr", label: "Asr" },
  { key: "maghrib", label: "Maghrib" },
  { key: "isha", label: "Isha" },
];

/**
 * Prayer times page.
 *
 * No timetable has been approved yet (Phase 2 is not implemented), so every
 * section shows an unavailable state. No Adhan, Iqama, Sunrise, Jumu'ah or
 * countdown value is shown, and nothing is calculated. The structure reads
 * approved records when they exist, so it does not need redesigning later.
 */
export default async function PrayerTimesPage() {
  const today = await getTodayNelson();
  const day = await getApprovedPrayerDay(today);
  const todayLabel = formatNelsonDate(today + "T12:00:00Z", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-8 pb-16 pt-12 lg:pt-16">
        <header className="flex flex-col gap-6 border-b border-outline-variant pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              <CalendarClock aria-hidden="true" className="size-4" />
              Nelson, New Zealand
            </p>
            <h1 className="font-display text-4xl font-semibold text-on-surface sm:text-5xl">Prayer times</h1>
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

        {/* Status area */}
        <section
          aria-labelledby="timetable-status"
          className="flex flex-col gap-3 rounded-lg border border-dashed border-outline bg-surface-container-low p-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="timetable-status" className="font-display text-xl font-semibold text-on-surface">
              {DEMO_MODE && day ? "Illustrative demo timetable" : day ? "Approved timetable" : "Timetable not yet published"}
            </h2>
            {!day && <PlaceholderLabel>No approved timetable</PlaceholderLabel>}
            {DEMO_MODE && day && <PlaceholderLabel>Not official prayer times</PlaceholderLabel>}
          </div>
          <p className="flex items-start gap-2 text-sm leading-6 text-on-surface-variant">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {DEMO_MODE && day
              ? "Illustrative demo timetable only. These times are not from FiANZ or any verified source and must not be used for prayer."
              : day
                ? "Times below are from the masjid's approved timetable."
                : "No prayer times are shown until the masjid has approved the timetable. Times are never estimated or calculated on this site."}
          </p>
        </section>

        {/* Next prayer */}
        <section aria-labelledby="next-prayer" className="rounded-xl bg-deep-forest-green p-6 text-soft-white sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-gold">Next prayer</p>
          <h2 id="next-prayer" className="mt-3 font-display text-2xl font-semibold">
            Not yet available
          </h2>
          <p className="mt-3 max-w-prose text-sm leading-6 text-primary-95">
            The next prayer and its countdown will appear here once an approved timetable is published.
          </p>
        </section>

        {/* Daily timetable */}
        <section aria-labelledby="daily-timetable" className="flex flex-col gap-4">
          <h2 id="daily-timetable" className="font-display text-2xl font-semibold text-on-surface">
            Today&apos;s timetable
          </h2>
          <TimetableTable
            caption="Today's prayer times"
            rows={[
              {
                label: todayLabel,
                values: PRAYERS.map((p) => (day ? (day[p.key] as string | undefined) ?? "Not supplied" : null)),
              },
            ]}
            columns={PRAYERS.map((p) => p.label)}
            emptyText="No approved times for today."
            hasData={day !== null}
          />
        </section>

        {/* Monthly timetable */}
        <section aria-labelledby="monthly-timetable" className="flex flex-col gap-4">
          <h2 id="monthly-timetable" className="font-display text-2xl font-semibold text-on-surface">
            Monthly timetable
          </h2>
          <TimetableTable
            caption="Monthly prayer times"
            rows={[]}
            columns={["Date", ...PRAYERS.map((p) => p.label)]}
            emptyText="The monthly timetable will be shown here once approved."
            hasData={false}
          />
        </section>
      </Container>
    </main>
  );
}

/**
 * Responsive timetable. Wrapped in an overflow container so it scrolls
 * horizontally on small screens. Column headers are real th elements with a
 * scope, so assistive technology associates each value with its prayer.
 */
function TimetableTable({
  caption,
  columns,
  rows,
  emptyText,
  hasData,
}: {
  caption: string;
  columns: string[];
  rows: { label: string; values: (string | null)[] }[];
  emptyText: string;
  hasData: boolean;
}) {
  if (!hasData || rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-outline bg-surface-container-low p-6 text-sm text-on-surface-variant">
        {emptyText}
      </div>
    );
  }
  return (
    <div className="overflow-x-auto rounded-lg border border-outline-variant bg-soft-white shadow-soft">
      <table className="w-full min-w-[32rem] border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface-container-low">
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t border-outline-variant">
              <th scope="row" className="px-4 py-3 font-semibold text-on-surface">
                {row.label}
              </th>
              {row.values.map((value, i) => (
                <td key={i} className="px-4 py-3 font-mono tabular-nums text-on-surface">
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
