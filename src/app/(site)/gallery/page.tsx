import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { Suspense } from "react";
import { GalleryGrid, type LightboxItem } from "@/components/gallery/lightbox";
import { Container } from "@/components/ui/container";
import { EmptyState, LoadingState } from "@/components/ui/page-states";
import { getGalleryImages } from "@/sanity/gallery-data";
import { imageUrl } from "@/sanity/image";

export const metadata: Metadata = buildPageMetadata({
  title: "Gallery",
  description: "Photographs from Nelson Masjid and its community.",
  path: "/gallery",
});

const COLLECTIONS = [
  { value: "architecture", label: "Architecture" },
  { value: "ramadan-eid", label: "Ramadan and Eid" },
  { value: "education", label: "Education" },
  { value: "community", label: "Community" },
] as const;

type SearchParams = Promise<{ collection?: string | string[] }>;

/**
 * Gallery. Only published images from Sanity are shown.
 * Collection filtering uses the ?collection= query string and ignores unknown values.
 * Images without alt text are never rendered, so no photograph appears without a
 * description. The schema also requires alt text at upload.
 * searchParams is read inside Suspense so the static shell can prerender.
 */
export default function GalleryPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-4 pb-10 pt-12 lg:pt-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Photography</p>
        <h1 className="font-display text-display-md font-semibold text-on-surface sm:text-display-md-desktop">Gallery</h1>
        <p className="max-w-2xl text-base leading-7 text-on-surface-variant">
          Moments from the masjid and community. Select a photograph to view it larger.
        </p>
      </Container>

      <Suspense fallback={<Container className="pb-16"><LoadingState label="Loading photographs" /></Container>}>
        <GalleryBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function GalleryBody({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const raw = Array.isArray(params.collection) ? params.collection[0] : params.collection;
  const collection = COLLECTIONS.find((c) => c.value === raw)?.value;

  const all = await getGalleryImages();
  // Real images need an asset and alt text. Demo images need a path and alt text.
  const publishable = all.filter(
    (img) =>
      (img.image && img.image.alt && img.image.alt.trim().length > 0) ||
      (img.demoImagePath && img.demoImageAlt),
  );
  const visible = collection ? publishable.filter((img) => img.collection === collection) : publishable;

  const items: LightboxItem[] = [];
  for (const img of visible) {
    const src = img.image ? imageUrl(img.image, 1200) : img.demoImagePath;
    const alt = img.image?.alt ?? img.demoImageAlt ?? "";
    if (!src) continue;
    items.push({
      id: img._id,
      src,
      alt,
      title: img.title,
      caption: img.caption,
      credit: img.credit,
    });
  }

  return (
    <Container className="flex flex-col gap-10 pb-16 lg:pb-24">
      <nav aria-label="Filter photographs by collection" className="flex flex-wrap gap-2">
        <Link
          href="/gallery"
          aria-current={collection ? undefined : "page"}
          className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${
            collection ? "border-outline-variant bg-soft-white text-on-surface-variant" : "border-deep-forest-green bg-deep-forest-green text-soft-white"
          }`}
        >
          All photographs
        </Link>
        {COLLECTIONS.map((c) => (
          <Link
            key={c.value}
            href={`/gallery?collection=${c.value}`}
            aria-current={collection === c.value ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${
              collection === c.value
                ? "border-deep-forest-green bg-deep-forest-green text-soft-white"
                : "border-outline-variant bg-soft-white text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {c.label}
          </Link>
        ))}
      </nav>

      {all.length === 0 ? (
        <EmptyState title="No photographs published yet">
          Photographs from the masjid will appear here once they have been published with descriptions.
        </EmptyState>
      ) : items.length === 0 ? (
        <EmptyState title="No photographs in this collection">
          Try another collection, or <Link className="font-semibold underline" href="/gallery">view all photographs</Link>.
        </EmptyState>
      ) : (
        <GalleryGrid items={items} />
      )}
    </Container>
  );
}
