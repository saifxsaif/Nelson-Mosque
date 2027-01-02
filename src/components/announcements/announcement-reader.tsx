"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Pin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { RichText } from "@/components/content/portable-text";
import { categoryLabel } from "@/lib/announcement-categories";
import { formatNelsonDate } from "@/lib/nelson-time";
import { resolveSelected } from "@/lib/announcement-selection";
import type { AnnouncementSummary } from "@/sanity/announcements-data";

/**
 * Two-column announcements reader (Requirement 4.5).
 *
 * - The list on the left is a set of buttons. The selected button has
 *   aria-pressed="true" and a visible gold edge, and its state is also written in
 *   text, so colour is not the only cue.
 * - The reading panel on the right shows the selected announcement without
 *   navigating away. A link to the full notice page is always provided.
 * - Stacks on mobile: the reading panel follows the list, so a visitor reads the
 *   choice and then the panel without a separate page.
 * - Selection is local state only. Each item's data is already on the page.
 */
export function AnnouncementReader({ items }: { items: AnnouncementSummary[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = resolveSelected(items, selectedId);

  if (!selected) return null;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <section aria-labelledby="notice-list-heading" className="flex flex-col gap-4 lg:col-span-4">
        <h2 id="notice-list-heading" className="font-display text-2xl font-semibold text-on-surface">
          All notices
        </h2>
        <ul className="flex flex-col gap-3">
          {items.map((item) => {
            const isSelected = item._id === selected._id;
            return (
              <li key={item._id}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(item._id)}
                  className={`flex w-full min-h-11 flex-col gap-2 rounded-lg border bg-soft-white p-4 text-left transition-colors duration-state-change hover:bg-primary-95 ${
                    isSelected ? "border-deep-forest-green border-l-4 border-l-champagne-gold bg-primary-95" : "border-outline-variant"
                  }`}
                >
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex flex-wrap items-center gap-2">
                      {item.category && <Badge tone="status">{categoryLabel(item.category)}</Badge>}
                      {item.pinned && <Badge tone="accent">Pinned</Badge>}
                    </span>
                    {item.publishedAt && (
                      <span className="text-xs text-on-surface-variant">
                        {formatNelsonDate(item.publishedAt, { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    )}
                  </span>
                  <span className="font-display text-lg font-semibold text-on-surface">{item.title}</span>
                  {isSelected && <span className="text-xs font-semibold text-deep-forest-green">Showing in reading panel</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <article
        aria-labelledby="reading-panel-title"
        className="flex min-w-0 flex-col gap-6 rounded-xl border border-outline-variant bg-soft-white p-6 shadow-soft sm:p-8 lg:col-span-8"
      >
        <header className="flex flex-col gap-4 border-b border-outline-variant pb-6">
          <div className="flex flex-wrap items-center gap-2">
            {selected.category && <Badge tone="status">{categoryLabel(selected.category)}</Badge>}
            {selected.pinned && (
              <Badge tone="accent" icon={<Pin aria-hidden="true" className="size-3.5" />}>
                Pinned notice
              </Badge>
            )}
          </div>
          <h3
            id="reading-panel-title"
            aria-live="polite"
            className="font-display text-3xl font-semibold leading-tight text-on-surface sm:text-4xl"
          >
            {selected.title}
          </h3>
          {selected.publishedAt && (
            <p className="text-sm text-on-surface-variant">
              Published{" "}
              <time dateTime={selected.publishedAt}>
                {formatNelsonDate(selected.publishedAt, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </time>
            </p>
          )}
        </header>

        {selected.body ? (
          <RichText value={selected.body} />
        ) : (
          selected.summary && <p className="text-base leading-7 text-on-surface-variant">{selected.summary}</p>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant pt-6">
          <p className="text-sm text-on-surface-variant">Questions about this notice? Use the full notice page to see any contact details.</p>
          <Link
            href={`/announcements/${selected.slug}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-deep-forest-green px-4 text-sm font-semibold text-soft-white transition-colors duration-state-change hover:bg-primary-20"
          >
            Open full notice
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </footer>
      </article>
    </div>
  );
}
