import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PortableTextBlock } from "@portabletext/types";
import { fetchPublished } from "./fetch";
import { aboutPageQuery } from "./queries";
import { DEMO_MODE } from "@/demo/config";
import { DEMO_ABOUT } from "@/demo/fixtures";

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
  const cms = await fetchPublished<AboutPage>(aboutPageQuery, "about");
  if (!DEMO_MODE) return cms;
  // Field-by-field fallback: each CMS field wins when present, otherwise the demo copy.
  return {
    introduction: cms?.introduction ?? (DEMO_ABOUT.introduction as unknown as PortableTextBlock[]),
    mission: cms?.mission ?? (DEMO_ABOUT.mission as unknown as PortableTextBlock[]),
    values: cms?.values?.length ? cms.values : [...DEMO_ABOUT.values],
    facilities: cms?.facilities?.length ? cms.facilities : [...DEMO_ABOUT.facilities],
    services: cms?.services?.length ? cms.services : [...DEMO_ABOUT.services],
    welcome: cms?.welcome ?? DEMO_ABOUT.welcome,
    visitCta: cms?.visitCta ?? DEMO_ABOUT.visitCta,
  };
}
