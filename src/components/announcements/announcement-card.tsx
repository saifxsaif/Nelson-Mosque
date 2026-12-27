import Link from "next/link";
import { ArrowRight, Pin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatNelsonDate } from "@/lib/nelson-time";
import type { AnnouncementSummary } from "@/sanity/announcements-data";
import { categoryLabel } from "@/lib/announcement-categories";

/** Announcement card linking to /announcements/[slug]. */
export function AnnouncementCard({ item }: { item: AnnouncementSummary }) {
  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {item.category && <Badge tone="status">{categoryLabel(item.category)}</Badge>}
          {item.pinned && <Badge tone="accent" icon={<Pin aria-hidden="true" className="size-3.5" />}>Pinned</Badge>}
        </div>
        {item.publishedAt && (
          <time dateTime={item.publishedAt} className="text-xs text-on-surface-variant">
            {formatNelsonDate(item.publishedAt, { day: "numeric", month: "short", year: "numeric" })}
          </time>
        )}
      </div>
      <h3 className="font-display text-xl font-semibold text-on-surface">{item.title}</h3>
      {item.summary && <p className="text-sm leading-6 text-on-surface-variant">{item.summary}</p>}
      <Link
        href={`/announcements/${item.slug}`}
        className="mt-auto inline-flex min-h-11 items-center gap-2 pt-2 text-sm font-semibold text-deep-forest-green underline-offset-4 hover:underline"
      >
        Read full notice
        <ArrowRight aria-hidden="true" className="size-4" />
        <span className="sr-only">: {item.title}</span>
      </Link>
    </Card>
  );
}
