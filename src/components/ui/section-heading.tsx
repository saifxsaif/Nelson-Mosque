import type { ReactNode } from "react";

/** Eyebrow label, Playfair headline, and optional lead paragraph. */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  as: Tag = "h2",
  align = "start",
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  as?: "h1" | "h2";
  align?: "start" | "center";
}) {
  return (
    <div className={align === "center" ? "text-center" : undefined}>
      {eyebrow && (
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          {eyebrow}
        </p>
      )}
      <Tag className="font-display text-3xl font-semibold leading-tight text-on-surface sm:text-4xl lg:text-[44px] lg:leading-[52px]">
        {title}
      </Tag>
      {lead && <p className="mt-4 max-w-2xl text-base leading-7 text-on-surface-variant">{lead}</p>}
    </div>
  );
}
