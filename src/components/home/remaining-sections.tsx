import Link from "next/link";
import { ArrowRight, Camera, Landmark, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaceholderLabel } from "@/components/ui/placeholder-label";
import { GalleryGrid, type LightboxItem } from "@/components/gallery/lightbox";
import type { SiteSettings } from "@/sanity/homepage-data";

/**
 * About the masjid. Stays in the page order on mobile; the layout stacks
 * instead of hiding the section.
 * Until the masjid's About content is published, shows a clear empty state.
 */
export function AboutSection({ hasContent }: { hasContent: boolean }) {
  return (
    <section aria-labelledby="home-about" className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
      <div className="flex flex-col gap-5 lg:col-span-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Our masjid</p>
        <h2 id="home-about" className="font-display text-3xl font-semibold leading-tight text-on-surface sm:text-4xl">
          About Nelson Masjid
        </h2>
        {hasContent ? (
          <p className="text-base leading-7 text-on-surface-variant">
            Learn about our community, facilities and services on the About page.
          </p>
        ) : (
          <p className="text-base leading-7 text-on-surface-variant">
            Information about the masjid, its community and its services will appear here once the masjid has
            published it.
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/about" variant="primary" className="w-full sm:w-auto">
            Learn about our masjid
          </Button>
          <Button href="/contact" variant="tertiary" className="w-full sm:w-auto">
            Plan a first visit
          </Button>
        </div>
      </div>
      <div className="lg:col-span-6">
        <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-outline bg-surface-container-low p-6 text-center">
          <Landmark aria-hidden="true" className="size-10 text-primary" />
          <p className="text-sm text-on-surface-variant">No photograph has been published for this section yet.</p>
        </div>
      </div>
    </section>
  );
}

/**
 * Gallery preview. On mobile it shows a single-column stack of up to three
 * photographs, so the section is kept rather than removed.
 * Gallery images are published through Sanity; none exist yet, so this shows
 * the empty state.
 */
export function GalleryPreview({ items }: { items: LightboxItem[] }) {
  return (
    <section aria-labelledby="home-gallery" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Life at the masjid</p>
          <h2 id="home-gallery" className="mt-2 font-display text-3xl font-semibold text-on-surface">
            Community gallery
          </h2>
        </div>
        <Link
          href="/gallery"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-deep-forest-green underline-offset-4 hover:underline"
        >
          Open full gallery
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      {items.length > 0 ? (
        <GalleryGrid items={items} />
      ) : (
        <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-outline bg-surface-container-low p-6 sm:flex-row sm:items-center">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-primary-container">
            <Camera aria-hidden="true" className="size-6 text-primary" />
          </span>
          <div>
            <p className="font-semibold text-on-surface">No photographs published yet</p>
            <p className="mt-1 text-sm text-on-surface-variant">
              Photographs from the masjid will appear here once they are published with descriptions.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * Visit section. Shows only confirmed details. Each unconfirmed value is
 * labelled, and no map, directions or social link is rendered until approved.
 */
export function VisitSection({ settings }: { settings: SiteSettings | null }) {
  const address = settings?.address ?? null;
  const phone = settings?.phone ?? null;
  const email = settings?.email ?? null;
  const directionsUrl = settings?.directionsUrl ?? null;

  return (
    <section aria-labelledby="home-visit" className="grid gap-6 rounded-xl border border-outline-variant bg-soft-white p-6 shadow-soft sm:p-8 lg:grid-cols-12 lg:gap-8">
      <div className="flex flex-col gap-5 lg:col-span-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Visit us</p>
        <h2 id="home-visit" className="font-display text-3xl font-semibold text-on-surface">
          Finding Nelson Masjid
        </h2>
        <dl className="flex flex-col gap-4">
          <ContactRow icon={<MapPin aria-hidden="true" className="size-5" />} label="Address" value={address} />
          <ContactRow icon={<Phone aria-hidden="true" className="size-5" />} label="Phone" value={phone} />
          <ContactRow icon={<Mail aria-hidden="true" className="size-5" />} label="Email" value={email} />
        </dl>
        <div className="flex flex-col gap-3 sm:flex-row">
          {directionsUrl ? (
            <Button href={directionsUrl} variant="primary" className="w-full sm:w-auto" icon={<Navigation aria-hidden="true" className="size-4" />}>
              Get directions
            </Button>
          ) : (
            <Button href="/contact" variant="secondary" className="w-full sm:w-auto">
              Contact and location details
            </Button>
          )}
        </div>
      </div>
      <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-outline bg-surface-container-low p-6 text-center lg:col-span-5">
        <MapPin aria-hidden="true" className="size-8 text-primary" />
        <p className="text-sm text-on-surface-variant">A map will appear here once the masjid&apos;s location is confirmed.</p>
      </div>
    </section>
  );
}

function ContactRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | null }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-primary">{icon}</span>
      <div className="flex flex-col gap-1">
        <dt className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{label}</dt>
        <dd className="text-base text-on-surface">
          {value ? (
            value
          ) : (
            <span className="inline-flex flex-wrap items-center gap-2 text-on-surface-variant">
              Not yet confirmed
              <PlaceholderLabel />
            </span>
          )}
        </dd>
      </div>
    </div>
  );
}
