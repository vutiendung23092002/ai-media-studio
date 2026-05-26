"use client";

import { FormEvent, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  endpointModes,
  featureTypes,
  shopAIKeyProviders,
  type ProviderConfigDto,
} from "@/lib/provider-config-types";

type ApiResponse<T> = {
  ok: boolean;
  data?: T;
  error?: string;
};

const defaultForm = {
  featureType: "content",
  provider: "openai",
  endpointMode: "api",
  baseUrl: "",
  modelId: "",
  endpoint: "",
  requestTemplate: "",
  responsePath: "",
  enabled: true,
  isDefault: true,
};

export function ProviderConfigsManager() {
  const [configs, setConfigs] = useState<ProviderConfigDto[]>([]);
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadConfigs() {
    setError("");

    try {
      const res = await fetch("/api/provider-configs");
      const json = (await res.json()) as ApiResponse<ProviderConfigDto[]>;

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to load provider configs");
      }

      setConfigs(json.data);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load provider configs",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void loadConfigs();
    });
  }, []);

  function updateForm(
    field: keyof typeof defaultForm,
    value: string | boolean,
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function createConfig(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch("/api/provider-configs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as ApiResponse<ProviderConfigDto>;

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to create provider config");
      }

      setForm((current) => ({
        ...defaultForm,
        featureType: current.featureType,
      }));
      setMessage("Provider config saved.");
      await loadConfigs();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to create provider config",
      );
    } finally {
      setSaving(false);
    }
  }

  async function patchConfig(id: string, values: Partial<ProviderConfigDto>) {
    setError("");
    setMessage("");

    try {
      const res = await fetch(`/api/provider-configs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = (await res.json()) as ApiResponse<ProviderConfigDto>;

      if (!json.ok) {
        throw new Error(json.error || "Unable to update provider config");
      }

      await loadConfigs();
    } catch (patchError) {
      setError(
        patchError instanceof Error
          ? patchError.message
          : "Unable to update provider config",
      );
    }
  }

  async function deleteConfig(id: string) {
    if (!window.confirm("Delete this provider config?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const res = await fetch(`/api/provider-configs/${id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as ApiResponse<ProviderConfigDto>;

      if (!json.ok) {
        throw new Error(json.error || "Unable to delete provider config");
      }

      await loadConfigs();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete provider config",
      );
    }
  }

  return (
    <Card>
      <div className="mb-5">
        <h3 className="font-heading text-lg font-bold uppercase tracking-[0.16em] text-textMain">
          Model Provider Configs
        </h3>
        <p className="mt-1 text-sm text-textMuted">
          Configure model IDs per feature. Defaults are used by generation
          pages.
        </p>
      </div>

      <form onSubmit={createConfig} className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-3">
          <label className="grid gap-2 text-sm text-textMuted">
            <span className="font-semibold uppercase tracking-[0.12em]">
              Feature
            </span>
            <select
              value={form.featureType}
              onChange={(event) =>
                updateForm("featureType", event.target.value)
              }
              className="h-11 rounded-md border border-panelBorder bg-[#0a1228] px-3 text-sm text-textMain outline-none"
            >
              {featureTypes.map((featureType) => (
                <option key={featureType} value={featureType}>
                  {featureType}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm text-textMuted">
            <span className="font-semibold uppercase tracking-[0.12em]">
              Provider
            </span>
            <select
              value={form.provider}
              onChange={(event) => updateForm("provider", event.target.value)}
              className="h-11 rounded-md border border-panelBorder bg-[#0a1228] px-3 text-sm text-textMain outline-none"
            >
              {shopAIKeyProviders.map((provider) => (
                <option key={provider} value={provider}>
                  {provider}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm text-textMuted">
            <span className="font-semibold uppercase tracking-[0.12em]">
              Endpoint Mode
            </span>
            <select
              value={form.endpointMode}
              onChange={(event) =>
                updateForm("endpointMode", event.target.value)
              }
              className="h-11 rounded-md border border-panelBorder bg-[#0a1228] px-3 text-sm text-textMain outline-none"
            >
              {endpointModes.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Input
            label="Model ID"
            value={form.modelId}
            onChange={(event) => updateForm("modelId", event.target.value)}
            disabled={saving}
          />
          <Input
            label="Base URL Override"
            value={form.baseUrl}
            onChange={(event) => updateForm("baseUrl", event.target.value)}
            disabled={saving}
          />
          <Input
            label="Endpoint Override"
            value={form.endpoint}
            onChange={(event) => updateForm("endpoint", event.target.value)}
            disabled={saving}
            placeholder="/chat/completions"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Textarea
            label="Request Template JSON"
            value={form.requestTemplate}
            onChange={(event) =>
              updateForm("requestTemplate", event.target.value)
            }
            disabled={saving}
          />
          <Input
            label="Response Path"
            value={form.responsePath}
            onChange={(event) => updateForm("responsePath", event.target.value)}
            disabled={saving}
            placeholder="data[0].url"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-textMuted">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(event) => updateForm("enabled", event.target.checked)}
            />
            Enabled
          </label>
          <label className="flex items-center gap-2 text-sm text-textMuted">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(event) =>
                updateForm("isDefault", event.target.checked)
              }
            />
            Default for feature
          </label>
          <Button type="submit" icon={<Plus size={16} />} disabled={saving}>
            Add Config
          </Button>
          {message ? (
            <span className="text-sm text-neonCyan">{message}</span>
          ) : null}
          {error ? <span className="text-sm text-red-300">{error}</span> : null}
        </div>
      </form>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="border-b border-panelBorder text-xs uppercase tracking-[0.12em] text-textMuted">
            <tr>
              <th className="py-3">Feature</th>
              <th>Provider</th>
              <th>Mode</th>
              <th>Model</th>
              <th>Default</th>
              <th>Enabled</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {configs.length ? (
              configs.map((config) => (
                <tr key={config.id} className="border-b border-panelBorder/60">
                  <td className="py-3 text-textMain">{config.featureType}</td>
                  <td className="text-textMuted">{config.provider}</td>
                  <td className="text-textMuted">{config.endpointMode}</td>
                  <td className="text-textMuted">{config.modelId}</td>
                  <td>
                    <input
                      type="checkbox"
                      checked={config.isDefault}
                      onChange={(event) =>
                        patchConfig(config.id, {
                          isDefault: event.target.checked,
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      checked={config.enabled}
                      onChange={(event) =>
                        patchConfig(config.id, {
                          enabled: event.target.checked,
                        })
                      }
                    />
                  </td>
                  <td>
                    <Button
                      type="button"
                      variant="ghost"
                      icon={<Trash2 size={16} />}
                      onClick={() => deleteConfig(config.id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center text-textMuted">
                  {loading ? "Loading configs" : "No provider configs yet"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
