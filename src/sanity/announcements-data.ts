import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PortableTextBlock } from "@portabletext/types";
import { fetchPublished } from "./fetch";
import { announcementBySlugQuery, announcementsQuery } from "./queries";

export type AnnouncementSummary = {
  _id: string;
  title: string;
  slug: string;
  summary: string | null;
  category: string | null;
  publishedAt: string | null;
  pinned: boolean | null;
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
  return fetchPublished<AnnouncementSummary[]>(announcementsQuery, "announcements");
}

/** One published announcement by slug, or null (rendered as 404 by the page). */
export async function getAnnouncementBySlug(slug: string): Promise<AnnouncementDetail | null> {
  "use cache";
  cacheTag("announcements");
  cacheLife("cms");
  return fetchPublished<AnnouncementDetail | null>(announcementBySlugQuery, "announcements", { slug });
}
