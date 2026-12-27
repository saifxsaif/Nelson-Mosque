import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { categoryLabel } from "@/lib/event-categories";
import { formatNelsonDate } from "@/lib/nelson-time";
import { imageUrl } from "@/sanity/image";
import type { ClassifiedEvent } from "@/sanity/events-data";

/** Event card used on the listing. Links to /events/[slug]. */
export function EventCard({ event }: { event: ClassifiedEvent }) {
  const imageSrc = event.image ? imageUrl(event.image, 720) : event.demoImagePath ?? null;
  const imageAlt = event.image?.alt ?? event.demoImageAlt ?? "";
  return (
    <Card className="flex h-full flex-col overflow-hidden p-0">
      {imageSrc && (
        <Image
          src={imageSrc}
          alt={imageAlt}
          width={720}
          height={432}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="aspect-[5/3] w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex flex-wrap items-center gap-2">
          {event.category && <Badge tone="status">{categoryLabel(event.category)}</Badge>}
          {event.timing === "past" && <Badge tone="neutral">Past event</Badge>}
        </div>
        {event.startsAt && (
          <time dateTime={event.startsAt} className="text-sm font-semibold text-primary">
            {formatNelsonDate(event.startsAt, {
              weekday: "long",
              day: "numeric",
              month: "long",
              hour: "numeric",
              minute: "2-digit",
            })}
          </time>
        )}
        <h3 className="font-display text-xl font-semibold text-on-surface">{event.title}</h3>
        {event.location && (
          <p className="flex items-start gap-2 text-sm text-on-surface-variant">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{event.location}</span>
          </p>
        )}
        {event.summary && <p className="text-sm leading-6 text-on-surface-variant">{event.summary}</p>}
        <Link
          href={`/events/${event.slug}`}
          className="mt-auto inline-flex min-h-11 items-center gap-2 pt-2 text-sm font-semibold text-deep-forest-green underline-offset-4 hover:underline"
        >
          Event details
          <ArrowRight aria-hidden="true" className="size-4" />
          <span className="sr-only">: {event.title}</span>
        </Link>
      </div>
    </Card>
  );
}
