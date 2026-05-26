"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FlaskConical,
  Link as LinkIcon,
  RefreshCw,
  Save,
  ShieldAlert,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilePicker } from "@/components/ui/file-picker";
import { Input } from "@/components/ui/input";

type SettingsFormState = {
  shopaikeyApiKey: string;
  shopaikeyBaseUrl: string;
  shopaikeyOpenaiApiUrl: string;
  shopaikeyOpenaiDirectUrl: string;
  shopaikeyAnthropicApiUrl: string;
  shopaikeyAnthropicDirectUrl: string;
  shopaikeyGoogleGenaiApiUrl: string;
  shopaikeyGoogleGenaiDirectUrl: string;
  googleClientId: string;
  googleClientSecret: string;
  googleRedirectUri: string;
  googleDefaultDriveFolderId: string;
  googleDefaultSheetId: string;
};

type SettingsResponse = SettingsFormState & {
  shopaikeyApiKeyConfigured: boolean;
  googleClientSecretConfigured: boolean;
  shopaikeyApiKeyMasked: string;
  googleClientSecretMasked: string;
};

const defaultState: SettingsFormState = {
  shopaikeyApiKey: "",
  shopaikeyBaseUrl: "https://api.shopaikey.com/v1",
  shopaikeyOpenaiApiUrl: "https://api.shopaikey.com/v1",
  shopaikeyOpenaiDirectUrl: "https://direct.shopaikey.com/v1",
  shopaikeyAnthropicApiUrl: "https://api.shopaikey.com",
  shopaikeyAnthropicDirectUrl: "https://direct.shopaikey.com",
  shopaikeyGoogleGenaiApiUrl: "https://api.shopaikey.com",
  shopaikeyGoogleGenaiDirectUrl: "https://direct.shopaikey.com",
  googleClientId: "",
  googleClientSecret: "",
  googleRedirectUri: "http://localhost:3000/api/google/auth/callback",
  googleDefaultDriveFolderId: "",
  googleDefaultSheetId: "",
};

type GoogleStatus = {
  configured: boolean;
  connected: boolean;
  hasClientId: boolean;
  hasClientSecret: boolean;
  hasRedirectUri: boolean;
  hasDefaultDriveFolderId: boolean;
  hasDefaultSheetId: boolean;
  redirectUri: string;
  defaultDriveFolderId: string;
  defaultSheetId: string;
  expiresAt: string | null;
  scope: string | null;
  driveReachable: boolean | null;
  error: string;
};

export function SettingsForm() {
  const router = useRouter();
  const [form, setForm] = useState<SettingsFormState>(defaultState);
  const [secretState, setSecretState] = useState({
    shopaikeyApiKeyConfigured: false,
    googleClientSecretConfigured: false,
    shopaikeyApiKeyMasked: "",
    googleClientSecretMasked: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [googleStatus, setGoogleStatus] = useState<GoogleStatus | null>(null);
  const [testingGoogle, setTestingGoogle] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState("");
  const [shopTest, setShopTest] = useState({
    provider: "openai",
    endpointMode: "api",
    modelId: "",
  });
  const [testingShopAIKey, setTestingShopAIKey] = useState(false);

  async function loadGoogleStatus(testConnection = false) {
    const res = await fetch(
      `/api/google/status${testConnection ? "?test=1" : ""}`,
    );
    const json = (await res.json()) as {
      ok: boolean;
      data?: GoogleStatus;
      error?: string;
    };

    if (!json.ok || !json.data) {
      throw new Error(json.error || "Unable to load Google status");
    }

    setGoogleStatus(json.data);
  }

  useEffect(() => {
    let mounted = true;

    async function loadSettings() {
      try {
        const res = await fetch("/api/settings");
        const json = (await res.json()) as {
          ok: boolean;
          data?: SettingsResponse;
          error?: string;
        };

        if (!json.ok || !json.data) {
          throw new Error(json.error || "Unable to load settings");
        }

        if (!mounted) {
          return;
        }

        setForm({
          shopaikeyApiKey: "",
          shopaikeyBaseUrl:
            json.data.shopaikeyBaseUrl || defaultState.shopaikeyBaseUrl,
          shopaikeyOpenaiApiUrl:
            json.data.shopaikeyOpenaiApiUrl ||
            defaultState.shopaikeyOpenaiApiUrl,
          shopaikeyOpenaiDirectUrl:
            json.data.shopaikeyOpenaiDirectUrl ||
            defaultState.shopaikeyOpenaiDirectUrl,
          shopaikeyAnthropicApiUrl:
            json.data.shopaikeyAnthropicApiUrl ||
            defaultState.shopaikeyAnthropicApiUrl,
          shopaikeyAnthropicDirectUrl:
            json.data.shopaikeyAnthropicDirectUrl ||
            defaultState.shopaikeyAnthropicDirectUrl,
          shopaikeyGoogleGenaiApiUrl:
            json.data.shopaikeyGoogleGenaiApiUrl ||
            defaultState.shopaikeyGoogleGenaiApiUrl,
          shopaikeyGoogleGenaiDirectUrl:
            json.data.shopaikeyGoogleGenaiDirectUrl ||
            defaultState.shopaikeyGoogleGenaiDirectUrl,
          googleClientId: json.data.googleClientId || "",
          googleClientSecret: "",
          googleRedirectUri:
            json.data.googleRedirectUri || defaultState.googleRedirectUri,
          googleDefaultDriveFolderId:
            json.data.googleDefaultDriveFolderId || "",
          googleDefaultSheetId: json.data.googleDefaultSheetId || "",
        });
        setSecretState({
          shopaikeyApiKeyConfigured: json.data.shopaikeyApiKeyConfigured,
          googleClientSecretConfigured: json.data.googleClientSecretConfigured,
          shopaikeyApiKeyMasked: json.data.shopaikeyApiKeyMasked,
          googleClientSecretMasked: json.data.googleClientSecretMasked,
        });
        await loadGoogleStatus(false);
      } catch (loadError) {
        if (mounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load settings",
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadSettings();

    return () => {
      mounted = false;
    };
  }, []);

  function updateField(field: keyof SettingsFormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const payload: Partial<SettingsFormState> = {
      ...form,
      shopaikeyApiKey: form.shopaikeyApiKey.trim() || undefined,
      googleClientSecret: form.googleClientSecret.trim() || undefined,
    };

    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: SettingsResponse;
        error?: string;
      };

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to save settings");
      }

      setSecretState({
        shopaikeyApiKeyConfigured: json.data.shopaikeyApiKeyConfigured,
        googleClientSecretConfigured: json.data.googleClientSecretConfigured,
        shopaikeyApiKeyMasked: json.data.shopaikeyApiKeyMasked,
        googleClientSecretMasked: json.data.googleClientSecretMasked,
      });
      setForm((current) => ({
        ...current,
        shopaikeyApiKey: "",
        googleClientSecret: "",
      }));
      setMessage("Settings saved.");
      await loadGoogleStatus(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save settings",
      );
    } finally {
      setSaving(false);
    }
  }

  async function testGoogleConnection() {
    setTestingGoogle(true);
    setError("");
    setMessage("");

    try {
      await loadGoogleStatus(true);
      setMessage("Google connection checked.");
    } catch (testError) {
      setError(
        testError instanceof Error
          ? testError.message
          : "Unable to test Google connection",
      );
    } finally {
      setTestingGoogle(false);
    }
  }

  async function uploadTestFile() {
    if (!uploadFile) {
      setError("Choose a file to upload");
      return;
    }

    setUploading(true);
    setError("");
    setUploadResult("");

    try {
      const formData = new FormData();
      formData.set("file", uploadFile);
      formData.set("appendToSheet", "true");
      formData.set("modelName", "Google test");
      formData.set("content", `Settings upload test: ${uploadFile.name}`);
      formData.set("note", "Uploaded from Settings test area");

      const res = await fetch("/api/google/drive/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: { webViewLink?: string; previewUrl?: string };
        error?: string;
      };

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to upload test file");
      }

      setUploadResult(
        json.data.webViewLink || json.data.previewUrl || "Upload complete",
      );
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload test file",
      );
    } finally {
      setUploading(false);
    }
  }

  async function testShopAIKeyConnection() {
    if (!shopTest.modelId.trim()) {
      setError("Model ID is required for ShopAIKey test");
      return;
    }

    setTestingShopAIKey(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch("/api/shopaikey/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shopTest),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };

      if (!json.ok) {
        throw new Error(json.error || "ShopAIKey test failed");
      }

      setMessage("ShopAIKey connection works.");
    } catch (testError) {
      setError(
        testError instanceof Error
          ? testError.message
          : "ShopAIKey test failed",
      );
    } finally {
      setTestingShopAIKey(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <Card>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="font-heading text-lg font-bold uppercase tracking-[0.16em] text-textMain">
              ShopAIKey
            </h3>
            <p className="mt-1 text-sm text-textMuted">
              Provider credentials stay server-side in SQLite settings.
            </p>
          </div>
          <ShieldAlert className="text-neonCyan" size={22} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Input
            id="shopaikey-api-key"
            label="API key"
            type="password"
            autoComplete="off"
            value={form.shopaikeyApiKey}
            placeholder={secretState.shopaikeyApiKeyMasked || "Enter API key"}
            hint={
              secretState.shopaikeyApiKeyConfigured
                ? "Leave blank to keep the saved key."
                : "No key saved yet."
            }
            onChange={(event) =>
              updateField("shopaikeyApiKey", event.target.value)
            }
            disabled={loading || saving}
          />
          <Input
            id="shopaikey-base-url"
            label="Legacy Base URL"
            value={form.shopaikeyBaseUrl}
            onChange={(event) =>
              updateField("shopaikeyBaseUrl", event.target.value)
            }
            disabled={loading || saving}
          />
          <Input
            id="shopaikey-openai-api-url"
            label="OpenAI API URL"
            value={form.shopaikeyOpenaiApiUrl}
            onChange={(event) =>
              updateField("shopaikeyOpenaiApiUrl", event.target.value)
            }
            disabled={loading || saving}
          />
          <Input
            id="shopaikey-openai-direct-url"
            label="OpenAI Direct URL"
            value={form.shopaikeyOpenaiDirectUrl}
            onChange={(event) =>
              updateField("shopaikeyOpenaiDirectUrl", event.target.value)
            }
            disabled={loading || saving}
          />
          <Input
            id="shopaikey-anthropic-api-url"
            label="Anthropic API URL"
            value={form.shopaikeyAnthropicApiUrl}
            onChange={(event) =>
              updateField("shopaikeyAnthropicApiUrl", event.target.value)
            }
            disabled={loading || saving}
          />
          <Input
            id="shopaikey-anthropic-direct-url"
            label="Anthropic Direct URL"
            value={form.shopaikeyAnthropicDirectUrl}
            onChange={(event) =>
              updateField("shopaikeyAnthropicDirectUrl", event.target.value)
            }
            disabled={loading || saving}
          />
          <Input
            id="shopaikey-google-genai-api-url"
            label="Google GenAI API URL"
            value={form.shopaikeyGoogleGenaiApiUrl}
            onChange={(event) =>
              updateField("shopaikeyGoogleGenaiApiUrl", event.target.value)
            }
            disabled={loading || saving}
          />
          <Input
            id="shopaikey-google-genai-direct-url"
            label="Google GenAI Direct URL"
            value={form.shopaikeyGoogleGenaiDirectUrl}
            onChange={(event) =>
              updateField("shopaikeyGoogleGenaiDirectUrl", event.target.value)
            }
            disabled={loading || saving}
          />
        </div>

        <div className="mt-5 rounded-lg border border-panelBorder bg-white/[0.03] p-4">
          <div className="grid gap-3 md:grid-cols-[1fr_1fr_1.5fr_auto]">
            <label className="grid gap-2 text-sm text-textMuted">
              <span className="font-semibold uppercase tracking-[0.12em]">
                Provider
              </span>
              <select
                value={shopTest.provider}
                onChange={(event) =>
                  setShopTest((current) => ({
                    ...current,
                    provider: event.target.value,
                  }))
                }
                className="h-11 rounded-md border border-panelBorder bg-[#0a1228] px-3 text-sm text-textMain outline-none"
              >
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
                <option value="google_genai">Google GenAI</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm text-textMuted">
              <span className="font-semibold uppercase tracking-[0.12em]">
                Endpoint
              </span>
              <select
                value={shopTest.endpointMode}
                onChange={(event) =>
                  setShopTest((current) => ({
                    ...current,
                    endpointMode: event.target.value,
                  }))
                }
                className="h-11 rounded-md border border-panelBorder bg-[#0a1228] px-3 text-sm text-textMain outline-none"
              >
                <option value="api">API</option>
                <option value="direct">Direct</option>
              </select>
            </label>
            <Input
              id="shopaikey-test-model"
              label="Test Model ID"
              value={shopTest.modelId}
              onChange={(event) =>
                setShopTest((current) => ({
                  ...current,
                  modelId: event.target.value,
                }))
              }
              disabled={testingShopAIKey}
            />
            <Button
              type="button"
              variant="ghost"
              icon={<FlaskConical size={16} />}
              onClick={testShopAIKeyConnection}
              disabled={testingShopAIKey}
              className="self-end"
            >
              {testingShopAIKey ? "Testing" : "Test"}
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-heading text-lg font-bold uppercase tracking-[0.16em] text-textMain">
              Google
            </h3>
            <p className="mt-1 text-sm text-textMuted">
              {googleStatus?.connected ? "Connected" : "Disconnected"}
              {googleStatus?.driveReachable === false && googleStatus.error
                ? ` - ${googleStatus.error}`
                : ""}
            </p>
          </div>
          <span className="rounded-md border border-panelBorder bg-white/[0.04] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-textMuted">
            {googleStatus?.connected ? "Connected" : "Setup required"}
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            id="google-client-id"
            label="Client ID"
            value={form.googleClientId}
            onChange={(event) =>
              updateField("googleClientId", event.target.value)
            }
            disabled={loading || saving}
          />
          <Input
            id="google-client-secret"
            label="Client Secret"
            type="password"
            autoComplete="off"
            value={form.googleClientSecret}
            placeholder={
              secretState.googleClientSecretMasked || "Enter client secret"
            }
            hint={
              secretState.googleClientSecretConfigured
                ? "Leave blank to keep the saved secret."
                : "No secret saved yet."
            }
            onChange={(event) =>
              updateField("googleClientSecret", event.target.value)
            }
            disabled={loading || saving}
          />
          <Input
            id="google-redirect-uri"
            label="Redirect URI"
            value={form.googleRedirectUri}
            onChange={(event) =>
              updateField("googleRedirectUri", event.target.value)
            }
            disabled={loading || saving}
          />
          <Input
            id="google-drive-folder"
            label="Default Drive Folder ID"
            value={form.googleDefaultDriveFolderId}
            onChange={(event) =>
              updateField("googleDefaultDriveFolderId", event.target.value)
            }
            disabled={loading || saving}
          />
          <Input
            id="google-sheet-id"
            label="Default Sheet ID"
            value={form.googleDefaultSheetId}
            onChange={(event) =>
              updateField("googleDefaultSheetId", event.target.value)
            }
            disabled={loading || saving}
            className="md:col-span-2"
          />
        </div>

        <div className="mt-5 rounded-lg border border-panelBorder bg-white/[0.03] p-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              icon={<LinkIcon size={16} />}
              onClick={() => {
                router.push("/api/google/auth");
              }}
              disabled={loading || saving}
            >
              Connect Google
            </Button>
            <Button
              type="button"
              variant="ghost"
              icon={<RefreshCw size={16} />}
              onClick={testGoogleConnection}
              disabled={loading || saving || testingGoogle}
            >
              {testingGoogle ? "Testing" : "Test Google"}
            </Button>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
            <FilePicker
              id="google-test-upload"
              label="Drive upload test"
              file={uploadFile}
              placeholder="Choose image, video, or audio"
              actionLabel="Browse"
              onFileChange={setUploadFile}
              disabled={uploading}
            />
            <Button
              type="button"
              icon={<Upload size={16} />}
              onClick={uploadTestFile}
              disabled={uploading || !uploadFile}
              className="self-end"
            >
              {uploading ? "Uploading" : "Upload Test"}
            </Button>
          </div>
          {uploadResult ? (
            <a
              href={uploadResult}
              target="_blank"
              rel="noreferrer"
              className="mt-3 block break-all text-sm text-neonCyan hover:underline"
            >
              {uploadResult}
            </a>
          ) : null}
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          icon={<Save size={16} />}
          disabled={loading || saving}
        >
          {saving ? "Saving" : "Save Settings"}
        </Button>
        {message ? (
          <span className="text-sm text-neonCyan">{message}</span>
        ) : null}
        {error ? <span className="text-sm text-red-300">{error}</span> : null}
      </div>
    </form>
  );
}
