"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";

export type LightboxItem = {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string | null;
  credit: string | null;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible gallery lightbox (Requirements 4.8, 9.4, 2.8).
 *
 * - Opens from a thumbnail button, and focus moves into the dialog.
 * - Escape closes it. Left and Right arrows step through images.
 * - Tab and Shift+Tab stay inside the dialog while it is open.
 * - Closing returns focus to the thumbnail that opened it.
 * - Body scroll is locked while open.
 * - Animation is suppressed when the user prefers reduced motion (CSS).
 */
export function GalleryGrid({ items }: { items: LightboxItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggerRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const returnToIndex = useRef<number | null>(null);

  const close = useCallback(() => {
    const index = returnToIndex.current;
    setOpenIndex(null);
    // Restore focus to the thumbnail that opened the dialog.
    requestAnimationFrame(() => {
      if (index !== null) triggerRefs.current.get(index)?.focus();
    });
  }, []);

  const open = (index: number) => {
    returnToIndex.current = index;
    setOpenIndex(index);
  };

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <li key={item.id}>
            <button
              type="button"
              ref={(el) => {
                if (el) triggerRefs.current.set(index, el);
                else triggerRefs.current.delete(index);
              }}
              onClick={() => open(index)}
              aria-label={`Open photograph: ${item.title}`}
              className="group relative block w-full overflow-hidden rounded-lg border border-outline-variant bg-soft-white text-left shadow-soft transition-colors duration-state-change hover:border-deep-forest-green"
            >
              <span className="relative block aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-surface-enter group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </span>
              <span className="flex flex-col gap-1 p-4">
                <span className="font-display text-lg font-semibold text-on-surface">{item.title}</span>
                {item.caption && <span className="text-sm text-on-surface-variant">{item.caption}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {openIndex !== null && (
        <LightboxDialog
          key={items[openIndex].id}
          items={items}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={close}
        />
      )}
    </>
  );
}

function LightboxDialog({
  items,
  index,
  onIndexChange,
  onClose,
}: {
  items: LightboxItem[];
  index: number;
  onIndexChange: (next: number) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const item = items[index];
  const total = items.length;
  const hasPrev = index > 0;
  const hasNext = index < total - 1;

  // Focus management, scroll lock, and keyboard handling for the dialog.
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>("button[data-close]")?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowLeft" && index > 0) {
        event.preventDefault();
        onIndexChange(index - 1);
        return;
      }
      if (event.key === "ArrowRight" && index < total - 1) {
        event.preventDefault();
        onIndexChange(index + 1);
        return;
      }
      if (event.key !== "Tab" || !dialog) return;

      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [index, total, onClose, onIndexChange]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-10/90 p-4 sm:p-8"
    >
      <div className="flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-soft-white shadow-soft">
        <div className="flex items-center justify-between gap-4 border-b border-outline-variant px-5 py-3">
          <p className="text-sm text-on-surface-variant" aria-live="polite">
            {index + 1} of {total}
          </p>
          <button
            type="button"
            data-close
            onClick={onClose}
            className="inline-flex size-11 items-center justify-center rounded-sm border border-outline-variant text-on-surface transition-colors duration-state-change hover:bg-primary-95"
          >
            <X aria-hidden="true" className="size-5" />
            <span className="sr-only">Close photograph</span>
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-primary-10">
          <Image
            src={item.src}
            alt={item.alt}
            width={1200}
            height={900}
            sizes="100vw"
            className="max-h-[65vh] w-auto object-contain"
          />
        </div>

        <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-xl font-semibold text-on-surface">
              {item.title}
            </h2>
            {item.caption && <p className="text-sm text-on-surface-variant">{item.caption}</p>}
            {item.credit && <p className="text-xs text-on-surface-variant">Photo: {item.credit}</p>}
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => onIndexChange(index - 1)}
              disabled={!hasPrev}
              className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-outline-variant px-4 text-sm font-semibold text-on-surface transition-colors duration-state-change hover:bg-primary-95 disabled:opacity-50"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
              Previous
            </button>
            <button
              type="button"
              onClick={() => onIndexChange(index + 1)}
              disabled={!hasNext}
              className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-outline-variant px-4 text-sm font-semibold text-on-surface transition-colors duration-state-change hover:bg-primary-95 disabled:opacity-50"
            >
              Next
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
