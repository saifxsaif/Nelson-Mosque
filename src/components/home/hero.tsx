import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

/**
 * Homepage hero. Deep forest-green background with a gradient treatment.
 *
 * The Stitch exterior photograph is not used here: it is a design sample, and
 * presenting it as the masjid's own photo would be an unverified claim. Add a
 * confirmed photo through Sanity when one is approved.
 */
export function Hero({ nextPrayerSlot }: { nextPrayerSlot: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-primary-10 text-soft-white">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(197,164,109,0.16)_1px,transparent_0)] [background-size:24px_24px]" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-primary-10 via-primary-20 to-primary-10 opacity-95" />

      <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-8 lg:py-24">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-champagne-gold/40 bg-primary-20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-champagne-gold">
            {SITE.locationLabel}
          </p>
          <h1 className="font-display text-[2rem] font-semibold leading-[2.5rem] tracking-tight text-soft-white sm:text-5xl sm:leading-[3.5rem] lg:text-[3.5rem] lg:leading-[4rem]">
            A place of prayer, community and belonging
          </h1>
          <p className="max-w-prose text-base leading-7 text-primary-95 lg:text-lg">
            Welcoming Muslims, families, students and neighbours across Nelson. Find prayer times, community events,
            announcements and directions to visit.
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
            <Button
              href="/prayer-times"
              variant="accent"
              size="lg"
              className="w-full sm:w-auto"
              icon={<ArrowRight aria-hidden="true" className="size-4" />}
            >
              View prayer times
            </Button>
            <Button
              href="/about"
              variant="secondary"
              size="lg"
              className="w-full border-soft-white/40 bg-primary-20/80 text-soft-white hover:bg-primary-30 sm:w-auto"
            >
              About our masjid
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5">{nextPrayerSlot}</div>
      </div>
    </section>
  );
}
