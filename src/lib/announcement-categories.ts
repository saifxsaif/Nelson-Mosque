/**
 * Announcement categories. These must match the `category` options in
 * src/sanity/schemas/announcement.ts.
 */
export const ANNOUNCEMENT_CATEGORIES = {
  important: "Important notice",
  education: "Education",
  community: "Community",
  volunteers: "Volunteers",
} as const;

export function categoryLabel(value: string): string {
  return (ANNOUNCEMENT_CATEGORIES as Record<string, string>)[value] ?? value;
}
