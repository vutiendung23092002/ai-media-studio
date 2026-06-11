"use client";

import { FormEvent, useMemo, useState } from "react";
import { Bot, ImageUp, Save } from "lucide-react";

import { ImageUploadInput } from "@/components/models/image-upload-input";
import { ProviderConfigSelect } from "@/components/provider-config/provider-config-select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ModelProfileDto } from "@/lib/model-types";
import type { ProviderConfigDto } from "@/lib/provider-config-types";
import { defaultPrompts } from "@/lib/prompts";
import { cn } from "@/lib/utils";

type SourceMode = "uploaded" | "ai_generated";

type ModelFormProps = {
  onCreated: (model: ModelProfileDto) => void;
};

type ApiResponse = {
  ok: boolean;
  data?: ModelProfileDto;
  error?: string;
};

const initialFields = {
  name: "",
  gender: "female",
  heightCm: "",
  weightKg: "",
  bodyShape: "",
  note: "",
  prompt: defaultPrompts.modelProfile,
};

export function ModelForm({ onCreated }: ModelFormProps) {
  const [source, setSource] = useState<SourceMode>("uploaded");
  const [fields, setFields] = useState(initialFields);
  const [providerConfigId, setProviderConfigId] = useState("");
  const [selectedProviderConfig, setSelectedProviderConfig] =
    useState<ProviderConfigDto | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const sourceOptions = useMemo(
    () => [
      {
        value: "uploaded" as const,
        label: "Upload model image",
        icon: ImageUp,
      },
      { value: "ai_generated" as const, label: "Generate by AI", icon: Bot },
    ],
    [],
  );

  function updateField(field: keyof typeof fields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setFields(initialFields);
    setImage(null);
    setProviderConfigId("");
  }

  function validateClient() {
    if (!fields.name.trim()) {
      return "Name is required";
    }

    if (source === "uploaded" && !image) {
      return "Image is required for uploaded model profiles";
    }

    if (source === "uploaded" && image && !image.type.startsWith("image/")) {
      return "File must be an image";
    }

    if (source === "ai_generated" && !fields.prompt.trim()) {
      return "Prompt is required";
    }

    if (source === "ai_generated" && !providerConfigId) {
      return "Chưa chọn model tạo người mẫu";
    }

    if (
      source === "ai_generated" &&
      selectedProviderConfig?.provider === "google_genai" &&
      !selectedProviderConfig.requestTemplate
    ) {
      return "Model Gemini cần requestTemplate. Vào Settings để cấu hình body/endpoint cho model này.";
    }

    return "";
  }

  async function submitUploaded() {
    const formData = new FormData();
    formData.set("source", "uploaded");
    formData.set("name", fields.name);
    formData.set("gender", fields.gender);
    formData.set("heightCm", fields.heightCm);
    formData.set("weightKg", fields.weightKg);
    formData.set("bodyShape", fields.bodyShape);
    formData.set("note", fields.note);

    if (image) {
      formData.set("image", image);
    }

    const response = await fetch("/api/models", {
      method: "POST",
      body: formData,
    });

    return (await response.json()) as ApiResponse;
  }

  async function submitAiPlaceholder() {
    const response = await fetch("/api/models", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "ai_generated",
        name: fields.name,
        gender: fields.gender,
        heightCm: fields.heightCm || undefined,
        weightKg: fields.weightKg || undefined,
        bodyShape: fields.bodyShape || undefined,
        prompt: fields.prompt,
        providerConfigId: providerConfigId || undefined,
        note: fields.note || undefined,
      }),
    });

    return (await response.json()) as ApiResponse;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const validationError = validateClient();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);

    try {
      const json =
        source === "uploaded"
          ? await submitUploaded()
          : await submitAiPlaceholder();

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to create model profile");
      }

      onCreated(json.data);
      resetForm();
      setMessage("Model profile saved.");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to create model profile",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <div className="mb-5">
        <h3 className="font-heading text-lg font-bold uppercase tracking-[0.16em] text-textMain">
          Create Model
        </h3>
        <p className="mt-2 text-sm leading-6 text-textMuted">
          Add reusable model profiles for future try-on and video workflows.
        </p>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2 rounded-lg border border-panelBorder bg-white/[0.03] p-1">
        {sourceOptions.map((option) => {
          const Icon = option.icon;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setSource(option.value)}
              className={cn(
                "flex min-h-12 items-center justify-center gap-2 rounded-md px-3 text-xs font-semibold uppercase tracking-[0.1em] transition",
                source === option.value
                  ? "bg-neonBlue/15 text-textMain shadow-neon"
                  : "text-textMuted hover:bg-white/[0.04] hover:text-textMain",
              )}
              disabled={saving}
            >
              <Icon size={16} />
              {option.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4">
        <Input
          id="model-name"
          label="Name"
          value={fields.name}
          onChange={(event) => updateField("name", event.target.value)}
          disabled={saving}
          placeholder="Model A"
        />

        <Select
          id="model-gender"
          label="Gender"
          value={fields.gender}
          onChange={(event) => updateField("gender", event.target.value)}
          disabled={saving}
        >
          <option value="female">Female</option>
          <option value="male">Male</option>
          <option value="other">Other</option>
        </Select>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="model-height"
            label="Height CM"
            type="number"
            min={1}
            max={260}
            value={fields.heightCm}
            onChange={(event) => updateField("heightCm", event.target.value)}
            disabled={saving}
            placeholder="165"
          />
          <Input
            id="model-weight"
            label="Weight KG"
            type="number"
            min={1}
            max={500}
            value={fields.weightKg}
            onChange={(event) => updateField("weightKg", event.target.value)}
            disabled={saving}
            placeholder="50"
          />
        </div>

        <Input
          id="model-body-shape"
          label="Body Shape"
          value={fields.bodyShape}
          onChange={(event) => updateField("bodyShape", event.target.value)}
          disabled={saving}
          placeholder="Slim, athletic, curvy"
        />

        {source === "uploaded" ? (
          <ImageUploadInput
            file={image}
            onChange={setImage}
            disabled={saving}
          />
        ) : (
          <div className="grid gap-4">
            <ProviderConfigSelect
              featureType="model_generation"
              fallbackFeatureType="image"
              value={providerConfigId}
              onChange={setProviderConfigId}
              onSelectedConfigChange={setSelectedProviderConfig}
              label="AI Model"
              helperText="Giá hiển thị là ước tính do user cấu hình trong Settings."
              required
              disabled={saving}
              emptyMessage="Chưa cấu hình model tạo người mẫu. Vào Settings để thêm model_generation config."
            />
            <Textarea
              id="model-prompt"
              label="Default Vietnamese Prompt"
              value={fields.prompt}
              onChange={(event) => updateField("prompt", event.target.value)}
              disabled={saving}
              className="min-h-48"
            />
          </div>
        )}

        <Textarea
          id="model-note"
          label="Note"
          value={fields.note}
          onChange={(event) => updateField("note", event.target.value)}
          disabled={saving}
          placeholder="Internal notes for styling, fit, or future prompts."
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" icon={<Save size={16} />} disabled={saving}>
            {saving ? "Saving" : "Save Model"}
          </Button>
          {message ? (
            <span className="text-sm text-neonCyan">{message}</span>
          ) : null}
          {error ? <span className="text-sm text-red-300">{error}</span> : null}
        </div>
      </form>
    </Card>
  );
}
