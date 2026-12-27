import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Pin } from "lucide-react";
import { RichText } from "@/components/content/portable-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { LoadingState } from "@/components/ui/page-states";
import { categoryLabel } from "@/lib/announcement-categories";
import { formatNelsonDate } from "@/lib/nelson-time";
import { getAnnouncementBySlug } from "@/sanity/announcements-data";

type Params = Promise<{ slug: string }>;

/** Only https and mailto contact links are rendered (Requirement 4.6). */
function safeContactHref(value: string | null): string | null {
  if (!value) return null;
  return /^(https:\/\/|mailto:)/i.test(value) ? value : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const item = await getAnnouncementBySlug(slug);
  if (!item) return { title: "Notice not found" };
  return {
    title: item.title,
    description: item.summary ?? undefined,
    alternates: { canonical: `/announcements/${item.slug}` },
  };
}

/**
 * Announcement detail. Only published notices render. Drafts, archived or
 * unknown slugs render Next's not-found page (noindex, no notice content).
 *
 * Known limitation: the HTTP status for an unknown slug is 200, not 404. See the
 * events detail page for the reason and the options.
 */
export default function AnnouncementDetailPage({ params }: { params: Params }) {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <Suspense fallback={<Container className="pb-16"><LoadingState label="Loading notice" /></Container>}>
        <AnnouncementBody params={params} />
      </Suspense>
    </main>
  );
}

async function AnnouncementBody({ params }: { params: Params }) {
  const { slug } = await params;
  const item = await getAnnouncementBySlug(slug);
  if (!item) notFound();

  const contactHref = safeContactHref(item.contactLink);

  return (
    <Container className="flex max-w-3xl flex-col gap-8 pb-16 pt-12 lg:pt-16">
      <nav aria-label="Breadcrumb" className="text-sm text-on-surface-variant">
        <Link href="/announcements" className="font-semibold text-deep-forest-green underline-offset-4 hover:underline">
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
  );
}
