"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRIMARY_NAV } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Desktop primary navigation. Hidden below the lg breakpoint (1024px). */
export function DesktopNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="hidden lg:block">
      <ul className="flex items-center gap-6">
        {PRIMARY_NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center border-b-2 py-1 text-sm font-semibold transition-colors duration-state-change",
                  "",
                  active
                    ? "border-champagne-gold text-deep-forest-green"
                    : "border-transparent text-on-surface-variant hover:text-deep-forest-green",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
