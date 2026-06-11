"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Cpu } from "lucide-react";

import { Card } from "@/components/ui/card";
import type {
  FeatureType,
  ProviderConfigDto,
} from "@/lib/provider-config-types";
import { cn } from "@/lib/utils";

type ApiResponse<T> = {
  ok: boolean;
  data?: T;
  error?: string;
};

type ProviderConfigSelectProps = {
  featureType: FeatureType;
  fallbackFeatureType?: FeatureType;
  value: string;
  onChange: (value: string) => void;
  label?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  emptyMessage?: string;
  onSelectedConfigChange?: (config: ProviderConfigDto | null) => void;
};

function priceText(config: ProviderConfigDto) {
  if (config.estimatedPrice) return config.estimatedPrice;
  if (config.pricePerImage !== null) {
    return `${config.pricePerImage} ${config.priceCurrency || ""} / ${
      config.priceUnit || "image"
    }`;
  }

  return "N/A";
}

function sortConfigs(configs: ProviderConfigDto[]) {
  return [...configs].sort((a, b) => {
    const sortA = a.sortOrder ?? Number.MAX_SAFE_INTEGER;
    const sortB = b.sortOrder ?? Number.MAX_SAFE_INTEGER;

    if (sortA !== sortB) return sortA - sortB;

    return (a.displayName || a.modelId).localeCompare(
      b.displayName || b.modelId,
    );
  });
}

export function ProviderConfigSelect({
  featureType,
  fallbackFeatureType,
  value,
  onChange,
  label = "AI Model",
  helperText,
  required,
  disabled,
  emptyMessage,
  onSelectedConfigChange,
}: ProviderConfigSelectProps) {
  const [configs, setConfigs] = useState<ProviderConfigDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadFeature(type: FeatureType) {
      const res = await fetch(`/api/provider-configs?featureType=${type}`);
      const json = (await res.json()) as ApiResponse<ProviderConfigDto[]>;

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to load provider configs");
      }

      return json.data.filter((config) => config.enabled);
    }

    queueMicrotask(async () => {
      setLoading(true);
      setError("");

      try {
        let nextConfigs = await loadFeature(featureType);
        let fallback = false;

        if (!nextConfigs.length && fallbackFeatureType) {
          nextConfigs = await loadFeature(fallbackFeatureType);
          fallback = nextConfigs.length > 0;
        }

        if (!active) return;

        const sorted = sortConfigs(nextConfigs);
        setConfigs(sorted);
        setUsingFallback(fallback);

        if (!value && sorted.length) {
          const preferred =
            sorted.find((config) => config.isDefault && config.modelId) ||
            sorted.find((config) => config.modelId) ||
            sorted[0];
          onChange(preferred.id);
        }
      } catch (loadError) {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load provider configs",
        );
      } finally {
        if (active) setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [fallbackFeatureType, featureType, onChange, value]);

  const selected = useMemo(
    () => configs.find((config) => config.id === value) || null,
    [configs, value],
  );

  useEffect(() => {
    onSelectedConfigChange?.(selected);
  }, [onSelectedConfigChange, selected]);

  return (
    <div className="grid gap-3">
      <div>
        <div className="font-semibold uppercase tracking-[0.12em] text-textMuted">
          {label}
          {required ? <span className="text-red-300"> *</span> : null}
        </div>
        {helperText || usingFallback ? (
          <p className="mt-1 text-xs leading-5 text-textMuted/85">
            {helperText}
            {usingFallback
              ? ` Using ${fallbackFeatureType} configs as fallback.`
              : ""}
          </p>
        ) : null}
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      {loading ? (
        <Card className="border-dashed bg-white/[0.02] text-sm text-textMuted">
          Loading AI models...
        </Card>
      ) : configs.length ? (
        <div className="grid gap-3">
          {configs.map((config) => {
            const checked = selected?.id === config.id;

            return (
              <button
                key={config.id}
                type="button"
                disabled={disabled}
                onClick={() => onChange(config.id)}
                className={cn(
                  "rounded-lg border bg-white/[0.03] p-4 text-left transition",
                  "hover:border-neonCyan/60 hover:bg-white/[0.06]",
                  checked
                    ? "border-neonCyan/80 shadow-[0_0_24px_rgba(56,248,255,0.16)]"
                    : "border-panelBorder",
                  disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Cpu size={16} className="text-neonCyan" />
                      <span className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-textMain">
                        {config.displayName ||
                          config.modelId ||
                          "Unnamed model"}
                      </span>
                    </div>
                    <div className="mt-2 break-all text-xs text-textMuted">
                      {config.modelId || "modelId empty"} · {config.provider} ·{" "}
                      {config.endpointMode} · {priceText(config)}
                    </div>
                  </div>
                  {checked ? (
                    <CheckCircle2
                      size={18}
                      className="shrink-0 text-neonCyan"
                    />
                  ) : null}
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-[0.1em]">
                  <span className="rounded-full border border-neonBlue/35 bg-neonBlue/10 px-2 py-1 text-textMain">
                    {config.provider}
                  </span>
                  <span className="rounded-full border border-neonCyan/35 bg-neonCyan/10 px-2 py-1 text-neonCyan">
                    {config.endpointMode}
                  </span>
                  <span className="rounded-full border border-neonPurple/35 bg-neonPurple/10 px-2 py-1 text-textMain">
                    {config.qualityLabel || "quality N/A"}
                  </span>
                </div>

                <div className="mt-3 text-xs text-textMuted">
                  ~ {priceText(config)}
                </div>
                {config.provider === "google_genai" &&
                !config.requestTemplate ? (
                  <div className="mt-3 rounded-md border border-amber-300/30 bg-amber-400/10 px-3 py-2 text-xs leading-5 text-amber-100">
                    Model Gemini cần requestTemplate. Vào Settings để cấu hình
                    body/endpoint cho model này.
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : (
        <Card className="border-dashed bg-white/[0.02] text-sm leading-6 text-textMuted">
          {emptyMessage || "No enabled provider configs found."}
        </Card>
      )}
    </div>
  );
}
