"use client";

import { ModelProfileDto } from "@/lib/model-types";
import { cn } from "@/lib/utils";

type ModelCardProps = {
  model: ModelProfileDto;
  selected?: boolean;
  onSelect: (model: ModelProfileDto) => void;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

export function ModelCard({ model, selected, onSelect }: ModelCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(model)}
      className={cn(
        "overflow-hidden rounded-lg border bg-panel text-left shadow-panel backdrop-blur-xl transition hover:border-neonCyan/60",
        selected ? "border-neonBlue/70" : "border-panelBorder",
      )}
    >
      <div className="aspect-[4/5] bg-black/30">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={model.imageUrl}
          alt={model.name}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="grid gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-sm font-bold uppercase tracking-[0.12em] text-textMain">
            {model.name}
          </h3>
          <span className="rounded-md border border-panelBorder bg-white/[0.04] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-neonCyan">
            {model.source === "ai_generated" ? "AI" : "Upload"}
          </span>
        </div>
        <p className="text-xs text-textMuted">
          {model.heightCm ? `${model.heightCm}cm` : "--"} /{" "}
          {model.weightKg ? `${model.weightKg}kg` : "--"}
        </p>
        <p className="line-clamp-1 text-xs text-textMuted">
          {model.bodyShape || "No body shape"}
        </p>
        <p className="text-[11px] uppercase tracking-[0.12em] text-textMuted/80">
          {formatDate(model.createdAt)}
        </p>
      </div>
    </button>
  );
}
