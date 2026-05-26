"use client";

import { CheckCircle2 } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ModelProfileDto } from "@/lib/model-types";

type ModelPickerProps = {
  models: ModelProfileDto[];
  selectedModelId: string;
  loading?: boolean;
  onSelect: (modelId: string) => void;
};

export function ModelPicker({
  models,
  selectedModelId,
  loading,
  onSelect,
}: ModelPickerProps) {
  if (loading) {
    return (
      <Card className="border-dashed bg-white/[0.02] text-sm text-textMuted">
        Loading model profiles...
      </Card>
    );
  }

  if (!models.length) {
    return (
      <Card className="border-dashed bg-white/[0.02] text-sm leading-6 text-textMuted">
        No model profiles yet. Create one in AI Model Library before running
        virtual try-on.
      </Card>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
      {models.map((model) => {
        const selected = model.id === selectedModelId;

        return (
          <button
            key={model.id}
            type="button"
            onClick={() => onSelect(model.id)}
            className={cn(
              "group grid grid-cols-[86px_1fr] gap-3 rounded-lg border bg-white/[0.03] p-3 text-left transition",
              "hover:border-neonCyan/60 hover:bg-white/[0.06]",
              selected
                ? "border-neonCyan/80 shadow-[0_0_24px_rgba(56,248,255,0.16)]"
                : "border-panelBorder",
            )}
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-md border border-panelBorder bg-black/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={model.imageUrl}
                alt={model.name}
                className="h-full w-full object-cover"
              />
              {selected ? (
                <CheckCircle2
                  size={18}
                  className="absolute right-2 top-2 text-neonCyan"
                />
              ) : null}
            </div>
            <div className="min-w-0">
              <div className="truncate font-heading text-sm font-bold uppercase tracking-[0.14em] text-textMain">
                {model.name}
              </div>
              <div className="mt-1 text-xs uppercase tracking-[0.12em] text-neonPurple">
                {model.source}
              </div>
              <div className="mt-3 grid gap-1 text-xs text-textMuted">
                <span>
                  {model.heightCm ? `${model.heightCm}cm` : "--"} /{" "}
                  {model.weightKg ? `${model.weightKg}kg` : "--"}
                </span>
                <span className="truncate">
                  {model.bodyShape || "Body shape not set"}
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
