"use client";

import { ChangeEvent, InputHTMLAttributes, ReactNode, useId } from "react";
import { FileUp, Upload } from "lucide-react";

import { cn } from "@/lib/utils";

type FilePickerProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "onChange"
> & {
  label?: string;
  file: File | null;
  placeholder?: string;
  actionLabel?: string;
  icon?: ReactNode;
  hint?: string;
  onFileChange: (file: File | null) => void;
};

export function FilePicker({
  label,
  file,
  placeholder = "Choose a file",
  actionLabel = "Browse",
  icon,
  hint,
  disabled,
  className,
  id,
  accept,
  onFileChange,
  ...props
}: FilePickerProps) {
  const generatedId = useId();
  const inputId = id || generatedId;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onFileChange(event.target.files?.[0] ?? null);
  }

  return (
    <div className={cn("grid gap-2 text-sm text-textMuted", className)}>
      {label ? (
        <label
          htmlFor={inputId}
          className="font-semibold uppercase tracking-[0.12em]"
        >
          {label}
        </label>
      ) : null}
      <label
        htmlFor={inputId}
        className={cn(
          "group flex h-14 items-center overflow-hidden rounded-xl border border-cyan-300/20 bg-[#0b152d] text-sm shadow-[0_0_0_rgba(56,248,255,0)] transition",
          "hover:border-neonCyan/60 hover:bg-[#0f1c3a] hover:shadow-[0_0_24px_rgba(56,248,255,0.12)]",
          "focus-within:border-neonCyan/70 focus-within:ring-2 focus-within:ring-neonCyan/35",
          disabled
            ? "cursor-not-allowed opacity-50 pointer-events-none"
            : "cursor-pointer",
        )}
      >
        <span className="flex h-full w-14 shrink-0 items-center justify-center border-r border-cyan-300/15 bg-white/[0.06] text-neonCyan transition group-hover:bg-white/[0.09]">
          {icon || <FileUp size={20} />}
        </span>
        <span className="min-w-0 flex-1 px-4">
          <span
            className={cn(
              "block truncate",
              file ? "text-textMain" : "text-textMuted/80",
            )}
          >
            {file?.name || placeholder}
          </span>
          {file ? (
            <span className="mt-0.5 block text-xs text-textMuted/70">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </span>
          ) : null}
        </span>
        <span className="mr-2 inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-neonBlue/35 bg-neonBlue/10 px-3 text-xs font-semibold uppercase tracking-[0.1em] text-textMain transition group-hover:border-neonCyan/70 group-hover:bg-neonCyan/10">
          <Upload size={14} />
          {actionLabel}
        </span>
      </label>
      <input
        id={inputId}
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={handleChange}
        className="sr-only"
        {...props}
      />
      {hint ? <span className="text-xs text-textMuted/80">{hint}</span> : null}
    </div>
  );
}
