import { groq } from "next-sanity";

/*
 * Typed GROQ conventions:
 * - Every public query must read through `publicClient`, which uses
 *   perspective "published". Queries also filter on `!(_id in path("drafts.**"))`
 *   as a second safeguard, so a draft can never be returned.
 * - Only published content is returned. Archived documents are not part of the
 *   schema, so no separate archived flag is needed.
 * - Result types are declared next to each query and kept narrow on purpose.
 */

const PUBLISHED = `!(_id in path("drafts.**"))`;

export const siteSettingsQuery = groq`
  *[_type == "siteSettings" && ${PUBLISHED}][0]{
    brandName, formalName, address, phone, email, directionsUrl
  }
`;

export const eventsQuery = groq`
  *[_type == "event" && defined(slug.current) && ${PUBLISHED}] | order(startsAt asc){
    _id, title, "slug": slug.current, summary, category, startsAt, endsAt, location, image
  }
`;

export const eventBySlugQuery = groq`
  *[_type == "event" && slug.current == $slug && ${PUBLISHED}][0]{
    _id, title, "slug": slug.current, summary, category, startsAt, endsAt, location, image, body
  }
`;

/*
 * Listing query. `body` is included so the selected-notice reading panel can
 * show the chosen announcement without navigating away. Only published
 * documents with a slug are returned.
 */
export const announcementsQuery = groq`
  *[_type == "announcement" && defined(slug.current) && ${PUBLISHED}] | order(publishedAt desc){
    _id, title, "slug": slug.current, summary, category, publishedAt, pinned, body
  }
`;

export const announcementBySlugQuery = groq`
  *[_type == "announcement" && slug.current == $slug && ${PUBLISHED}][0]{
    _id, title, "slug": slug.current, summary, category, publishedAt, pinned, body, contactLink
  }
`;

export const galleryImagesQuery = groq`
  *[_type == "galleryImage" && ${PUBLISHED}] | order(order asc, title asc){
    _id, title, image, caption, credit, collection
  }
`;

export const aboutPageQuery = groq`
  *[_type == "aboutPage" && ${PUBLISHED}][0]{
    introduction, mission, values, facilities, services, welcome, visitCta
  }
`;
