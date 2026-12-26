import { NextStudioLayout } from "next-sanity/studio";

/**
 * Studio layout. Renders outside the public site shell, so the public header,
 * footer and site CSS are not applied to the editor.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <NextStudioLayout>{children}</NextStudioLayout>;
}
