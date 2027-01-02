import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { Suspense } from "react";
import { EventCard } from "@/components/events/event-card";
import { Container } from "@/components/ui/container";
import { EmptyState, LoadingState } from "@/components/ui/page-states";
import { EVENT_CATEGORIES, isEventCategory } from "@/lib/event-categories";
import { getEventListing, type ClassifiedEvent } from "@/sanity/events-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Events",
  description: "Upcoming and past community events at Nelson Masjid.",
  path: "/events",
});

type SearchParams = Promise<{ category?: string | string[] }>;

/**
 * Events listing. Only published events are read (see events-data.ts).
 *
 * - Featured: the next upcoming event. The schema has no featured flag yet, so
 *   the featured slot is not an editorial choice.
 * - Upcoming and past are split on the Nelson calendar date.
 * - Category filtering uses the ?category= query string, so it works without
 *   JavaScript. Unknown values are ignored and show the full list.
 *
 * searchParams is read inside Suspense so the static shell can prerender.
 */
export default function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-4 pb-10 pt-12 lg:pt-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Community calendar</p>
        <h1 className="font-display text-display-md font-semibold text-on-surface sm:text-display-md-desktop">Events</h1>
        <p className="max-w-2xl text-base leading-7 text-on-surface-variant">
          Gatherings, learning and family activities at the masjid. Dates are shown in New Zealand time.
        </p>
      </Container>

      <Suspense fallback={<Container className="pb-16"><LoadingState label="Loading events" /></Container>}>
        <EventsBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function EventsBody({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const raw = Array.isArray(params.category) ? params.category[0] : params.category;
  const category = isEventCategory(raw) ? raw : undefined;

  const { events } = await getEventListing();
  const visible = category ? events.filter((e) => e.category === category) : events;

  const upcoming = visible
    .filter((e): e is ClassifiedEvent & { startsAt: string } => e.timing === "upcoming" && e.startsAt !== null)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = visible
    .filter((e): e is ClassifiedEvent & { startsAt: string } => e.timing === "past" && e.startsAt !== null)
    .sort((a, b) => b.startsAt.localeCompare(a.startsAt));

  const [featured, ...restUpcoming] = upcoming;

  return (
    <Container className="flex flex-col gap-12 pb-16 lg:pb-24">
      <CategoryFilter active={category} />

      {events.length === 0 ? (
        <EmptyState title="No events published yet">
          Community events will be listed here once the masjid has published them.
        </EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState title="No events match this category">
          Try another category, or <Link className="font-semibold underline" href="/events">view all events</Link>.
        </EmptyState>
      ) : (
        <>
          {featured && (
            <section aria-labelledby="events-featured" className="flex flex-col gap-4">
              <h2 id="events-featured" className="font-display text-2xl font-semibold text-on-surface">
                Next event
              </h2>
              <div className="max-w-2xl">
                <EventCard event={featured} />
              </div>
            </section>
          )}

          <section aria-labelledby="events-upcoming" className="flex flex-col gap-4">
            <h2 id="events-upcoming" className="font-display text-2xl font-semibold text-on-surface">
              Upcoming events
            </h2>
            {!featured && restUpcoming.length === 0 ? (
              <EmptyState title="No upcoming events">Check back soon for new events.</EmptyState>
            ) : restUpcoming.length > 0 ? (
              <EventGrid events={restUpcoming} />
            ) : null}
          </section>

          <section aria-labelledby="events-past" className="flex flex-col gap-4">
            <h2 id="events-past" className="font-display text-2xl font-semibold text-on-surface">
              Past events
            </h2>
            {past.length === 0 ? (
              <EmptyState title="No past events">Past events will be listed here.</EmptyState>
            ) : (
              <EventGrid events={past} />
            )}
          </section>
        </>
      )}
    </Container>
  );
}

function EventGrid({ events }: { events: ClassifiedEvent[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <li key={event._id}>
          <EventCard event={event} />
        </li>
      ))}
    </ul>
  );
}

/** Plain links, so filtering works without JavaScript. */
function CategoryFilter({ active }: { active?: string }) {
  return (
    <nav aria-label="Filter events by category" className="flex flex-wrap gap-2">
      <Link
        href="/events"
        aria-current={active ? undefined : "page"}
        className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${
          active ? "border-outline-variant bg-soft-white text-on-surface-variant" : "border-deep-forest-green bg-deep-forest-green text-soft-white"
        }`}
      >
        All events
      </Link>
      {EVENT_CATEGORIES.map((c) => (
        <Link
          key={c.value}
          href={`/events?category=${c.value}`}
          aria-current={active === c.value ? "page" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${
            active === c.value
              ? "border-deep-forest-green bg-deep-forest-green text-soft-white"
              : "border-outline-variant bg-soft-white text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {c.label}
        </Link>
      ))}
    </nav>
  );
}
