"use client";

import { useEffect, useState } from "react";
import { Save, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ProviderConfigDto } from "@/lib/provider-config-types";
import { defaultPrompts } from "@/lib/prompts";

type ApiResponse<T> = { ok: boolean; data?: T; error?: string };

type ImageResult = {
  url?: string;
  base64?: string;
  mimeType?: string;
};

export function ImageGeneratorClient() {
  const [configs, setConfigs] = useState<ProviderConfigDto[]>([]);
  const [prompt, setPrompt] = useState(defaultPrompts.socialImage);
  const [configId, setConfigId] = useState("");
  const [result, setResult] = useState<ImageResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    queueMicrotask(async () => {
      const res = await fetch("/api/provider-configs?featureType=image");
      const json = (await res.json()) as ApiResponse<ProviderConfigDto[]>;
      if (json.ok && json.data) {
        setConfigs(json.data);
        setConfigId(
          json.data.find((config) => config.isDefault)?.id ||
            json.data[0]?.id ||
            "",
        );
      }
    });
  }, []);

  const previewSrc =
    result?.url ||
    (result?.base64
      ? result.base64.startsWith("data:")
        ? result.base64
        : `data:${result.mimeType || "image/png"};base64,${result.base64}`
      : "");

  async function generate() {
    setLoading(true);
    setError("");
    setMessage("");
    setResult(null);

    try {
      const res = await fetch("/api/shopaikey/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, configId: configId || undefined }),
      });
      const json = (await res.json()) as ApiResponse<ImageResult>;

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to generate image");
      }

      setResult(json.data);
    } catch (generateError) {
      setError(
        generateError instanceof Error
          ? generateError.message
          : "Unable to generate image",
      );
    } finally {
      setLoading(false);
    }
  }

  async function saveToDrive() {
    if (!result?.url && !result?.base64) {
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch("/api/google/drive/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          remoteUrl: result.url,
          base64: result.base64,
          mimeType: result.mimeType || "image/png",
          filename: `shopaikey-image-${Date.now()}.png`,
          appendToSheet: true,
          modelName: "ShopAIKey image",
          content: prompt,
          note: "Generated image saved from /generate/image",
        }),
      });
      const json = (await res.json()) as ApiResponse<{
        webViewLink?: string;
        previewUrl: string;
      }>;

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to save image to Drive");
      }

      setMessage(json.data.webViewLink || json.data.previewUrl);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Drive save failed",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
      <Card>
        <div className="grid gap-4">
          <Select
            label="Provider Config"
            value={configId}
            onChange={(event) => setConfigId(event.target.value)}
          >
            <option value="">Use default image config</option>
            {configs.map((config) => (
              <option key={config.id} value={config.id}>
                {config.modelId} ({config.provider}/{config.endpointMode})
              </option>
            ))}
          </Select>
          <Textarea
            label="Prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            className="min-h-72"
          />
          <Button
            type="button"
            icon={<Sparkles size={16} />}
            onClick={generate}
            disabled={loading || !prompt.trim()}
          >
            {loading ? "Generating" : "Generate Image"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            icon={<Save size={16} />}
            onClick={saveToDrive}
            disabled={saving || !result}
          >
            {saving ? "Saving" : "Save to Drive"}
          </Button>
          {message ? (
            <a
              href={message}
              target="_blank"
              rel="noreferrer"
              className="break-all text-sm text-neonCyan hover:underline"
            >
              {message}
            </a>
          ) : null}
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
        </div>
      </Card>
      <Card>
        <div className="grid aspect-video place-items-center rounded-lg border border-dashed border-panelBorder bg-black/20 text-sm uppercase tracking-[0.14em] text-textMuted">
          {previewSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewSrc}
              alt="Generated image"
              className="h-full w-full object-contain"
            />
          ) : (
            "Image preview"
          )}
        </div>
      </Card>
    </div>
  );
}
