import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/page-metadata";
import { AnnouncementReader } from "@/components/announcements/announcement-reader";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/page-states";
import { getAnnouncementListing } from "@/sanity/announcements-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Announcements",
  description: "Published notices and updates from Nelson Masjid.",
  path: "/announcements",
});

/**
 * Announcements listing with a selected-notice reading panel (Requirement 4.5).
 *
 * The pinned callout appears only when a published announcement is pinned. The
 * reader below holds the full list, so every published item is selectable. The
 * Stitch prototype's example notice is never shown.
 */
export default async function AnnouncementsPage() {
  const items = await getAnnouncementListing();
  const pinned = items.filter((item) => item.pinned === true);

  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-4 pb-10 pt-12 lg:pt-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Community noticeboard</p>
        <h1 className="font-display text-display-md font-semibold text-on-surface sm:text-display-md-desktop">Announcements</h1>
        <p className="max-w-2xl text-base leading-7 text-on-surface-variant">
          Notices and updates for the community in Nelson and Tasman.
        </p>
      </Container>

      <Container className="flex flex-col gap-12 pb-16 lg:pb-24">
        {items.length === 0 ? (
          <EmptyState title="No announcements published yet">
            Notices from the masjid will be listed here once they have been published.
          </EmptyState>
        ) : (
          <>
            {pinned.length > 0 && (
              <section aria-labelledby="pinned-notices" className="flex flex-col gap-3 rounded-xl border border-accent-container bg-accent-container/40 p-6 sm:p-8">
                <h2 id="pinned-notices" className="font-display text-2xl font-semibold text-on-surface">
                  Pinned notices
                </h2>
                <ul className="flex flex-col gap-2">
                  {pinned.map((item) => (
                    <li key={item._id}>
                      <Link
                        href={`/announcements/${item.slug}`}
                        className="inline-flex min-h-11 items-center gap-2 text-base font-semibold text-deep-forest-green underline-offset-4 hover:underline"
                      >
                        {item.title}
                        <span className="sr-only">(pinned notice, full page)</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <AnnouncementReader items={items} />
          </>
        )}
      </Container>
    </main>
  );
}
