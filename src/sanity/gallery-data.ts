import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fetchPublished } from "./fetch";
import { galleryImagesQuery } from "./queries";
import { DEMO_MODE } from "@/demo/config";
import { DEMO_GALLERY } from "@/demo/fixtures";
import type { SanityImageSource } from "./image";

export type GalleryImage = {
  _id: string;
  title: string;
  image: (SanityImageSource & { alt?: string }) | null;
  caption: string | null;
  credit: string | null;
  collection: string | null;
  /** Set only for demo images. Real images use the Sanity asset above. */
  demoImagePath?: string;
  demoImageAlt?: string;
};

/** Published gallery images in display order. */
export async function getGalleryImages(): Promise<GalleryImage[]> {
  "use cache";
  cacheTag("gallery");
  cacheLife("cms");
  const cms = await fetchPublished<GalleryImage[]>(galleryImagesQuery, "gallery");
  if (cms.length > 0 || !DEMO_MODE) return cms;
  // Demo images carry a static path instead of a Sanity asset.
  return DEMO_GALLERY.map((d) => ({
    _id: d._id,
    title: d.title,
    image: null,
    caption: d.caption,
    credit: d.credit,
    collection: d.collection,
    demoImagePath: d.imagePath,
    demoImageAlt: d.alt,
  }));
}
