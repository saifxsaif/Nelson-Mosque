import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { sanityDataset, sanityProjectId } from "./env";

const builder = createImageUrlBuilder({
  projectId: sanityProjectId,
  dataset: sanityDataset,
});

/** Optimised image builder: automatic format (WebP/AVIF when supported) and a max-fit crop. */
export function urlFor(source: SanityImageSource) {
  return builder.image(source).auto("format").fit("max");
}

/** Width-constrained URL for a Sanity image, sized to the rendered width (Requirement 9.10). */
export function imageUrl(source: SanityImageSource, width: number): string {
  return urlFor(source).width(width).url();
}

export type { SanityImageSource };
