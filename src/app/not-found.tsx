import type { Metadata } from "next";
import Link from "next/link";
import { Landmark } from "lucide-react";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you requested could not be found on the Nelson Masjid website.",
  robots: { index: false, follow: true },
};

const HELPFUL_LINKS = [
  { href: "/", label: "Homepage" },
  { href: "/prayer-times", label: "Prayer times" },
  { href: "/events", label: "Events" },
  { href: "/announcements", label: "Announcements" },
  { href: "/contact", label: "Contact" },
] as const;

/**
 * Root not-found. Rendered for unmatched URLs across the whole app (for example
 * /does-not-exist). It sits under the root layout, which has no site header or
 * footer, so it carries its own brand mark and links back into the site.
 *
 * Routes inside the public (site) group get the full header and footer from
 * src/app/(site)/not-found.tsx. The Studio at /admin keeps its own layout.
 */
export default function RootNotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex min-h-dvh flex-col items-center justify-center bg-surface px-5 py-16 text-on-surface"
    >
      <div className="flex w-full max-w-xl flex-col gap-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-deep-forest-green text-champagne-gold">
            <Landmark aria-hidden="true" className="size-5" />
          </span>
          <span className="flex flex-col">
            <span className="font-display text-base font-semibold leading-tight">{SITE.brandName}</span>
            <span className="text-xs text-on-surface-variant">{SITE.formalName}</span>
          </span>
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Error 404</p>
        <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">Page not found</h1>
        <p className="text-base leading-7 text-on-surface-variant">
          The page may have moved, or the link may be out of date. You can find the current information from the
          links below.
        </p>

        <nav aria-label="Helpful links" className="flex flex-wrap gap-3">
          {HELPFUL_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-sm border border-outline-variant bg-soft-white px-4 text-sm font-semibold text-deep-forest-green transition-colors duration-state-change hover:bg-primary-95"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
