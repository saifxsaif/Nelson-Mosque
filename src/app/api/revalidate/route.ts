import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

/** Read on the server only. This route is never bundled for the browser. */
const sanityRevalidateSecret = process.env.SANITY_REVALIDATE_SECRET || undefined;

/**
 * Sanity webhook receiver that refreshes cached public content.
 *
 * - Requests must carry a valid Sanity signature made with
 *   SANITY_REVALIDATE_SECRET. Unsigned or mis-signed requests get 401.
 * - The secret is server-only and is never returned in responses or logs.
 * - Errors return a generic message (Requirement 10.11).
 * - Only content tags are revalidated; no custom alerting or retry is added.
 */

type WebhookBody = {
  _type?: string;
};

/** Map Sanity document types to the cache tags used by public queries. */
const TAGS_BY_TYPE: Record<string, string[]> = {
  siteSettings: ["site-settings"],
  aboutPage: ["about"],
  event: ["events"],
  announcement: ["announcements"],
  galleryImage: ["gallery"],
  prayerTimetable: ["prayer-timetable"],
};

export async function POST(request: NextRequest) {
  if (!sanityRevalidateSecret) {
    // Not configured: refuse rather than accept unsigned requests.
    return NextResponse.json({ error: "Revalidation is not configured." }, { status: 503 });
  }

  try {
    const { isValidSignature, body } = await parseBody<WebhookBody>(request, sanityRevalidateSecret);

    if (!isValidSignature) {
      return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
    }

    // A delete or unpublish can arrive without a document body, so the type is
    // unknown. In that case every public content tag is expired. This is the
    // safe direction: a delete can never leave a removed page cached, and the
    // cost is one refetch per tag.
    const tags =
      body?._type && TAGS_BY_TYPE[body._type]
        ? TAGS_BY_TYPE[body._type]
        : Array.from(new Set(Object.values(TAGS_BY_TYPE).flat()));

    // expire: 0 means the next request reads fresh data instead of serving a stale
    // copy. Unpublished or deleted pages must stop being served at once, so the
    // stale-while-revalidate profile ("max") is not used here.
    for (const tag of tags) {
      revalidateTag(tag, { expire: 0 });
    }

    return NextResponse.json({ revalidated: tags });
  } catch (error) {
    // Log a diagnostic category only: no request body, no secret, no content.
    console.error("revalidate: webhook processing failed", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "Revalidation failed." }, { status: 500 });
  }
}
