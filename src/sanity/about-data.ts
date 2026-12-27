import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PortableTextBlock } from "@portabletext/types";
import { fetchPublished } from "./fetch";
import { aboutPageQuery } from "./queries";

export type AboutItem = { _key?: string; heading: string | null; text: string | null };

export type AboutPage = {
  introduction: PortableTextBlock[] | null;
  mission: PortableTextBlock[] | null;
  values: AboutItem[] | null;
  facilities: AboutItem[] | null;
  services: AboutItem[] | null;
  welcome: string | null;
  visitCta: string | null;
} | null;

/** Published About content. Null when the singleton has not been published. */
export async function getAboutPage(): Promise<AboutPage> {
  "use cache";
  cacheTag("about");
  cacheLife("cms");
  return fetchPublished<AboutPage>(aboutPageQuery, "about");
}
