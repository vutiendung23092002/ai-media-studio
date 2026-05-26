"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ModelProfileDto } from "@/lib/model-types";

type ModelDetailProps = {
  model: ModelProfileDto | null;
  deleting?: boolean;
  onDelete: (model: ModelProfileDto) => void;
};

function valueOrDash(value?: string | number | null) {
  return value || value === 0 ? value : "--";
}

function formatDate(value?: string | null) {
  if (!value) {
    return "--";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function ModelDetail({ model, deleting, onDelete }: ModelDetailProps) {
  if (!model) {
    return (
      <Card className="sticky top-24">
        <div className="grid min-h-96 place-items-center rounded-lg border border-dashed border-panelBorder bg-white/[0.02] text-center text-sm uppercase tracking-[0.14em] text-textMuted">
          Select a model
        </div>
      </Card>
    );
  }

  const metadata = [
    ["Source", model.source === "ai_generated" ? "AI generated" : "Uploaded"],
    ["Gender", valueOrDash(model.gender)],
    ["Height", model.heightCm ? `${model.heightCm} cm` : "--"],
    ["Weight", model.weightKg ? `${model.weightKg} kg` : "--"],
    ["Body shape", valueOrDash(model.bodyShape)],
    ["Created", formatDate(model.createdAt)],
  ];

  return (
    <Card className="sticky top-24">
      <div className="overflow-hidden rounded-lg border border-panelBorder bg-black/25">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={model.imageUrl}
          alt={model.name}
          className="aspect-[4/5] w-full object-cover"
        />
      </div>

      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold uppercase tracking-[0.14em] text-textMain">
            {model.name}
          </h3>
          <p className="mt-2 text-sm text-textMuted">
            {model.note || "No note"}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          icon={<Trash2 size={16} />}
          onClick={() => onDelete(model)}
          disabled={deleting}
          aria-label="Delete model"
        >
          Delete
        </Button>
      </div>

      <div className="mt-5 grid gap-3">
        {metadata.map(([label, value]) => (
          <div
            key={label}
            className="flex items-center justify-between gap-3 border-b border-panelBorder/60 pb-2 text-sm"
          >
            <span className="text-textMuted">{label}</span>
            <span className="text-right font-medium text-textMain">
              {value}
            </span>
          </div>
        ))}
      </div>

      {model.prompt ? (
        <div className="mt-5 rounded-lg border border-panelBorder bg-white/[0.03] p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-neonCyan">
            Prompt
          </p>
          <p className="text-sm leading-6 text-textMuted">{model.prompt}</p>
        </div>
      ) : null}
    </Card>
  );
}
