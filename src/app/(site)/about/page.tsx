import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/page-metadata";
import { Building2, HandHeart, Heart, Landmark, Sparkles } from "lucide-react";
import { RichText } from "@/components/content/portable-text";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/page-states";
import { SITE } from "@/lib/site";
import { getAboutPage, type AboutItem } from "@/sanity/about-data";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description: `About ${SITE.brandName}, the ${SITE.formalName} in Nelson, Aotearoa New Zealand.`,
  path: "/about",
});

/**
 * About page. Section order follows Requirement 4.1: introduction, mission,
 * values, facilities, services, welcome, visit CTA. Every word comes from the
 * published About document; nothing is written into the page.
 */
export default async function AboutPageRoute() {
  const about = await getAboutPage();

  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      {/* 1. Editorial hero: introduction */}
      <Container className="grid gap-10 pb-16 pt-12 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-24 lg:pt-20">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">About our community</p>
          <h1 className="font-display text-display-md font-semibold leading-tight text-on-surface sm:text-display-md-desktop">
            {SITE.brandName}
          </h1>
          {about?.introduction ? (
            <RichText value={about.introduction} />
          ) : (
            <EmptyState title="Introduction not yet published">
              The introduction to the masjid and its community will appear here once it has been published.
            </EmptyState>
          )}
        </div>
        <div className="hidden lg:col-span-5 lg:block">
          <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-outline bg-surface-container-low">
            <Landmark aria-hidden="true" className="size-12 text-primary" />
          </div>
        </div>
      </Container>

      {/* 2. Mission */}
      {about?.mission && (
        <section aria-labelledby="about-mission" className="border-y border-outline-variant bg-surface-container-low py-16 lg:py-24">
          <Container className="grid gap-6 lg:grid-cols-12">
            <h2 id="about-mission" className="font-display text-3xl font-semibold text-on-surface lg:col-span-4">
              Our mission
            </h2>
            <div className="lg:col-span-8">
              <RichText value={about.mission} />
            </div>
          </Container>
        </section>
      )}

      {/* 3. Values */}
      <section aria-labelledby="about-values" className="py-16 lg:py-24">
        <Container className="flex flex-col gap-10">
          <h2 id="about-values" className="font-display text-3xl font-semibold text-on-surface">
            Our values
          </h2>
          <ItemGrid items={about?.values ?? null} icon={<Heart aria-hidden="true" className="size-5" />} emptyTitle="Values not yet published" />
        </Container>
      </section>

      {/* 4. Facilities */}
      <section aria-labelledby="about-facilities" className="border-y border-outline-variant bg-surface-container-low py-16 lg:py-24">
        <Container className="flex flex-col gap-10">
          <h2 id="about-facilities" className="font-display text-3xl font-semibold text-on-surface">
            Facilities
          </h2>
          <ItemGrid items={about?.facilities ?? null} icon={<Building2 aria-hidden="true" className="size-5" />} emptyTitle="Facilities not yet published" />
        </Container>
      </section>

      {/* 5. Services */}
      <section aria-labelledby="about-services" className="py-16 lg:py-24">
        <Container className="flex flex-col gap-10">
          <h2 id="about-services" className="font-display text-3xl font-semibold text-on-surface">
            Services
          </h2>
          <ItemGrid items={about?.services ?? null} icon={<HandHeart aria-hidden="true" className="size-5" />} emptyTitle="Services not yet published" />
        </Container>
      </section>

      {/* 6. Welcoming message */}
      {about?.welcome && (
        <section aria-labelledby="about-welcome" className="px-5 pb-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 rounded-xl bg-deep-forest-green px-6 py-12 text-center text-soft-white sm:px-12">
            <Sparkles aria-hidden="true" className="size-6 text-champagne-gold" />
            <h2 id="about-welcome" className="sr-only">Welcome</h2>
            <p className="font-display text-2xl font-semibold leading-snug sm:text-3xl">{about.welcome}</p>
          </div>
        </section>
      )}

      {/* 7. Visit CTA */}
      <section aria-labelledby="about-visit" className="pb-16 lg:pb-24">
        <Container className="flex flex-col items-start gap-5 rounded-xl border border-outline-variant bg-soft-white p-8 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <h2 id="about-visit" className="font-display text-2xl font-semibold text-on-surface">
              Visiting for the first time?
            </h2>
            <p className="text-sm text-on-surface-variant">Find contact and visiting details for the masjid.</p>
          </div>
          <Button href="/contact" variant="primary" className="w-full sm:w-auto">
            {about?.visitCta ?? "Plan your visit"}
          </Button>
        </Container>
      </section>
    </main>
  );
}

function ItemGrid({
  items,
  icon,
  emptyTitle,
}: {
  items: AboutItem[] | null;
  icon: React.ReactNode;
  emptyTitle: string;
}) {
  const real = (items ?? []).filter((item) => item.heading);
  if (real.length === 0) {
    return <EmptyState title={emptyTitle}>This section will appear here once the masjid has published it.</EmptyState>;
  }
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {real.map((item, index) => (
        <li key={item._key ?? `${item.heading}-${index}`} className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-soft-white p-6 shadow-soft">
          <span className="flex size-10 items-center justify-center rounded-md bg-primary-container text-primary">{icon}</span>
          <h3 className="font-display text-xl font-semibold text-on-surface">{item.heading}</h3>
          {item.text && <p className="text-sm leading-6 text-on-surface-variant">{item.text}</p>}
        </li>
      ))}
    </ul>
  );
}
