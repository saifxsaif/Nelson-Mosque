import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fetchPublished } from "./fetch";
import { homeAnnouncementsQuery, homeUpcomingEventsQuery } from "./queries/homepage";
import { siteSettingsQuery } from "./queries";
import { imageUrl } from "./image";
import { nelsonDateString } from "@/lib/nelson-time";
import { nelsonDateOf, nelsonMidnightIso } from "@/lib/event-dates";
import type { SanityImageSource } from "./image";
import { DEMO_MODE } from "@/demo/config";
import { demoAnnouncements, demoEvents } from "@/demo/fixtures";
import { getGalleryImages, type GalleryImage } from "./gallery-data";

/** Homepage shapes for demo announcements (pinned first, newest first, top three). */
function homeDemoAnnouncements(today: string): HomeAnnouncement[] {
  return demoAnnouncements(today)
    .map((a) => ({
      _id: a._id,
      title: a.title,
      slug: a.slug,
      summary: a.summary,
      category: a.category,
      publishedAt: a.publishedAt,
      pinned: a.pinned,
    }))
    .sort((x, y) => Number(y.pinned) - Number(x.pinned) || y.publishedAt.localeCompare(x.publishedAt))
    .slice(0, 3);
}

/** Homepage shapes for upcoming demo events (on or after today, soonest first, top three). */
function homeDemoEvents(today: string): HomeEvent[] {
  return demoEvents(today)
    .filter((e) => nelsonDateOf(e.startsAt) !== null && (nelsonDateOf(e.startsAt) as string) >= today)
    .sort((x, y) => x.startsAt.localeCompare(y.startsAt))
    .slice(0, 3)
    .map((e) => ({
      _id: e._id,
      title: e.title,
      slug: e.slug,
      summary: e.summary,
      category: e.category,
      startsAt: e.startsAt,
      location: e.location,
      image: null,
      demoImagePath: e.imagePath,
      demoImageAlt: e.imageAlt,
    })) as HomeEvent[];
}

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
  demoImagePath?: string;
  demoImageAlt?: string;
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
 * First four published gallery images as lightbox items. Uses the same src and
 * alt rules as the gallery page. Images without usable alt text are skipped.
 */
function toPreviewItems(images: GalleryImage[]) {
  return images
    .filter((img) => (img.image?.alt && img.image.alt.trim()) || (img.demoImagePath && img.demoImageAlt))
    .slice(0, 4)
    .map((img) => ({
      id: img._id,
      src: img.demoImagePath ?? imageUrl(img.image!, 900),
      alt: img.image?.alt ?? img.demoImageAlt ?? "",
      title: img.title,
      caption: img.caption,
      credit: img.credit,
    }));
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
    fetchPublished<HomeEvent[]>(homeUpcomingEventsQuery, "events", { todayStart: nelsonMidnightIso(today) }),
    fetchPublished<SiteSettings | null>(siteSettingsQuery, "site-settings"),
    getGalleryImages(),
  ]);

  // Demo fallback: same rules as the listing modules. CMS content always wins.
  const demoAnnouncementList = DEMO_MODE && announcements.length === 0 ? homeDemoAnnouncements(today) : null;
  const demoEventList = DEMO_MODE && events.length === 0 ? homeDemoEvents(today) : null;

  return {
    today,
    announcements: demoAnnouncementList ?? announcements,
    events: demoEventList ?? events,
    settings,
    galleryPreview: toPreviewItems(gallery),
  };
}
