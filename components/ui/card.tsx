import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-lg border border-panelBorder bg-panel p-5 shadow-panel backdrop-blur-xl",
        className,
      )}
      {...props}
    />
  );
}
