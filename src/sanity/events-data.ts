import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PortableTextBlock } from "@portabletext/types";
import { fetchPublished } from "./fetch";
import { eventBySlugQuery, eventsQuery } from "./queries";
import type { SanityImageSource } from "./image";
import { nelsonDateString } from "@/lib/nelson-time";
import { classifyEvent, type EventTiming } from "@/lib/event-dates";
import { DEMO_MODE } from "@/demo/config";
import { demoEvents } from "@/demo/fixtures";

/** Demo events in the same shape as CMS events. Demo images use a static path. */
function demoEventSummaries(today: string): EventSummary[] {
  return demoEvents(today).map((e) => ({
    _id: e._id,
    title: e.title,
    slug: e.slug,
    summary: e.summary,
    category: e.category,
    startsAt: e.startsAt,
    endsAt: e.endsAt,
    location: e.location,
    image: null,
    demoImagePath: e.imagePath,
    demoImageAlt: e.imageAlt,
  }));
}

export type EventSummary = {
  _id: string;
  title: string;
  slug: string;
  summary: string | null;
  category: string | null;
  startsAt: string | null;
  endsAt: string | null;
  location: string | null;
  image: (SanityImageSource & { alt?: string }) | null;
  /** Set only for demo events. Real events use the Sanity image field above. */
  demoImagePath?: string;
  demoImageAlt?: string;
};

export type EventDetail = EventSummary & { body: PortableTextBlock[] | null };

export type ClassifiedEvent = EventSummary & { timing: EventTiming };

/**
 * Published events, classified against the current Nelson date. The Nelson date
 * is read inside the cached function, so a new day is picked up when the
 * 60-second cache window expires. Events with missing or invalid start dates are
 * labelled "invalid" and kept out of the upcoming/past lists.
 */
export async function getEventListing(): Promise<{ today: string; events: ClassifiedEvent[] }> {
  "use cache";
  cacheTag("events");
  cacheLife("cms");

  const today = nelsonDateString();
  const events = await fetchPublished<EventSummary[]>(eventsQuery, "events");
  // Demo events appear only when the CMS has none and demo mode is on.
  const source = events.length > 0 || !DEMO_MODE ? events : demoEventSummaries(today);
  return {
    today,
    events: source.map((event) => ({ ...event, timing: classifyEvent(event.startsAt, today) })),
  };
}

/** One published event by slug, or null. A null result becomes a 404 in the page. */
export async function getEventBySlug(slug: string): Promise<EventDetail | null> {
  "use cache";
  cacheTag("events");
  cacheLife("cms");
  const cms = await fetchPublished<EventDetail | null>(eventBySlugQuery, "events", { slug });
  if (cms || !DEMO_MODE) return cms;
  const today = nelsonDateString();
  const match = demoEvents(today).find((e) => e.slug === slug);
  if (!match) return null;
  return {
    ...demoEventSummaries(today).find((s) => s.slug === slug)!,
    body: match.body,
  } as EventDetail;
}
