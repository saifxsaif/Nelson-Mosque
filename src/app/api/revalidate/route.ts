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

    const tags = TAGS_BY_TYPE[body?._type ?? ""] ?? [];
    for (const tag of tags) {
      revalidateTag(tag, "max");
    }

    return NextResponse.json({ revalidated: tags });
  } catch (error) {
    // Log a diagnostic category only: no request body, no secret, no content.
    console.error("revalidate: webhook processing failed", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "Revalidation failed." }, { status: 500 });
  }
}
