"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/models/confirm-dialog";
import { ModelDetail } from "@/components/models/model-detail";
import { ModelForm } from "@/components/models/model-form";
import { ModelGrid } from "@/components/models/model-grid";
import type { ModelProfileDto } from "@/lib/model-types";

type ModelsClientProps = {
  initialModels: ModelProfileDto[];
  initialError?: string;
};

export function ModelsClient({
  initialModels,
  initialError,
}: ModelsClientProps) {
  const [models, setModels] = useState(initialModels);
  const [selectedModel, setSelectedModel] = useState<ModelProfileDto | null>(
    initialModels[0] ?? null,
  );
  const [pendingDelete, setPendingDelete] = useState<ModelProfileDto | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(initialError || "");

  function handleCreated(model: ModelProfileDto) {
    setModels((current) => [model, ...current]);
    setSelectedModel(model);
    setError("");
  }

  async function confirmDelete() {
    if (!pendingDelete) {
      return;
    }

    setDeleting(true);
    setError("");

    try {
      const response = await fetch(`/api/models/${pendingDelete.id}`, {
        method: "DELETE",
      });
      const json = (await response.json()) as {
        ok: boolean;
        data?: ModelProfileDto;
        error?: string;
      };

      if (!json.ok) {
        throw new Error(json.error || "Unable to delete model profile");
      }

      setModels((current) =>
        current.filter((model) => model.id !== pendingDelete.id),
      );
      setSelectedModel((current) =>
        current?.id === pendingDelete.id
          ? (models.find((model) => model.id !== pendingDelete.id) ?? null)
          : current,
      );
      setPendingDelete(null);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete model profile",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      {error ? (
        <div className="mb-5 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[420px_1fr_360px]">
        <ModelForm onCreated={handleCreated} />
        <section>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h3 className="font-heading text-lg font-bold uppercase tracking-[0.16em] text-textMain">
                Model Grid
              </h3>
              <p className="mt-1 text-sm text-textMuted">
                {models.length} saved profile{models.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
          <ModelGrid
            models={models}
            selectedId={selectedModel?.id}
            onSelect={setSelectedModel}
          />
        </section>
        <ModelDetail
          model={selectedModel}
          deleting={deleting}
          onDelete={setPendingDelete}
        />
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete model"
        description={`Delete ${pendingDelete?.name || "this model profile"} from the local library? Local uploaded image files will also be removed when present.`}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
