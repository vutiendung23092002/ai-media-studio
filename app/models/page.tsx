import { PageHeader } from "@/components/layout/page-header";
import { ModelsClient } from "@/components/models/models-client";
import type { ModelProfileDto } from "@/lib/model-types";
import { listModelProfiles } from "@/lib/model-profiles";

export default async function ModelsPage() {
  let models: ModelProfileDto[] = [];
  let initialError = "";

  try {
    models = await listModelProfiles();
  } catch {
    initialError = "Unable to load model profiles";
  }

  return (
    <div>
      <PageHeader
        eyebrow="Models"
        title="AI Model Library"
        description="Quan ly nguoi mau AI va anh upload de dung cho image try-on va video trong cac phase sau."
      />
      <ModelsClient initialModels={models} initialError={initialError} />
    </div>
  );
}
