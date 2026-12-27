import { groq } from "next-sanity";

/*
 * Homepage queries. Published content only: every query goes through the
 * published-perspective client and also filters out drafts.
 */

const PUBLISHED = `!(_id in path("drafts.**"))`;

/** Latest published announcements, pinned first, then newest. */
export const homeAnnouncementsQuery = groq`
  *[_type == "announcement" && defined(slug.current) && ${PUBLISHED}]
  | order(pinned desc, publishedAt desc)[0...3]{
    _id, title, "slug": slug.current, summary, category, publishedAt, pinned
  }
`;

/**
 * Published events that start on or after the Nelson date passed in as $today.
 * Passing the date in keeps the filter in Pacific/Auckland time.
 */
export const homeUpcomingEventsQuery = groq`
  *[_type == "event" && defined(slug.current) && ${PUBLISHED}
    && dateTime(startsAt) >= dateTime($todayStart)]
  | order(startsAt asc)[0...3]{
    _id, title, "slug": slug.current, summary, category, startsAt, location, image
  }
`;
