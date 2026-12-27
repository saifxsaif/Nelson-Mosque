/**
 * Event categories. These must match the `category` options in
 * src/sanity/schemas/event.ts. Filtering only accepts values from this list.
 */
export const EVENT_CATEGORIES = [
  { value: "community", label: "Community gathering" },
  { value: "educational", label: "Educational" },
  { value: "family", label: "Family activity" },
  { value: "ramadan-eid", label: "Ramadan and Eid" },
  { value: "youth", label: "Youth" },
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number]["value"];

export function isEventCategory(value: string | undefined): value is EventCategory {
  return EVENT_CATEGORIES.some((c) => c.value === value);
}

export function categoryLabel(value: string): string {
  return EVENT_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}
