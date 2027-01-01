import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin } from "lucide-react";
import { RichText } from "@/components/content/portable-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { buildPageMetadata } from "@/lib/page-metadata";
import { categoryLabel } from "@/lib/event-categories";
import { classifyEvent } from "@/lib/event-dates";
import { formatNelsonDate } from "@/lib/nelson-time";
import { getEventBySlug } from "@/sanity/events-data";
import { imageUrl } from "@/sanity/image";
import { getPublishedEventSlugs, RESERVED_PLACEHOLDER_SLUG } from "@/sanity/slugs";
import { getTodayNelson } from "@/sanity/today";

/**
 * Required for ensureStatic = 'navigation' with Cache Components. Returns every
 * published event slug so those pages are prerendered. With no published events
 * it returns a reserved placeholder, which the page turns into a 404.
 * Slugs published later are generated on first request (see ISR notes in the
 * project docs), and this function is not re-run during revalidation.
 */
export async function generateStaticParams() {
  const slugs = await getPublishedEventSlugs();
  if (slugs.length === 0) return [{ slug: RESERVED_PLACEHOLDER_SLUG }];
  return slugs.map((slug) => ({ slug }));
}

/** Complete server-rendered route must be static (Requirement 4.10, P1-41). */
export const ensureStatic = "navigation";

type Params = Promise<{ slug: string }>;

/**
 * Event metadata, from the published event only.
 *
 * Unknown, draft or unpublished slugs get a neutral noindex title and no
 * description, and the page itself returns 404. A real CMS image is used for
 * social sharing only when the event has one. Demo images are never used here.
 */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  if (slug === RESERVED_PLACEHOLDER_SLUG) {
    return buildPageMetadata({ title: "Event not found", description: "This event could not be found.", path: "/events", index: false });
  }
  const event = await getEventBySlug(slug);
  if (!event) {
    return buildPageMetadata({ title: "Event not found", description: "This event could not be found.", path: "/events", index: false });
  }
  const path = `/events/${event.slug}`;
  const image = event.image
    ? { url: imageUrl(event.image, 1200), alt: event.image.alt ?? event.title }
    : null;
  return buildPageMetadata({
    title: event.title,
    description: event.summary ?? undefined,
    path,
    image,
    type: "article",
  });
}

/**
 * Event detail. The slug is awaited outside Suspense, so notFound() runs before
 * the response streams and sets a real HTTP 404 for unknown, draft, unpublished
 * or deleted slugs.
 */
export default async function EventDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  if (slug === RESERVED_PLACEHOLDER_SLUG) notFound();

  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const today = await getTodayNelson();
  const timing = classifyEvent(event.startsAt, today);
  const imageSrc = event.image ? imageUrl(event.image, 1200) : event.demoImagePath ?? null;

  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-8 pb-16 pt-12 lg:pt-16">
        <nav aria-label="Breadcrumb" className="text-sm text-on-surface-variant">
          <Link href="/events" className="inline-flex min-h-11 items-center font-semibold text-deep-forest-green underline-offset-4 hover:underline">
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
              alt={event.image?.alt ?? event.demoImageAlt ?? ""}
              width={1200}
              height={675}
              sizes="(min-width: 1024px) 1024px, 100vw"
              className="aspect-video w-full object-cover"
            />
          </div>
        )}
      </Container>
    </main>
  );
}
