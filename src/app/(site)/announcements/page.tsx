import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/page-metadata";
import { AnnouncementCard } from "@/components/announcements/announcement-card";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/page-states";
import { getAnnouncementListing } from "@/sanity/announcements-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Announcements",
  description: "Published notices and updates from Nelson Masjid.",
  path: "/announcements",
});

/**
 * Announcements listing.
 *
 * The pinned notice area is rendered only when a published announcement has
 * pinned set to true. Without one, no pinned or urgent treatment appears, and
 * the Stitch prototype's example notice is never shown.
 */
export default async function AnnouncementsPage() {
  const items = await getAnnouncementListing();
  const pinned = items.filter((item) => item.pinned === true);
  const regular = items.filter((item) => item.pinned !== true);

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
              <section aria-labelledby="pinned-notices" className="flex flex-col gap-4 rounded-xl border border-accent-container bg-accent-container/40 p-6 sm:p-8">
                <h2 id="pinned-notices" className="font-display text-2xl font-semibold text-on-surface">
                  Pinned notices
                </h2>
                <ul className="grid gap-4 md:grid-cols-2">
                  {pinned.map((item) => (
                    <li key={item._id}>
                      <AnnouncementCard item={item} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section aria-labelledby="all-notices" className="flex flex-col gap-4">
              <h2 id="all-notices" className="font-display text-2xl font-semibold text-on-surface">
                All notices
              </h2>
              {regular.length === 0 ? (
                <EmptyState title="No other notices">Further notices will appear here.</EmptyState>
              ) : (
                <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {regular.map((item) => (
                    <li key={item._id}>
                      <AnnouncementCard item={item} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </Container>
    </main>
  );
}
