import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CalendarDays, MapPin } from "lucide-react";
import { RichText } from "@/components/content/portable-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { LoadingState } from "@/components/ui/page-states";
import { categoryLabel } from "@/lib/event-categories";
import { classifyEvent } from "@/lib/event-dates";
import { formatNelsonDate } from "@/lib/nelson-time";
import { getEventBySlug } from "@/sanity/events-data";
import { imageUrl } from "@/sanity/image";
import { getTodayNelson } from "@/sanity/today";

type Params = Promise<{ slug: string }>;

/** Event metadata. Unknown slugs get a neutral title; the page itself shows not-found. */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Event not found" };
  return {
    title: event.title,
    description: event.summary ?? undefined,
    alternates: { canonical: `/events/${event.slug}` },
  };
}

/**
 * Event detail. Only published events render. Unknown or unpublished slugs
 * render Next's not-found page, which is marked noindex and does not expose any
 * event content.
 *
 * Known limitation: the HTTP status for an unknown slug is 200, not 404. With
 * Cache Components the shell streams first, and a request-time notFound() runs
 * after it. A 404 status needs a Proxy check or build-time slug params.
 *
 * The slug is read inside Suspense so the static shell can prerender.
 */
export default function EventDetailPage({ params }: { params: Params }) {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Suspense fallback={<Container className="pb-16"><LoadingState label="Loading event" /></Container>}>
        <EventBody params={params} />
      </Suspense>
    </main>
  );
}

async function EventBody({ params }: { params: Params }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const today = await getTodayNelson();
  const timing = classifyEvent(event.startsAt, today);
  const imageSrc = event.image ? imageUrl(event.image, 1200) : null;

  return (
    <Container className="flex flex-col gap-8 pb-16 pt-12 lg:pt-16">
      <nav aria-label="Breadcrumb" className="text-sm text-on-surface-variant">
        <Link href="/events" className="font-semibold text-deep-forest-green underline-offset-4 hover:underline">
          Events
        </Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            {event.category && <Badge tone="status">{categoryLabel(event.category)}</Badge>}
            {timing === "past" && <Badge tone="neutral">Past event</Badge>}
          </div>
          <h1 className="font-display text-4xl font-semibold leading-tight text-on-surface sm:text-5xl">{event.title}</h1>
          {event.summary && <p className="text-lg leading-8 text-on-surface-variant">{event.summary}</p>}
          {event.body && <RichText value={event.body} />}
        </div>

        <aside aria-label="Event details" className="flex flex-col gap-6 rounded-xl border border-outline-variant bg-soft-white p-6 shadow-soft lg:col-span-5">
          {event.startsAt && (
            <div className="flex items-start gap-3">
              <CalendarDays aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">When</p>
                <time dateTime={event.startsAt} className="block text-base text-on-surface">
                  {formatNelsonDate(event.startsAt, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </time>
                {event.endsAt && (
                  <span className="mt-1 block text-sm text-on-surface-variant">
                    Until {formatNelsonDate(event.endsAt, { hour: "numeric", minute: "2-digit" })}
                  </span>
                )}
              </div>
            </div>
          )}
          <div className="flex items-start gap-3">
            <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Where</p>
              <p className="text-base text-on-surface">{event.location ?? "Venue not yet confirmed"}</p>
            </div>
          </div>
          <Button href="/contact" variant="secondary" className="w-full">
            Contact about this event
          </Button>
        </aside>
      </div>

      {imageSrc && (
        <div className="overflow-hidden rounded-xl border border-outline-variant">
          <Image
            src={imageSrc}
            alt={event.image?.alt ?? ""}
            width={1200}
            height={675}
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="aspect-video w-full object-cover"
          />
        </div>
      )}
    </Container>
  );
}
