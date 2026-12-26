import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

/**
 * Sanity Studio at /admin. NextStudio renders the client-side Studio app.
 *
 * Access is controlled by Sanity project roles, not by this route.
 */
// Static by default under Cache Components; no route segment config is needed.
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
