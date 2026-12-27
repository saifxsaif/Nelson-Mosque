import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fetchPublished } from "./fetch";
import { homeAnnouncementsQuery, homeUpcomingEventsQuery } from "./queries/homepage";
import { galleryImagesQuery, siteSettingsQuery } from "./queries";
import { nelsonDateString } from "@/lib/nelson-time";
import { nelsonMidnightIso } from "@/lib/event-dates";
import type { SanityImageSource } from "./image";

export type HomeAnnouncement = {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  category: string | null;
  publishedAt: string;
  pinned: boolean | null;
};

export type HomeEvent = {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  category: string | null;
  startsAt: string;
  location: string | null;
  image: (SanityImageSource & { alt?: string }) | null;
};

export type SiteSettings = {
  brandName: string | null;
  formalName: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  directionsUrl: string | null;
};

/**
 * Homepage content, read inside one cache boundary with the 60-second cms
 * lifetime. The Nelson date is read here, so the upcoming-events cut-off
 * refreshes with the cache rather than at build time.
 */
export async function getHomepageContent() {
  "use cache";
  cacheTag("announcements", "events", "site-settings", "gallery");
  cacheLife("cms");

  const today = nelsonDateString();
  const [announcements, events, settings, gallery] = await Promise.all([
    fetchPublished<HomeAnnouncement[]>(homeAnnouncementsQuery, "announcements"),
    fetchPublished<HomeEvent[]>(homeUpcomingEventsQuery, "events", { todayStart: nelsonMidnightIso(today) }),
    fetchPublished<SiteSettings | null>(siteSettingsQuery, "site-settings"),
    fetchPublished<unknown[]>(galleryImagesQuery, "gallery"),
  ]);

  return { today, announcements, events, settings, galleryCount: gallery.length };
}
