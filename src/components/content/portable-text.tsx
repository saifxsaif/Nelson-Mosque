import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";

/**
 * Shared Portable Text renderer for editorial body content (About, announcements,
 * events). Styling uses the project's typography tokens. Links open only when
 * they are http(s) or mailto, so unexpected link schemes are not rendered.
 */

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="text-base leading-7 text-on-surface-variant">{children}</p>,
    h2: ({ children }) => (
      <h2 className="mt-8 font-display text-2xl font-semibold text-on-surface first:mt-0">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-6 font-display text-xl font-semibold text-on-surface first:mt-0">{children}</h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-champagne-gold pl-4 font-display text-lg italic text-on-surface">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="ml-5 list-disc space-y-2 text-on-surface-variant">{children}</ul>,
    number: ({ children }) => <ol className="ml-5 list-decimal space-y-2 text-on-surface-variant">{children}</ol>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-on-surface">{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    link: ({ value, children }) => {
      const href = typeof value?.href === "string" ? value.href : "";
      const safe = /^(https?:\/\/|mailto:)/i.test(href);
      if (!safe) return <>{children}</>;
      const external = /^https?:\/\//i.test(href);
      return (
        <a
          href={href}
          className="font-semibold text-deep-forest-green underline underline-offset-4"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {children}
        </a>
      );
    },
  },
};

export function RichText({ value }: { value: PortableTextBlock[] | null | undefined }) {
  if (!value || value.length === 0) return null;
  return (
    <div className="flex flex-col gap-4">
      <PortableText value={value} components={components} />
    </div>
  );
}
