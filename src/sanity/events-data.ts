import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PortableTextBlock } from "@portabletext/types";
import { fetchPublished } from "./fetch";
import { eventBySlugQuery, eventsQuery } from "./queries";
import type { SanityImageSource } from "./image";
import { nelsonDateString } from "@/lib/nelson-time";
import { classifyEvent, type EventTiming } from "@/lib/event-dates";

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
  return {
    today,
    events: events.map((event) => ({ ...event, timing: classifyEvent(event.startsAt, today) })),
  };
}

/** One published event by slug, or null. A null result becomes a 404 in the page. */
export async function getEventBySlug(slug: string): Promise<EventDetail | null> {
  "use cache";
  cacheTag("events");
  cacheLife("cms");
  return fetchPublished<EventDetail | null>(eventBySlugQuery, "events", { slug });
}
