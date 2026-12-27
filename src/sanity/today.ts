import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { nelsonDateString } from "@/lib/nelson-time";

/**
 * Today's Nelson calendar date (YYYY-MM-DD), read inside a cache boundary.
 *
 * Reading the clock during an uncached render breaks static prerendering under
 * Cache Components. Reading it here, with the 60-second cms lifetime, lets
 * pages prerender and still pick up a new Nelson day within a minute.
 */
export async function getTodayNelson(): Promise<string> {
  "use cache";
  cacheTag("today");
  cacheLife("cms");
  return nelsonDateString();
}
