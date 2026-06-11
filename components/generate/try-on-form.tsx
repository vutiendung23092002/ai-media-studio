"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { ImagePlus, Shirt, Sparkles } from "lucide-react";

import {
  GenerationPreview,
  type TryOnResult,
} from "@/components/generate/generation-preview";
import { ModelPicker } from "@/components/generate/model-picker";
import { PromptPresetSelect } from "@/components/generate/prompt-preset-select";
import { ProviderConfigSelect } from "@/components/provider-config/provider-config-select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilePicker } from "@/components/ui/file-picker";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ModelProfileDto } from "@/lib/model-types";

type ApiResponse<T> = {
  ok: boolean;
  data?: T;
  error?: string;
};

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

function isValidImage(file: File | null) {
  return Boolean(
    file && file.type.startsWith("image/") && file.size <= MAX_IMAGE_SIZE,
  );
}

export function TryOnForm() {
  const [models, setModels] = useState<ModelProfileDto[]>([]);
  const [selectedModelId, setSelectedModelId] = useState("");
  const [providerConfigId, setProviderConfigId] = useState("");
  const [productImage, setProductImage] = useState<File | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
  const [promptPreset, setPromptPreset] = useState("Studio thời trang");
  const [promptMode, setPromptMode] = useState<"default" | "custom">("default");
  const [customPrompt, setCustomPrompt] = useState("");
  const [result, setResult] = useState<TryOnResult | null>(null);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    queueMicrotask(async () => {
      try {
        const res = await fetch("/api/models");
        const json = (await res.json()) as ApiResponse<ModelProfileDto[]>;

        if (!json.ok || !json.data) {
          throw new Error(json.error || "Unable to load model profiles");
        }

        setModels(json.data);
        setSelectedModelId(json.data[0]?.id || "");
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load model profiles",
        );
      } finally {
        setModelsLoading(false);
      }
    });
  }, []);

  const selectedModel = useMemo(
    () => models.find((model) => model.id === selectedModelId) || null,
    [models, selectedModelId],
  );

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaveMessage("");
    setResult(null);

    if (!selectedModel) {
      setError("Please select a model profile");
      return;
    }

    if (!productImage) {
      setError("Please upload a product image");
      return;
    }

    if (!providerConfigId) {
      setError("Please select an AI model");
      return;
    }

    if (!isValidImage(productImage)) {
      setError("Product image must be image/* and 10MB or smaller");
      return;
    }

    if (backgroundImage && !isValidImage(backgroundImage)) {
      setError("Background image must be image/* and 10MB or smaller");
      return;
    }

    setGenerating(true);

    try {
      const formData = new FormData();
      formData.set("modelId", selectedModel.id);
      formData.set("productImage", productImage);
      if (backgroundImage) formData.set("backgroundImage", backgroundImage);
      formData.set("providerConfigId", providerConfigId);
      formData.set("promptPreset", promptPreset);
      formData.set("aspectRatio", "16:9");
      if (promptMode === "custom") {
        formData.set("prompt", customPrompt);
      }

      const res = await fetch("/api/shopaikey/try-on", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as ApiResponse<TryOnResult>;

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to generate try-on image");
      }

      setResult(json.data);
    } catch (generateError) {
      setError(
        generateError instanceof Error
          ? generateError.message
          : "Unable to generate try-on image",
      );
    } finally {
      setGenerating(false);
    }
  }

  async function saveToDrive() {
    if (!result?.imageUrl && !result?.base64) return;

    setSaving(true);
    setError("");
    setSaveMessage("");

    try {
      const providerName =
        result.provider?.displayName ||
        result.provider?.modelId ||
        "default provider config";
      const res = await fetch("/api/google/drive/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          remoteUrl: result.imageUrl,
          base64: result.base64,
          mimeType: result.mimeType || "image/png",
          filename: `fashion-try-on-${Date.now()}.png`,
          appendToSheet: true,
          mediaType: "image_try_on",
          modelName: result.model.name,
          content: result.prompt,
          status: "generated",
          note: `Try-on via ${providerName}`,
        }),
      });
      const json = (await res.json()) as ApiResponse<{
        webViewLink?: string;
        previewUrl?: string;
      }>;

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to save to Drive");
      }

      setSaveMessage(json.data.webViewLink || json.data.previewUrl || "");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Drive save failed. Preview result is still available.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
      <form onSubmit={generate} className="grid gap-5">
        <Card className="grid gap-4">
          <div>
            <h2 className="font-heading text-lg font-bold uppercase tracking-[0.16em] text-textMain">
              Choose model
            </h2>
            <p className="mt-1 text-sm text-textMuted">
              Pick a saved AI model profile and use its metadata in the try-on
              prompt.
            </p>
          </div>
          <ModelPicker
            models={models}
            selectedModelId={selectedModelId}
            loading={modelsLoading}
            onSelect={setSelectedModelId}
          />
        </Card>

        <Card className="grid gap-4">
          <div>
            <h2 className="font-heading text-lg font-bold uppercase tracking-[0.16em] text-textMain">
              Product and scene
            </h2>
            <p className="mt-1 text-sm text-textMuted">
              Product image is required. Scene image is optional and will guide
              the background.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <FilePicker
              label="Product image"
              accept="image/*"
              file={productImage}
              icon={<Shirt size={20} />}
              placeholder="Upload clothing product image"
              hint="Required. image/*, max 10MB."
              onFileChange={setProductImage}
              disabled={generating}
            />
            <FilePicker
              label="Background image"
              accept="image/*"
              file={backgroundImage}
              icon={<ImagePlus size={20} />}
              placeholder="Upload optional scene image"
              hint="Optional. Use studio preset if empty."
              onFileChange={setBackgroundImage}
              disabled={generating}
            />
          </div>
        </Card>

        <Card className="grid gap-4">
          <div>
            <h2 className="font-heading text-lg font-bold uppercase tracking-[0.16em] text-textMain">
              Prompt and provider
            </h2>
            <p className="mt-1 text-sm text-textMuted">
              Try-on configs use Direct endpoint by default. Image configs can
              be selected as fallback.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <ProviderConfigSelect
              featureType="try_on"
              fallbackFeatureType="image"
              value={providerConfigId}
              onChange={setProviderConfigId}
              label="AI Model"
              helperText="Giá hiển thị là ước tính do user cấu hình trong Settings."
              required
              disabled={generating}
              emptyMessage="Chưa cấu hình model try_on/image. Vào Settings để thêm provider config."
            />
            <PromptPresetSelect
              value={promptPreset}
              onChange={setPromptPreset}
            />
          </div>

          <Select
            label="Prompt mode"
            value={promptMode}
            onChange={(event) =>
              setPromptMode(event.target.value as "default" | "custom")
            }
          >
            <option value="default">Default Vietnamese try-on prompt</option>
            <option value="custom">Default prompt + custom instruction</option>
          </Select>

          {promptMode === "custom" ? (
            <Textarea
              label="Custom prompt"
              value={customPrompt}
              onChange={(event) => setCustomPrompt(event.target.value)}
              placeholder="Ví dụ: góc chụp ngang, người mẫu đứng tự nhiên, outfit phù hợp bán hàng livestream..."
              className="min-h-36"
              disabled={generating}
            />
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              icon={<Sparkles size={16} />}
              disabled={generating || modelsLoading}
            >
              {generating ? "Generating" : "Generate Try-On"}
            </Button>
            {error ? (
              <span className="text-sm text-red-300">{error}</span>
            ) : null}
          </div>
        </Card>
      </form>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <GenerationPreview
          result={result}
          saving={saving}
          saveMessage={saveMessage}
          onSave={saveToDrive}
        />
      </div>
    </div>
  );
}
