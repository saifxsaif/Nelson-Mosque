import type { Metadata } from "next";
import { SITE } from "./site.ts";

/**
 * Builds consistent page metadata: title, description, canonical URL,
 * Open Graph and Twitter card fields.
 *
 * Every page passes its own path, so canonical and og:url always match the page.
 * The layout title template adds " | Nelson Masjid" to the title.
 *
 * An image is added only when the caller supplies a real, verified image URL.
 * Without one, no image metadata is emitted.
 */

export type PageMetadataInput = {
  title: string;
  /** Omitted when the source has no real description. No placeholder text is invented. */
  description?: string | null;
  path: string;
  /** Optional absolute image URL for social sharing. Omit when no real image exists. */
  image?: { url: string; alt: string } | null;
  /** "article" for announcements and events, otherwise "website". */
  type?: "website" | "article";
  /** Pass false to keep a page out of search results (used for 404 pages). */
  index?: boolean;
};

export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const images = input.image ? [{ url: input.image.url, alt: input.image.alt }] : undefined;
  const index = input.index ?? true;
  const description = input.description ?? undefined;

  return {
    title: input.title,
    ...(description ? { description } : {}),
    alternates: { canonical: input.path },
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: input.title,
      ...(description ? { description } : {}),
      url: input.path,
      siteName: SITE.brandName,
      locale: "en_NZ",
      type: input.type ?? "website",
      ...(images ? { images } : {}),
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: input.title,
      ...(description ? { description } : {}),
      ...(images ? { images: images.map((i) => i.url) } : {}),
    },
  };
}
