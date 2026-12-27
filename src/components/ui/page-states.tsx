import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, Compass, Inbox, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/*
 * Shared page states (P1-40). Every public page uses these so empty, error,
 * loading and not-found styling is defined once.
 */

type StateProps = {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
};

/** Container used by every state so the spacing and border treatment match. */
function StateFrame({ title, children, action, icon, className = "" }: StateProps & { icon: ReactNode }) {
  return (
    <section
      aria-labelledby={`state-${title.replace(/\W+/g, "-").toLowerCase()}`}
      className={`flex flex-col items-start gap-4 rounded-lg border border-dashed border-outline bg-surface-container-low p-6 sm:flex-row sm:items-center sm:p-8 ${className}`}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-primary-container text-primary">
        {icon}
      </span>
      <div className="flex flex-col gap-2">
        <h2
          id={`state-${title.replace(/\W+/g, "-").toLowerCase()}`}
          className="font-display text-xl font-semibold text-on-surface"
        >
          {title}
        </h2>
        {children && <div className="max-w-prose text-sm leading-6 text-on-surface-variant">{children}</div>}
        {action && <div className="pt-2">{action}</div>}
      </div>
    </section>
  );
}

/** Nothing has been published yet, or a filter matches nothing. */
export function EmptyState(props: StateProps) {
  return <StateFrame {...props} icon={<Inbox aria-hidden="true" className="size-6" />} />;
}

/** A content request failed. Generic message only; details are logged on the server. */
export function ErrorState({ title = "This content is temporarily unavailable", children, action }: StateProps) {
  return (
    <StateFrame
      title={title}
      icon={<AlertTriangle aria-hidden="true" className="size-6" />}
      action={action}
    >
      {children ?? "Please try again in a moment."}
    </StateFrame>
  );
}

/** Route or slug does not match published content. Offers recovery links. */
export function NotFoundState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <StateFrame
      title={title}
      icon={<Compass aria-hidden="true" className="size-6" />}
      action={
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/" variant="primary">
            Go to the homepage
          </Button>
          <Button href="/prayer-times" variant="secondary">
            View prayer times
          </Button>
        </div>
      }
    >
      {children}
    </StateFrame>
  );
}

/** Loading placeholder with a polite live region for assistive technology. */
export function LoadingState({ label = "Loading content" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-3 p-6 text-sm text-on-surface-variant">
      <Loader2 aria-hidden="true" className="size-5 animate-spin motion-reduce:animate-none" />
      <span>{label}…</span>
    </div>
  );
}

/** Page-level not-found body with a link back into the site. */
export function NotFoundLink() {
  return (
    <Link href="/" className="font-semibold text-deep-forest-green underline-offset-4 hover:underline">
      Return to the homepage
    </Link>
  );
}
