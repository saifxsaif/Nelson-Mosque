import Link from "next/link";
import { Landmark } from "lucide-react";
import { SITE } from "@/lib/site";
import { Container } from "@/components/ui/container";
import { DesktopNav } from "./desktop-nav";
import { MobileNav } from "./mobile-nav";

/**
 * Shared header. Compact 64px bar on mobile, 80px on desktop.
 * The "Prayer Times" shortcut is kept on both breakpoints.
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
          <DesktopNav />
          <Link
            href="/prayer-times"
            className="inline-flex min-h-11 items-center rounded-sm bg-deep-forest-green px-4 text-sm font-semibold text-soft-white transition-colors duration-state-change hover:bg-primary-20"
          >
            Prayer Times
          </Link>
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
