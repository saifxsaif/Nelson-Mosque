import Link from "next/link";
import { Landmark } from "lucide-react";
import { CONFIRMED_CONTACT, PRIMARY_NAV, SITE } from "@/lib/site";
import { Container } from "@/components/ui/container";
import { PlaceholderLabel } from "@/components/ui/placeholder-label";

/**
 * Shared footer. Shows only confirmed contact details.
 * Unconfirmed values render a visible Placeholder label (Requirement 8.2).
 */
export function SiteFooter() {
  return (
    <footer className="border-t-2 border-champagne-gold/40 bg-deep-forest-green text-soft-white">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Landmark aria-hidden="true" className="size-6 text-champagne-gold" />
            <span className="font-display text-lg font-semibold">{SITE.brandName}</span>
          </div>
          <p className="text-sm leading-6 text-primary-95">{SITE.formalName}, {SITE.locationLabel}.</p>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-gold">Navigation</h2>
          <ul className="flex flex-col gap-2">
            {PRIMARY_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-8 items-center text-sm text-primary-95 transition-colors duration-state-change hover:text-soft-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-3 text-sm text-primary-95">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-gold">Visit and contact</h2>
          <ContactLine label="Address" value={CONFIRMED_CONTACT.address} />
          <ContactLine label="Phone" value={CONFIRMED_CONTACT.phone} />
          <ContactLine label="Email" value={CONFIRMED_CONTACT.email} />
        </div>

        <div className="flex flex-col gap-3 rounded-md border border-primary-30 bg-primary-20 p-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-gold">Prayer times</h2>
          <p className="text-sm leading-6 text-primary-95">
            Timetable details are shown only once the masjid has approved them.
          </p>
          <Link
            href="/prayer-times"
            className="mt-1 inline-flex min-h-11 w-fit items-center text-sm font-semibold text-primary-90 underline-offset-4 hover:underline"
          >
            View prayer times
          </Link>
        </div>
      </Container>

      <div className="border-t border-primary-30">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-primary-95">
          <span>
            {SITE.brandName}. {SITE.formalName}.
          </span>
        </Container>
      </div>
    </footer>
  );
}

function ContactLine({ label, value }: { label: string; value: string | null }) {
  return (
    <p>
      <span className="block text-xs text-primary-90">{label}</span>
      {value ? (
        <span>{value}</span>
      ) : (
        <span className="inline-flex flex-wrap items-center gap-2">
          <span>Not yet confirmed</span>
          <PlaceholderLabel />
        </span>
      )}
    </p>
  );
}
