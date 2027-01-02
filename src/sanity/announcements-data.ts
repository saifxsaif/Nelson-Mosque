import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PortableTextBlock } from "@portabletext/types";
import { fetchPublished } from "./fetch";
import { announcementBySlugQuery, announcementsQuery } from "./queries";
import { nelsonDateString } from "@/lib/nelson-time";
import { DEMO_MODE } from "@/demo/config";
import { demoAnnouncements } from "@/demo/fixtures";

export type AnnouncementSummary = {
  _id: string;
  title: string;
  slug: string;
  summary: string | null;
  category: string | null;
  publishedAt: string | null;
  pinned: boolean | null;
  /** Body is included for the listing's reading panel. Null when no body is published. */
  body: PortableTextBlock[] | null;
};

export type AnnouncementDetail = AnnouncementSummary & {
  body: PortableTextBlock[] | null;
  contactLink: string | null;
};

/** Published announcements, newest first, as listed by the existing query. */
export async function getAnnouncementListing(): Promise<AnnouncementSummary[]> {
  "use cache";
  cacheTag("announcements");
  cacheLife("cms");
  const cms = await fetchPublished<AnnouncementSummary[]>(announcementsQuery, "announcements");
  if (cms.length > 0 || !DEMO_MODE) return cms;
  return demoAnnouncements(nelsonDateString()).map((a) => ({
    _id: a._id,
    title: a.title,
    slug: a.slug,
    summary: a.summary,
    category: a.category,
    publishedAt: a.publishedAt,
    pinned: a.pinned,
    body: a.body,
  }));
}

/** One published announcement by slug, or null (rendered as 404 by the page). */
export async function getAnnouncementBySlug(slug: string): Promise<AnnouncementDetail | null> {
  "use cache";
  cacheTag("announcements");
  cacheLife("cms");
  const cms = await fetchPublished<AnnouncementDetail | null>(announcementBySlugQuery, "announcements", { slug });
  if (cms || !DEMO_MODE) return cms;
  const match = demoAnnouncements(nelsonDateString()).find((a) => a.slug === slug);
  return match ?? null;
}
