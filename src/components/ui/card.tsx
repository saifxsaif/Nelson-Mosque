import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type CardProps = ComponentProps<"div"> & {
  /** Elevated surface with hairline border. */
  tone?: "default" | "low";
};

/** Standard content card: soft-white surface, 1px hairline, 12–16px radius. */
export function Card({ tone = "default", className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-outline-variant p-6 shadow-soft",
        tone === "default" ? "bg-surface-container-lowest" : "bg-surface-container-low",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** Card title row and body text helpers keep card typography consistent. */
export function CardTitle({ children, as: Tag = "h3" }: { children: ReactNode; as?: "h2" | "h3" | "h4" }) {
  return <Tag className="font-display text-xl font-semibold text-on-surface">{children}</Tag>;
}
