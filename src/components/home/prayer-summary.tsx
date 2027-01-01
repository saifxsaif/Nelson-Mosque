import { CalendarClock, Info } from "lucide-react";
import type { ApprovedPrayerDay } from "@/lib/prayer-summary";
import { Badge } from "@/components/ui/badge";
import { DEMO_MODE } from "@/demo/config";
import { PlaceholderLabel } from "@/components/ui/placeholder-label";

const PRAYER_ROWS: { key: keyof ApprovedPrayerDay; label: string }[] = [
  { key: "fajr", label: "Fajr" },
  { key: "dhuhr", label: "Dhuhr" },
  { key: "asr", label: "Asr" },
  { key: "maghrib", label: "Maghrib" },
  { key: "isha", label: "Isha" },
];

/**
 * Homepage prayer summary.
 *
 * Takes an approved prayer day or null. It renders values only when the
 * approved source supplied them. Without approved data it shows an unavailable
 * state, never sample times, a countdown, or a "next prayer" claim
 * (Requirements 3.2, 3.3, 7.10).
 */
export function PrayerSummary({ day }: { day: ApprovedPrayerDay | null }) {
  if (!day) {
    return <PrayerSummaryUnavailable />;
  }

  const rows = PRAYER_ROWS.filter((row) => typeof day[row.key] === "string" && day[row.key]);

  return (
    <section aria-labelledby="prayer-summary-heading" className="rounded-lg border border-outline-variant bg-soft-white p-6 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-4">
        <h2 id="prayer-summary-heading" className="font-display text-xl font-semibold text-on-surface">
          Today&apos;s prayer times
        </h2>
        {day.source === "demo" ? (
          <Badge tone="warning">Illustrative demo timetable. Not official prayer times.</Badge>
        ) : (
          <Badge tone="success">Approved by the masjid</Badge>
        )}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {rows.map((row) => (
          <div key={row.key} className="rounded-md border border-outline-variant bg-surface-container-low p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{row.label}</dt>
            <dd className="mt-1 font-mono text-xl font-medium tabular-nums text-on-surface">{day[row.key]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/**
 * Compact hero card. Without an approved timetable it states that prayer times
 * are not yet published. It never shows a next prayer, a countdown or a time.
 */
export function PrayerUnavailableHint({ day = null }: { day?: ApprovedPrayerDay | null }) {
  // Approved timetable available: the full table is shown below. This card makes no
  // next-prayer or countdown claim, because the source does not supply a live clock.
  if (day?.source === "approved") {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-champagne-gold/40 bg-primary-20 p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-champagne-gold">Prayer times</p>
        <p className="font-display text-xl font-semibold text-soft-white">Approved timetable for today</p>
        <p className="text-sm leading-6 text-primary-95">
          Today&apos;s times from the masjid&apos;s approved timetable are shown below.
        </p>
      </div>
    );
  }
  // Demo mode: the illustrative timetable is shown below, so the card explains that
  // it is not official. No next prayer or countdown is calculated from demo times.
  if (DEMO_MODE) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-champagne-gold/40 bg-primary-20 p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-champagne-gold">Next prayer</p>
        <p className="font-display text-xl font-semibold text-soft-white">Official timetable coming soon</p>
        <p className="text-sm leading-6 text-primary-95">
          The illustrative timetable below is for demonstration only. Approved local prayer times will appear here
          once verified by the masjid.
        </p>
        <div>
          <PlaceholderLabel>Demo only. Not official prayer times.</PlaceholderLabel>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-champagne-gold/40 bg-primary-20 p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-champagne-gold">Next prayer</p>
      <p className="font-display text-xl font-semibold text-soft-white">Prayer times not yet published</p>
      <p className="text-sm leading-6 text-primary-95">
        The next prayer and countdown will appear here once the masjid has approved today&apos;s timetable.
      </p>
      <div>
        <PlaceholderLabel>Timetable not configured</PlaceholderLabel>
      </div>
    </div>
  );
}

/** Shown until an approved timetable exists. No values, countdowns or next-prayer claims. */
export function PrayerSummaryUnavailable() {
  return (
    <section
      aria-labelledby="prayer-summary-heading"
      className="rounded-lg border border-dashed border-outline bg-surface-container-low p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <CalendarClock aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-primary" />
          <div className="flex flex-col gap-2">
            <h2 id="prayer-summary-heading" className="font-display text-xl font-semibold text-on-surface">
              Prayer times not yet published
            </h2>
            <p className="max-w-prose text-sm leading-6 text-on-surface-variant">
              Prayer times will appear here once the masjid has approved the timetable for today. Until then,
              no times are shown.
            </p>
          </div>
        </div>
        <PlaceholderLabel>Timetable not configured</PlaceholderLabel>
      </div>
      <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-on-surface-variant">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        For prayer times, please check the masjid&apos;s official timetable when it is available on this site.
      </p>
    </section>
  );
}
