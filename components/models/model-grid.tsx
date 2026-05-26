"use client";

import { EmptyState } from "@/components/models/empty-state";
import { ModelCard } from "@/components/models/model-card";
import { ModelProfileDto } from "@/lib/model-types";

type ModelGridProps = {
  models: ModelProfileDto[];
  selectedId?: string;
  onSelect: (model: ModelProfileDto) => void;
};

export function ModelGrid({ models, selectedId, onSelect }: ModelGridProps) {
  if (!models.length) {
    return (
      <EmptyState
        title="No model profiles"
        description="Upload a model image or create an AI placeholder profile to start building the reusable library."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
      {models.map((model) => (
        <ModelCard
          key={model.id}
          model={model}
          selected={selectedId === model.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
