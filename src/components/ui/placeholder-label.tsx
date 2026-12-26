import { Info } from "lucide-react";

/**
 * Visible label for unconfirmed content (Requirement 9.12, 8.2).
 * Renders next to any value that is not yet confirmed by the masjid.
 */
export function PlaceholderLabel({ children = "Placeholder" }: { children?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-warning/40 bg-warning-container px-2 py-0.5 text-xs font-semibold text-on-warning-container">
      <Info aria-hidden="true" className="size-3.5 shrink-0" />
      {children}
    </span>
  );
}

/** Shown when a value is required but has not been confirmed. */
export function UnconfirmedValue({ children }: { children?: string }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-on-surface-variant">
      <span>{children ?? "Not yet confirmed"}</span>
      <PlaceholderLabel />
    </span>
  );
}
