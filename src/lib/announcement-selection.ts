/**
 * Default selection for the announcements reading panel. Pure, so it can be tested
 * without React or Sanity.
 *
 * Rule: prefer the first pinned announcement, otherwise the first announcement in
 * the list order. The list arrives newest first, so the first item is the most
 * recent. Returns null when there are no announcements.
 */
export function defaultAnnouncementId<T extends { _id: string; pinned: boolean | null }>(items: readonly T[]): string | null {
  if (items.length === 0) return null;
  const pinned = items.find((item) => item.pinned === true);
  return (pinned ?? items[0])._id;
}

/**
 * Resolves the selected item. Falls back to the default when the current id is no
 * longer in the list (for example after a content change), so the panel never
 * shows nothing while items exist.
 */
export function resolveSelected<T extends { _id: string; pinned: boolean | null }>(items: readonly T[], selectedId: string | null): T | null {
  if (items.length === 0) return null;
  const match = selectedId ? items.find((item) => item._id === selectedId) : undefined;
  if (match) return match;
  const fallbackId = defaultAnnouncementId(items);
  return items.find((item) => item._id === fallbackId) ?? null;
}
