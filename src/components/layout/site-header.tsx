import Link from "next/link";
import { Clock, Landmark, Menu } from "lucide-react";
import { Suspense } from "react";
import { PRIMARY_NAV, SITE } from "@/lib/site";
import { Container } from "@/components/ui/container";
import { DesktopNav } from "./desktop-nav";
import { MobileNav } from "./mobile-nav";

/** Static fallbacks rendered while the client nav hydrates. Same size, no active state. */
function DesktopNavFallback() {
  return (
    <nav aria-label="Primary" className="hidden lg:block">
      <ul className="flex items-center gap-6">
        {PRIMARY_NAV.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="inline-flex min-h-11 items-center border-b-2 border-transparent py-1 text-sm font-semibold text-on-surface-variant">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MobileNavFallback() {
  return (
    <span aria-hidden="true" className="inline-flex size-11 items-center justify-center rounded-sm border border-outline-variant bg-soft-white text-on-surface lg:hidden">
      <Menu className="size-5" />
    </span>
  );
}

/**
 * Shared header. Compact 64px bar on mobile, 80px on desktop.
 * Desktop shows a "Prayer Times" shortcut. Mobile shows a compact "Prayers" pill
 * beside the menu button, both linking to /prayer-times.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-soft-white">
      <Container className="flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-3 rounded-sm"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-deep-forest-green text-champagne-gold">
            <Landmark aria-hidden="true" className="size-5" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-display text-base font-semibold leading-tight text-on-surface">
              {SITE.brandName}
            </span>
            <span className="truncate text-xs text-on-surface-variant">{SITE.formalName}</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Suspense fallback={<DesktopNavFallback />}>
            <DesktopNav />
          </Suspense>
          <Link
            href="/prayer-times"
            className="hidden min-h-11 items-center rounded-sm bg-deep-forest-green px-4 text-sm font-semibold text-soft-white transition-colors duration-state-change hover:bg-primary-20 lg:inline-flex"
          >
            Prayer Times
          </Link>
          <Link
            href="/prayer-times"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-sm bg-deep-forest-green px-3 text-sm font-semibold text-soft-white transition-colors duration-state-change hover:bg-primary-20 lg:hidden"
          >
            <Clock aria-hidden="true" className="size-4" />
            Prayers
          </Link>
          <Suspense fallback={<MobileNavFallback />}>
            <MobileNav />
          </Suspense>
        </div>
      </Container>
    </header>
  );
}
