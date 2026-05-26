import type { SelectHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  hint?: string;
};

export function Select({
  className,
  label,
  hint,
  id,
  children,
  ...props
}: SelectProps) {
  return (
    <label className="grid gap-2 text-sm text-textMuted" htmlFor={id}>
      {label ? (
        <span className="font-semibold uppercase tracking-[0.12em]">
          {label}
        </span>
      ) : null}
      <select
        id={id}
        className={cn(
          "h-11 rounded-md border border-panelBorder bg-[#0a1228] px-3 text-sm text-textMain outline-none transition focus:border-neonCyan/70 focus:ring-2 focus:ring-neonCyan/20",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {hint ? <span className="text-xs text-textMuted/80">{hint}</span> : null}
    </label>
  );
}
