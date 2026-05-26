import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  icon?: ReactNode;
};

export function buttonClassName(
  variant: ButtonVariant = "primary",
  className?: string,
) {
  const variants: Record<ButtonVariant, string> = {
    primary:
      "border-neonBlue/70 bg-neonBlue/15 text-textMain shadow-neon hover:bg-neonBlue/25",
    secondary:
      "border-neonPurple/60 bg-neonPurple/10 text-textMain hover:bg-neonPurple/20",
    ghost:
      "border-panelBorder bg-white/[0.03] text-textMuted hover:border-neonCyan/50 hover:text-textMain",
  };

  return cn(
    "inline-flex h-11 items-center justify-center gap-2 rounded-md border px-4 text-sm font-semibold uppercase tracking-[0.14em] transition focus:outline-none focus:ring-2 focus:ring-neonCyan/60 disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    className,
  );
}

export function Button({
  className,
  variant = "primary",
  icon,
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={buttonClassName(variant, className)} {...props}>
      {icon}
      {children}
    </button>
  );
}
