"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ProviderConfigDto } from "@/lib/provider-config-types";

type ApiResponse<T> = { ok: boolean; data?: T; error?: string };

export function ContentGeneratorClient() {
  const [configs, setConfigs] = useState<ProviderConfigDto[]>([]);
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState("facebook");
  const [tone, setTone] = useState("tự nhiên, bán hàng mềm");
  const [configId, setConfigId] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    queueMicrotask(async () => {
      const res = await fetch("/api/provider-configs?featureType=content");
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

  async function generate() {
    setLoading(true);
    setError("");
    setContent("");

    try {
      const res = await fetch("/api/shopaikey/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          platform,
          tone,
          configId: configId || undefined,
        }),
      });
      const json = (await res.json()) as ApiResponse<{ content: string }>;

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to generate content");
      }

      setContent(json.data.content);
    } catch (generateError) {
      setError(
        generateError instanceof Error
          ? generateError.message
          : "Unable to generate content",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
      <Card>
        <div className="grid gap-4">
          <Input
            label="Topic"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            placeholder="Áo khoác nữ mùa đông"
          />
          <Select
            label="Platform"
            value={platform}
            onChange={(event) => setPlatform(event.target.value)}
          >
            <option value="facebook">Facebook</option>
            <option value="tiktok">TikTok</option>
            <option value="youtube">YouTube</option>
          </Select>
          <Input
            label="Tone"
            value={tone}
            onChange={(event) => setTone(event.target.value)}
          />
          <Select
            label="Provider Config"
            value={configId}
            onChange={(event) => setConfigId(event.target.value)}
          >
            <option value="">Use default content config</option>
            {configs.map((config) => (
              <option key={config.id} value={config.id}>
                {config.modelId} ({config.provider}/{config.endpointMode})
              </option>
            ))}
          </Select>
          <Button
            type="button"
            icon={<Sparkles size={16} />}
            onClick={generate}
            disabled={loading || !topic.trim()}
          >
            {loading ? "Generating" : "Generate"}
          </Button>
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
        </div>
      </Card>
      <Card>
        <Textarea
          label="Preview"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          className="min-h-[420px]"
        />
      </Card>
    </div>
  );
}
