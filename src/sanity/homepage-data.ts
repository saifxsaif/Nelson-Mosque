import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fetchPublished } from "./fetch";
import { homeAnnouncementsQuery, homeUpcomingEventsQuery } from "./queries/homepage";
import { siteSettingsQuery } from "./queries";
import { galleryImagesQuery } from "./queries";
import { nelsonDateString } from "@/lib/nelson-time";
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
 * Start of the current Nelson day as an ISO instant (Pacific/Auckland).
 * Read inside a cached function so the value is computed in a cache boundary,
 * not during an uncached render.
 */
function nelsonDayStartIso(day: string): string {
  // Pacific/Auckland offset for this date, derived from the timezone database.
  const probe = new Date(`${day}T12:00:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Pacific/Auckland",
    timeZoneName: "longOffset",
  }).formatToParts(probe);
  const raw = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  const offset = raw.replace("GMT", "") || "+00:00";
  return new Date(`${day}T00:00:00${offset}`).toISOString();
}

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
    fetchPublished<HomeEvent[]>(homeUpcomingEventsQuery, "events", { todayStart: nelsonDayStartIso(today) }),
    fetchPublished<SiteSettings | null>(siteSettingsQuery, "site-settings"),
    fetchPublished<unknown[]>(galleryImagesQuery, "gallery"),
  ]);

  return { today, announcements, events, settings, galleryCount: gallery.length };
}
