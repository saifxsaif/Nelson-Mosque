import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { DemoBanner } from "@/components/demo/demo-banner";

/**
 * Public site shell: skip link, header, page content and footer.
 * Applies only to public routes. /admin (Sanity Studio) is outside this group.
 */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-deep-forest-green focus:px-4 focus:py-2 focus:text-soft-white"
      >
        Skip to main content
      </a>
      <DemoBanner />
      <SiteHeader />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
    </>
  );
}
