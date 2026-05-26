import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
};

export function Input({ className, label, hint, id, ...props }: InputProps) {
  return (
    <label className="grid gap-2 text-sm text-textMuted" htmlFor={id}>
      {label ? (
        <span className="font-semibold uppercase tracking-[0.12em]">
          {label}
        </span>
      ) : null}
      <input
        id={id}
        className={cn(
          "h-11 rounded-md border border-panelBorder bg-white/[0.04] px-3 text-sm text-textMain outline-none transition placeholder:text-textMuted/60 focus:border-neonCyan/70 focus:ring-2 focus:ring-neonCyan/20",
          className,
        )}
        {...props}
      />
      {hint ? <span className="text-xs text-textMuted/80">{hint}</span> : null}
    </label>
  );
}
