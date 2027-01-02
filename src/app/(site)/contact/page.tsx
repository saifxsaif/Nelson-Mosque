import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/page-metadata";
import { Mail, MapPin, Navigation, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PlaceholderLabel } from "@/components/ui/placeholder-label";
import { getSiteSettings } from "@/sanity/site-settings-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact and location",
  description: "Contact details, visiting information and directions for Nelson Masjid.",
  path: "/contact",
});

/**
 * Contact and location. Each value is shown only when the masjid has confirmed
 * it in Sanity. Unconfirmed values show a "Not yet confirmed" label. No map,
 * directions link or phone number from the Stitch prototype is used.
 */
export default async function ContactPage() {
  const settings = await getSiteSettings();
  const address = settings?.address ?? null;
  const phone = settings?.phone ?? null;
  const email = settings?.email ?? null;
  const directionsUrl = settings?.directionsUrl ?? null;

  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-4 pb-10 pt-12 lg:pt-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Visit and connect</p>
        <h1 className="font-display text-display-md font-semibold text-on-surface sm:text-display-md-desktop">Contact and location</h1>
        <p className="max-w-2xl text-base leading-7 text-on-surface-variant">
          Find the masjid, or get in touch with the community team.
        </p>
      </Container>

      <Container className="grid gap-10 pb-16 lg:grid-cols-12 lg:gap-12 lg:pb-24">
        <section aria-labelledby="contact-details" className="flex flex-col gap-6 rounded-xl border border-outline-variant bg-soft-white p-6 shadow-soft sm:p-8 lg:col-span-5">
          <h2 id="contact-details" className="font-display text-2xl font-semibold text-on-surface">
            Visit and contact details
          </h2>
          <dl className="flex flex-col gap-5">
            <Detail icon={<MapPin aria-hidden="true" className="size-5" />} label="Address" value={address} />
            <Detail icon={<Phone aria-hidden="true" className="size-5" />} label="Phone" value={phone} />
            <Detail icon={<Mail aria-hidden="true" className="size-5" />} label="Email" value={email} />
          </dl>

          {directionsUrl ? (
            <Button href={directionsUrl} variant="primary" icon={<Navigation aria-hidden="true" className="size-4" />}>
              Get directions
            </Button>
          ) : (
            <p className="text-sm text-on-surface-variant">
              Directions will be linked here once the masjid&apos;s destination has been confirmed.
            </p>
          )}

          <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed border-outline bg-surface-container-low p-6 text-center text-sm text-on-surface-variant">
            A map will appear here once the masjid&apos;s location has been confirmed.
          </div>
        </section>

        <section aria-labelledby="contact-form-heading" className="flex flex-col gap-6 lg:col-span-7">
          <div className="flex flex-col gap-2">
            <h2 id="contact-form-heading" className="font-display text-2xl font-semibold text-on-surface">
              Send a message
            </h2>
            <p className="text-sm leading-6 text-on-surface-variant">
              Ask about visiting, community support or hall bookings.
            </p>
          </div>
          <ContactForm deliveryConfigured={false} />
        </section>
      </Container>
    </main>
  );
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | null }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-primary">{icon}</span>
      <div className="flex flex-col gap-1">
        <dt className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{label}</dt>
        <dd className="text-base text-on-surface">
          {value ?? (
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
