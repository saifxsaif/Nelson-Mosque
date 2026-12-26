import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "accent" | "secondary" | "tertiary";
type Size = "md" | "lg";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-sm font-sans font-semibold text-sm " +
  "transition-colors duration-state-change ease-state-change " +
  " " +
  "disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-deep-forest-green text-soft-white hover:bg-primary-20 active:bg-primary-10",
  accent: "bg-champagne-gold text-on-accent hover:bg-tertiary-95",
  secondary:
    "border border-outline-variant bg-soft-white text-deep-forest-green hover:bg-primary-95",
  tertiary: "text-deep-forest-green hover:bg-primary-95",
};

const sizes: Record<Size, string> = {
  md: "px-4 py-2.5",
  lg: "px-6 py-3.5 text-base",
};

export type ButtonProps = {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  className?: string;
} & (
  | ({ href: string } & Omit<ComponentProps<typeof Link>, "href" | "className">)
  | ({ href?: undefined } & ComponentProps<"button">)
);

export function Button({
  variant = "primary",
  size = "md",
  icon,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(base, variants[variant], sizes[size], className);

  if (props.href !== undefined) {
    const { href, ...linkProps } = props as { href: string } & ComponentProps<typeof Link>;
    return (
      <Link href={href} className={classes} {...linkProps}>
        {children}
        {icon}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = props as ComponentProps<"button">;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {children}
      {icon}
    </button>
  );
}
