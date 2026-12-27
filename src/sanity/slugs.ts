import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { groq } from "next-sanity";
import { fetchPublished } from "./fetch";

/**
 * Published slugs for static generation. Drafts are excluded by the published
 * perspective and by the explicit `drafts.**` filter, so a draft slug never
 * becomes a prerendered page.
 */
const PUBLISHED = `!(_id in path("drafts.**"))`;

const publishedEventSlugsQuery = groq`
  *[_type == "event" && defined(slug.current) && ${PUBLISHED}].slug.current
`;

const publishedAnnouncementSlugsQuery = groq`
  *[_type == "announcement" && defined(slug.current) && ${PUBLISHED}].slug.current
`;

/**
 * Reserved placeholder used when no published slugs exist.
 *
 * Cache Components requires generateStaticParams to return at least one complete
 * parameter set. The placeholder is not a slug an editor is expected to use, and
 * the route treats it as not found, so it never renders content. Nothing in the
 * schema prevents an editor from choosing this exact slug, so the route also
 * refuses to render any document whose slug equals the placeholder.
 */
export const RESERVED_PLACEHOLDER_SLUG = "__no-published-slug__";

/** Published event slugs, cached with the cms lifetime and the events tag. */
export async function getPublishedEventSlugs(): Promise<string[]> {
  "use cache";
  cacheTag("events");
  cacheLife("cms");
  return fetchPublished<string[]>(publishedEventSlugsQuery, "events");
}

/** Published announcement slugs, cached with the cms lifetime and the announcements tag. */
export async function getPublishedAnnouncementSlugs(): Promise<string[]> {
  "use cache";
  cacheTag("announcements");
  cacheLife("cms");
  return fetchPublished<string[]>(publishedAnnouncementSlugsQuery, "announcements");
}
