import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { NotFoundState } from "@/components/ui/page-states";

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
 * Branded not-found page for the public site.
 *
 * Rendered inside the (site) layout, so the shared header and footer stay in place.
 * Used for unmatched public paths and for notFound() calls from detail routes
 * (unknown or unpublished event and announcement slugs). Next.js returns HTTP 404
 * for both cases.
 */
export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-6 py-16 lg:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Error 404</p>
        <h1 className="font-display text-4xl font-semibold text-on-surface sm:text-5xl">Page not found</h1>
        <NotFoundState title="We could not find that page">
          <p>
            The page may have moved, or the link may be out of date. You can find the current information from the
            links below.
          </p>
        </NotFoundState>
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
      </Container>
    </main>
  );
}
