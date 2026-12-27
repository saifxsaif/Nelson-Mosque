import { Info } from "lucide-react";
import { DEMO_MODE } from "@/demo/config";

/**
 * Demo indicator. Renders only when NEXT_PUBLIC_DEMO_MODE is true at build time.
 * In a production build this returns null, so it never appears on the live site.
 */
export function DemoBanner() {
  if (!DEMO_MODE) return null;
  return (
    <div role="note" className="bg-warning-container text-on-warning-container">
      <p className="mx-auto flex max-w-7xl items-start gap-2 px-5 py-2 text-xs font-semibold leading-5 sm:px-6 lg:px-8">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>
          DEMO CONTENT. Illustrative examples only. Not official masjid announcements, events or prayer times.
        </span>
      </p>
    </div>
  );
}
