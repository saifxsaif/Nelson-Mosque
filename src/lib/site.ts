/**
 * Shared site configuration.
 *
 * Brand naming: "Nelson Masjid" is the visual brand name, and
 * "Nelson Islamic Community" is the formal descriptor.
 *
 * Contact and location values are NOT confirmed. They are intentionally
 * empty so the UI renders a placeholder label instead of presenting
 * unverified details as fact. Fill them only from confirmed sources.
 */

export const SITE = {
  brandName: "Nelson Masjid",
  formalName: "Nelson Islamic Community",
  locationLabel: "Nelson, Aotearoa New Zealand",
  description:
    "Prayer times, events, announcements and community information for the Nelson Islamic Community in Aotearoa New Zealand.",
} as const;

export type NavItem = {
  label: string;
  href: string;
};

/** Primary navigation targets. Must match Requirement 1.11 exactly. */
export const PRIMARY_NAV: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Prayer Times", href: "/prayer-times" },
  { label: "About", href: "/about" },
  { label: "Events", href: "/events" },
  { label: "Gallery", href: "/gallery" },
  { label: "Announcements", href: "/announcements" },
  { label: "Contact", href: "/contact" },
] as const;

/**
 * Confirmed contact details. Each value is `null` until the masjid
 * confirms it. Components must render a Placeholder label when null.
 */
export const CONFIRMED_CONTACT: {
  address: string | null;
  phone: string | null;
  email: string | null;
} = {
  address: null,
  phone: null,
  email: null,
};
