import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Megaphone, Pin } from "lucide-react";
import type { HomeAnnouncement, HomeEvent } from "@/sanity/homepage-data";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatNelsonDate } from "@/lib/nelson-time";
import { imageUrl } from "@/sanity/image";

export function AnnouncementsPreview({ items }: { items: HomeAnnouncement[] }) {
  return (
    <section aria-labelledby="home-announcements" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Community notices</p>
          <h2 id="home-announcements" className="mt-2 font-display text-3xl font-semibold text-on-surface">
            Latest announcements
          </h2>
        </div>
        <Link
          href="/announcements"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-deep-forest-green underline-offset-4 hover:underline"
        >
          View all announcements
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Megaphone aria-hidden="true" className="size-6 text-primary" />}
          title="No announcements published yet"
          text="New notices from the masjid will appear here once they are published."
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-3">
          {items.map((item) => (
            <li key={item._id}>
              <Card className="flex h-full flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {item.pinned ? (
                    <Badge tone="accent" icon={<Pin aria-hidden="true" className="size-3.5" />}>
                      Pinned
                    </Badge>
                  ) : (
                    <span />
                  )}
                  <time dateTime={item.publishedAt} className="text-xs text-on-surface-variant">
                    {formatNelsonDate(item.publishedAt, { day: "numeric", month: "short", year: "numeric" })}
                  </time>
                </div>
                <h3 className="font-display text-xl font-semibold text-on-surface">{item.title}</h3>
                <p className="text-sm leading-6 text-on-surface-variant">{item.summary}</p>
                <Link
                  href={`/announcements/${item.slug}`}
                  className="mt-auto inline-flex min-h-11 items-center gap-2 pt-2 text-sm font-semibold text-deep-forest-green underline-offset-4 hover:underline"
                >
                  Read full notice
                  <ArrowRight aria-hidden="true" className="size-4" />
                  <span className="sr-only">: {item.title}</span>
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function UpcomingEventsPreview({ items }: { items: HomeEvent[] }) {
  return (
    <section aria-labelledby="home-events" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Gatherings and learning</p>
          <h2 id="home-events" className="mt-2 font-display text-3xl font-semibold text-on-surface">
            Upcoming events
          </h2>
        </div>
        <Link
          href="/events"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-deep-forest-green underline-offset-4 hover:underline"
        >
          Explore all events
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<CalendarDays aria-hidden="true" className="size-6 text-primary" />}
          title="No upcoming events published yet"
          text="Upcoming community events will appear here once they are published."
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-3">
          {items.map((item) => {
            const imageSrc = item.image ? imageUrl(item.image, 720) : (item.demoImagePath ?? null);
            const imageAlt = item.image?.alt ?? item.demoImageAlt ?? "";
            return (
              <li key={item._id}>
                <Card tone="default" className="flex h-full flex-col overflow-hidden p-0">
                  {imageSrc && (
                    // Sanity CDN image through next/image, sized to the card width.
                    // Alt text comes from the CMS field, which is required on upload.
                    <Image
                      src={imageSrc}
                      alt={imageAlt}
                      width={720}
                      height={432}
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="aspect-[5/3] w-full object-cover"
                    />
                  )}
                  <div className="flex flex-1 flex-col gap-3 p-6">
                    <time dateTime={item.startsAt} className="text-sm font-semibold text-primary">
                      {formatNelsonDate(item.startsAt, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </time>
                    <h3 className="font-display text-xl font-semibold text-on-surface">{item.title}</h3>
                    <p className="text-sm leading-6 text-on-surface-variant">{item.summary}</p>
                    <Link
                      href={`/events/${item.slug}`}
                      className="mt-auto inline-flex min-h-11 items-center gap-2 pt-2 text-sm font-semibold text-deep-forest-green underline-offset-4 hover:underline"
                    >
                      Event details
                      <ArrowRight aria-hidden="true" className="size-4" />
                      <span className="sr-only">: {item.title}</span>
                    </Link>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function EmptyState({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-outline bg-surface-container-low p-6 sm:flex-row sm:items-center">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-primary-container">{icon}</span>
      <div>
        <p className="font-semibold text-on-surface">{title}</p>
        <p className="mt-1 text-sm text-on-surface-variant">{text}</p>
      </div>
    </div>
  );
}
