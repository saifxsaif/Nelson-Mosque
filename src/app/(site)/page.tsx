import type { Metadata } from "next";
import { AnnouncementsPreview, UpcomingEventsPreview } from "@/components/home/content-previews";
import { Hero } from "@/components/home/hero";
import { Suspense } from "react";
import { HomeDailyPrayerHero, HomeDailyPrayerSummary } from "@/components/home/daily-prayer-blocks";
import { PrayerUnavailableHint } from "@/components/home/prayer-summary";
import { AboutSection, GalleryPreview, VisitSection } from "@/components/home/remaining-sections";
import { Container } from "@/components/ui/container";
import { SITE } from "@/lib/site";
import { getHomepageContent } from "@/sanity/homepage-data";

export const metadata: Metadata = {
  title: `${SITE.brandName} | ${SITE.formalName}`,
  description: SITE.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE.brandName} | ${SITE.formalName}`,
    description: SITE.description,
    url: "/",
  },
};

/**
 * Homepage. Section order follows Requirement 3 and the Stitch reference:
 * hero, prayer summary, announcements, upcoming events, about, gallery, visit.
 * Every section reads published Sanity content and renders an empty state when
 * nothing is published. No prayer values, events, or contact details are invented.
 */
export default async function HomePage() {
  const content = await getHomepageContent();

  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Hero
        nextPrayerSlot={
          <Suspense fallback={<PrayerUnavailableHint day={null} />}>
            <HomeDailyPrayerHero />
          </Suspense>
        }
      />

      <Container className="flex flex-col gap-16 py-16 lg:gap-24 lg:py-24">
        <Suspense fallback={<PrayerUnavailableHint day={null} />}>
          <HomeDailyPrayerSummary />
        </Suspense>
        <AnnouncementsPreview items={content.announcements} />
        <UpcomingEventsPreview items={content.events} />
        <AboutSection hasContent={false} />
        <GalleryPreview items={content.galleryPreview} />
        <VisitSection settings={content.settings} />
      </Container>
    </main>
  );
}
