import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  hint?: string;
};

export function Textarea({
  className,
  label,
  hint,
  id,
  ...props
}: TextareaProps) {
  return (
    <label className="grid gap-2 text-sm text-textMuted" htmlFor={id}>
      {label ? (
        <span className="font-semibold uppercase tracking-[0.12em]">
          {label}
        </span>
      ) : null}
      <textarea
        id={id}
        className={cn(
          "min-h-32 rounded-md border border-panelBorder bg-white/[0.04] px-3 py-3 text-sm text-textMain outline-none transition placeholder:text-textMuted/60 focus:border-neonCyan/70 focus:ring-2 focus:ring-neonCyan/20",
          className,
        )}
        {...props}
      />
      {hint ? <span className="text-xs text-textMuted/80">{hint}</span> : null}
    </label>
  );
}
