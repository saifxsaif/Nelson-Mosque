import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPageMetadata } from "../src/lib/page-metadata.ts";
import { FALLBACK_SITE_URL, getSiteUrl, absoluteUrl } from "../src/lib/site-url.ts";

// Pure tests for the SEO helpers. No network, no Sanity, no Next runtime.

test("site URL uses the configured https origin and strips any path or trailing slash", () => {
  assert.equal(getSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://example.org/some/path/" }), "https://example.org");
  assert.equal(absoluteUrl("/events", { NEXT_PUBLIC_SITE_URL: "https://example.org/" }), "https://example.org/events");
});

test("site URL falls back to the deployed public demo origin when unset or blank", () => {
  assert.equal(getSiteUrl({}), FALLBACK_SITE_URL);
  assert.equal(getSiteUrl({ NEXT_PUBLIC_SITE_URL: "   " }), FALLBACK_SITE_URL);
});

test("a malformed or non-http site URL never leaks into metadata", () => {
  assert.equal(getSiteUrl({ NEXT_PUBLIC_SITE_URL: "not a url" }), FALLBACK_SITE_URL);
  assert.equal(getSiteUrl({ NEXT_PUBLIC_SITE_URL: "javascript:alert(1)" }), FALLBACK_SITE_URL);
});

test("page metadata sets title, description, canonical and Open Graph URL from the path", () => {
  const m = buildPageMetadata({ title: "Events", description: "Upcoming events.", path: "/events" });
  assert.equal(m.title, "Events");
  assert.equal(m.description, "Upcoming events.");
  assert.deepEqual(m.alternates, { canonical: "/events" });
  const og = m.openGraph as Record<string, unknown>;
  assert.equal(og.url, "/events");
  assert.equal(og.type, "website");
  assert.equal(og.siteName, "Nelson Masjid");
  assert.equal(og.locale, "en_NZ");
});

test("no image metadata is emitted when no real image is supplied", () => {
  const m = buildPageMetadata({ title: "About", description: "About us.", path: "/about", image: null });
  const og = m.openGraph as Record<string, unknown>;
  const tw = m.twitter as Record<string, unknown>;
  assert.equal("images" in og, false, "no og:image without a real image");
  assert.equal("images" in tw, false);
  assert.equal(tw.card, "summary");
});

test("a supplied image uses the large Twitter card and carries its alt text", () => {
  const m = buildPageMetadata({
    title: "Community dinner",
    description: "Dinner for families.",
    path: "/events/community-dinner",
    image: { url: "https://cdn.sanity.io/images/9s8odfhd/production/x.jpg", alt: "Dinner table" },
    type: "article",
  });
  const og = m.openGraph as { images: { url: string; alt: string }[]; type: string };
  const tw = m.twitter as { card: string; images: string[] };
  assert.equal(og.type, "article");
  assert.deepEqual(og.images, [{ url: "https://cdn.sanity.io/images/9s8odfhd/production/x.jpg", alt: "Dinner table" }]);
  assert.equal(tw.card, "summary_large_image");
  assert.deepEqual(tw.images, ["https://cdn.sanity.io/images/9s8odfhd/production/x.jpg"]);
});

test("a missing summary omits the description tags rather than inventing text", () => {
  const m = buildPageMetadata({ title: "Notice", description: null, path: "/announcements/notice" });
  assert.equal("description" in m, false);
  assert.equal("description" in (m.openGraph as object), false);
  assert.equal("description" in (m.twitter as object), false);
});

test("unknown-slug metadata is marked noindex", () => {
  const m = buildPageMetadata({ title: "Event not found", path: "/events", index: false });
  assert.deepEqual(m.robots, { index: false, follow: true });
});

test("indexable pages are marked index and follow", () => {
  const m = buildPageMetadata({ title: "Gallery", description: "Photos.", path: "/gallery" });
  assert.deepEqual(m.robots, { index: true, follow: true });
});
