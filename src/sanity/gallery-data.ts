import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fetchPublished } from "./fetch";
import { galleryImagesQuery } from "./queries";
import type { SanityImageSource } from "./image";

export type GalleryImage = {
  _id: string;
  title: string;
  image: (SanityImageSource & { alt?: string }) | null;
  caption: string | null;
  credit: string | null;
  collection: string | null;
};

/** Published gallery images in display order. */
export async function getGalleryImages(): Promise<GalleryImage[]> {
  "use cache";
  cacheTag("gallery");
  cacheLife("cms");
  return fetchPublished<GalleryImage[]>(galleryImagesQuery, "gallery");
}
