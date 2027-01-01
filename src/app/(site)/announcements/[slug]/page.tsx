import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pin } from "lucide-react";
import { RichText } from "@/components/content/portable-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { buildPageMetadata } from "@/lib/page-metadata";
import { categoryLabel } from "@/lib/announcement-categories";
import { formatNelsonDate } from "@/lib/nelson-time";
import { getAnnouncementBySlug } from "@/sanity/announcements-data";
import { getPublishedAnnouncementSlugs, RESERVED_PLACEHOLDER_SLUG } from "@/sanity/slugs";

/**
 * Required for ensureStatic = 'navigation' with Cache Components. Returns every
 * published announcement slug. With none published it returns a reserved
 * placeholder, which the page turns into a 404.
 */
export async function generateStaticParams() {
  const slugs = await getPublishedAnnouncementSlugs();
  if (slugs.length === 0) return [{ slug: RESERVED_PLACEHOLDER_SLUG }];
  return slugs.map((slug) => ({ slug }));
}

/** Complete server-rendered route must be static (Requirement 4.10, P1-41). */
export const ensureStatic = "navigation";

type Params = Promise<{ slug: string }>;

/** Only https and mailto contact links are rendered (Requirement 4.6). */
function safeContactHref(value: string | null): string | null {
  if (!value) return null;
  return /^(https:\/\/|mailto:)/i.test(value) ? value : null;
}

/**
 * Announcement metadata, from the published announcement only. Announcements have
 * no image field, so no social image is set. Unknown or reserved slugs get a
 * neutral noindex title, and the page returns 404.
 */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  if (slug === RESERVED_PLACEHOLDER_SLUG) {
    return buildPageMetadata({ title: "Notice not found", description: "This notice could not be found.", path: "/announcements", index: false });
  }
  const item = await getAnnouncementBySlug(slug);
  if (!item) {
    return buildPageMetadata({ title: "Notice not found", description: "This notice could not be found.", path: "/announcements", index: false });
  }
  return buildPageMetadata({
    title: item.title,
    description: item.summary ?? undefined,
    path: `/announcements/${item.slug}`,
    type: "article",
  });
}

/**
 * Announcement detail. The slug is awaited outside Suspense, so notFound() sets
 * a real HTTP 404 for unknown, draft, unpublished or deleted slugs.
 */
export default async function AnnouncementDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  if (slug === RESERVED_PLACEHOLDER_SLUG) notFound();

  const item = await getAnnouncementBySlug(slug);
  if (!item) notFound();

  const contactHref = safeContactHref(item.contactLink);

  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Container className="flex max-w-3xl flex-col gap-8 pb-16 pt-12 lg:pt-16">
        <nav aria-label="Breadcrumb" className="text-sm text-on-surface-variant">
          <Link href="/announcements" className="inline-flex min-h-11 items-center font-semibold text-deep-forest-green underline-offset-4 hover:underline">
            Announcements
          </Link>
        </nav>

        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {item.category && <Badge tone="status">{categoryLabel(item.category)}</Badge>}
            {item.pinned && <Badge tone="accent" icon={<Pin aria-hidden="true" className="size-3.5" />}>Pinned</Badge>}
          </div>
          <h1 className="font-display text-4xl font-semibold leading-tight text-on-surface sm:text-5xl">{item.title}</h1>
          {item.publishedAt && (
            <p className="text-sm text-on-surface-variant">
              Published{" "}
              <time dateTime={item.publishedAt}>
                {formatNelsonDate(item.publishedAt, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </time>
            </p>
          )}
        </header>

        {item.body ? (
          <RichText value={item.body} />
        ) : (
          item.summary && <p className="text-base leading-7 text-on-surface-variant">{item.summary}</p>
        )}

        <div className="border-t border-outline-variant pt-6">
          {contactHref ? (
            <Button href={contactHref} variant="primary">
              Contact about this notice
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <Button variant="secondary" disabled aria-disabled="true">
                Contact about this notice
              </Button>
              <p className="text-sm text-on-surface-variant">No contact link has been configured for this notice.</p>
            </div>
          )}
        </div>
      </Container>
    </main>
  );
}
