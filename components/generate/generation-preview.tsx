"use client";

import { Copy, Download, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ProviderConfigPublicInfo } from "@/lib/provider-config-types";

export type TryOnResult = {
  imageUrl?: string;
  base64?: string;
  mimeType?: string;
  prompt: string;
  promptPreset: string;
  provider?: ProviderConfigPublicInfo;
  model: {
    id: string;
    name: string;
    source: string;
    imageUrl: string;
    heightCm: number | null;
    weightKg: number | null;
    bodyShape: string | null;
  };
};

type GenerationPreviewProps = {
  result: TryOnResult | null;
  saving?: boolean;
  saveMessage?: string;
  onSave: () => void;
};

function buildPreviewSrc(result: TryOnResult | null) {
  if (!result) return "";
  if (result.imageUrl) return result.imageUrl;
  if (!result.base64) return "";

  return result.base64.startsWith("data:")
    ? result.base64
    : `data:${result.mimeType || "image/png"};base64,${result.base64}`;
}

function downloadBase64(result: TryOnResult) {
  const src = buildPreviewSrc(result);
  const link = document.createElement("a");
  link.href = src;
  link.download = `fashion-try-on-${Date.now()}.png`;
  link.click();
}

export function GenerationPreview({
  result,
  saving,
  saveMessage,
  onSave,
}: GenerationPreviewProps) {
  const previewSrc = buildPreviewSrc(result);

  return (
    <Card className="grid gap-5">
      <div className="grid aspect-video place-items-center overflow-hidden rounded-lg border border-panelBorder bg-black/25 text-sm uppercase tracking-[0.14em] text-textMuted">
        {previewSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewSrc}
            alt="Fashion try-on result"
            className="h-full w-full object-contain"
          />
        ) : (
          "Try-on preview"
        )}
      </div>

      {result ? (
        <div className="grid gap-4">
          <div className="grid gap-1 text-sm">
            <span className="font-semibold uppercase tracking-[0.12em] text-textMain">
              {result.model.name}
            </span>
            <span className="text-textMuted">
              {result.provider?.displayName ||
                result.provider?.modelId ||
                "Default provider config"}{" "}
              / {result.promptPreset}
            </span>
            {result.provider?.estimatedPrice ? (
              <span className="text-xs text-neonCyan">
                Estimated: {result.provider.estimatedPrice}
              </span>
            ) : null}
          </div>

          <div className="max-h-44 overflow-auto rounded-lg border border-panelBorder bg-black/20 p-3 text-xs leading-5 text-textMuted">
            {result.prompt}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              icon={<Save size={16} />}
              onClick={onSave}
              disabled={saving}
            >
              {saving ? "Saving" : "Save to Drive"}
            </Button>
            {result.imageUrl ? (
              <Button
                type="button"
                variant="secondary"
                icon={<Copy size={16} />}
                onClick={() =>
                  void navigator.clipboard.writeText(result.imageUrl || "")
                }
              >
                Copy media URL
              </Button>
            ) : null}
            {result.base64 ? (
              <Button
                type="button"
                variant="ghost"
                icon={<Download size={16} />}
                onClick={() => downloadBase64(result)}
              >
                Download
              </Button>
            ) : null}
          </div>

          {saveMessage ? (
            <a
              href={saveMessage}
              target="_blank"
              rel="noreferrer"
              className="break-all text-sm text-neonCyan hover:underline"
            >
              {saveMessage}
            </a>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
