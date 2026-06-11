import "server-only";

import type {
  FeatureType,
  ProviderConfigPublicInfo,
  ProviderConfigDto,
  ShopAIKeyEndpointMode,
  ShopAIKeyProvider,
} from "@/lib/provider-config-types";
import {
  getDefaultProviderConfig,
  getProviderConfig,
  toProviderPublicInfo,
} from "@/lib/provider-configs";
import type { ModelProfileDto } from "@/lib/model-types";
import { getServerSettings, settingKeys } from "@/lib/settings";

export type GeneratedResult = {
  type: "text" | "image" | "video" | "audio";
  url?: string;
  base64?: string;
  text?: string;
  mimeType?: string;
  providerInfo?: ProviderConfigPublicInfo;
  raw: unknown;
};

export type GenerateModelImageInput = {
  name: string;
  gender?: string;
  heightCm?: number;
  weightKg?: number;
  bodyShape?: string;
  prompt: string;
  note?: string;
  configId?: string;
};

export type GenerateModelImageResult = {
  imageUrl: string;
  prompt: string;
  raw: {
    provider: "phase_2_placeholder" | "shopaikey";
    input: GenerateModelImageInput;
  };
  providerInfo?: ProviderConfigPublicInfo;
};

export class ProviderError extends Error {
  constructor(
    message: string,
    public status?: number,
    public raw?: unknown,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

type CallInput = {
  config: ProviderConfigDto;
  payload: Record<string, unknown>;
  expectedType: GeneratedResult["type"];
  timeoutMs?: number;
};

type SafeProviderDebug = {
  featureType: string;
  provider: string;
  endpointMode: string;
  baseUrl: string;
  endpointPath: string;
  finalUrl: string;
  modelId: string;
  responseStatus?: number;
  responseBody?: unknown;
  message: string;
};

const REQUEST_TIMEOUT_MS = 60_000;
const HEAVY_IMAGE_TIMEOUT_MS = 180_000;

function joinUrl(baseUrl: string, endpoint?: string | null) {
  if (!endpoint) {
    return baseUrl;
  }

  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }

  return `${baseUrl.replace(/\/+$/, "")}/${endpoint.replace(/^\/+/, "")}`;
}

function getByPath(source: unknown, path?: string | null): unknown {
  if (!path) {
    return undefined;
  }

  return path
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter(Boolean)
    .reduce<unknown>((current, key) => {
      if (current && typeof current === "object" && key in current) {
        return (current as Record<string, unknown>)[key];
      }

      return undefined;
    }, source);
}

function renderTemplateValue(
  value: JsonValue,
  variables: Record<string, unknown>,
): unknown {
  if (typeof value === "string") {
    return value.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (_match, key) => {
      const replacement = getByPath(variables, key);
      return replacement === undefined || replacement === null
        ? ""
        : String(replacement);
    });
  }

  if (Array.isArray(value)) {
    return value.map((item) => renderTemplateValue(item, variables));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        renderTemplateValue(item, variables),
      ]),
    );
  }

  return value;
}

function parseJsonTemplate(
  template: string | null,
  variables: Record<string, unknown>,
) {
  if (!template) {
    return null;
  }

  try {
    return renderTemplateValue(JSON.parse(template) as JsonValue, variables);
  } catch (error) {
    throw new ProviderError(
      error instanceof Error
        ? `Invalid requestTemplate JSON: ${error.message}`
        : "Invalid requestTemplate JSON",
    );
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function dataUrlToBlob(dataUrl: string, fallbackMimeType: string) {
  const match = dataUrl.match(/^data:([^;,]+)?(;base64)?,(.*)$/);
  const mimeType = match?.[1] || fallbackMimeType;
  const payload = match?.[3] || dataUrl;
  const buffer = Buffer.from(payload, match ? "base64" : "base64");

  return new Blob([buffer], { type: mimeType });
}

function buildMultipartBody(spec: Record<string, unknown>) {
  const formData = new FormData();
  const fields = isRecord(spec.fields) ? spec.fields : {};
  const files = Array.isArray(spec.files) ? spec.files : [];

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  files.forEach((item) => {
    if (!isRecord(item)) return;

    const field = String(item.field || item.name || "");
    const dataUrl = typeof item.dataUrl === "string" ? item.dataUrl : "";

    if (!field || !dataUrl) return;

    const mimeType =
      typeof item.mimeType === "string" ? item.mimeType : "image/png";
    const filename =
      typeof item.filename === "string" ? item.filename : `${field}.png`;

    formData.append(field, dataUrlToBlob(dataUrl, mimeType), filename);
  });

  return formData;
}

function normalizeExtractedResult(
  raw: unknown,
  expectedType: GeneratedResult["type"],
  responsePath?: string | null,
): GeneratedResult {
  const configured = getByPath(raw, responsePath);
  const candidates = [
    configured,
    getByPath(raw, "output_text"),
    getByPath(raw, "choices[0].message.content"),
    getByPath(raw, "choices[0].text"),
    getByPath(raw, "data[0].url"),
    getByPath(raw, "data[0].b64_json"),
    getByPath(raw, "output[0]"),
    getByPath(raw, "output.image_url"),
    getByPath(raw, "image_url"),
    getByPath(raw, "url"),
    getByPath(raw, "video_url"),
    getByPath(raw, "audio_url"),
    getByPath(raw, "b64_json"),
    getByPath(raw, "base64"),
  ].filter((value) => value !== undefined && value !== null);

  const first = candidates[0];
  const result: GeneratedResult = { type: expectedType, raw };

  if (typeof first === "string") {
    if (expectedType === "text") {
      result.text = first;
    } else if (first.startsWith("data:") || /^[A-Za-z0-9+/=]+$/.test(first)) {
      result.base64 = first;
    } else {
      result.url = first;
    }

    return result;
  }

  if (first && typeof first === "object") {
    const object = first as Record<string, unknown>;
    const text = object.text ?? object.content;
    const url =
      object.url ?? object.image_url ?? object.video_url ?? object.audio_url;
    const base64 = object.base64 ?? object.b64_json;

    if (typeof text === "string") result.text = text;
    if (typeof url === "string") result.url = url;
    if (typeof base64 === "string") result.base64 = base64;
    if (typeof object.mimeType === "string") result.mimeType = object.mimeType;

    if (result.text || result.url || result.base64) {
      return result;
    }
  }

  throw new ProviderError("Unable to parse ShopAIKey response", 502, raw);
}

function defaultEndpointForFeature(featureType: FeatureType) {
  if (featureType === "image") return "/images/generations";
  if (featureType === "try_on") return "/images/generations";
  if (featureType === "model_generation") return "/images/generations";
  if (featureType === "content") return "/chat/completions";
  if (featureType === "tts") return "/audio/speech";
  return "";
}

function defaultEndpointForConfig(config: ProviderConfigDto) {
  if (config.provider === "google_genai") {
    return "";
  }

  return defaultEndpointForFeature(config.featureType as FeatureType);
}

function normalizeProviderBaseUrl(provider: string, baseUrl: string) {
  if (provider === "google_genai" || provider === "anthropic") {
    return baseUrl.replace(/\/v1\/?$/i, "");
  }

  return baseUrl;
}

function safeDebug(input: {
  config: ProviderConfigDto;
  baseUrl: string;
  endpointPath: string;
  finalUrl: string;
  message: string;
  responseStatus?: number;
  responseBody?: unknown;
}): SafeProviderDebug {
  return {
    featureType: input.config.featureType,
    provider: input.config.provider,
    endpointMode: input.config.endpointMode,
    baseUrl: input.baseUrl,
    endpointPath: input.endpointPath,
    finalUrl: input.finalUrl,
    modelId: input.config.modelId,
    responseStatus: input.responseStatus,
    responseBody: input.responseBody,
    message: input.message,
  };
}

function defaultPayloadForFeature(
  featureType: FeatureType,
  config: ProviderConfigDto,
  payload: Record<string, unknown>,
) {
  if (featureType === "content") {
    return {
      model: config.modelId,
      messages: [
        {
          role: "system",
          content: "Bạn là chuyên gia viết content bán hàng bằng tiếng Việt.",
        },
        { role: "user", content: String(payload.prompt || "") },
      ],
      temperature: 0.7,
    };
  }

  if (featureType === "image" || featureType === "model_generation") {
    return {
      model: config.modelId,
      prompt: String(payload.prompt || ""),
      n: 1,
      size: "1792x1024",
    };
  }

  if (featureType === "try_on") {
    return {
      model: config.modelId,
      prompt: String(payload.prompt || ""),
      aspect_ratio: payload.aspectRatio || "16:9",
      model_image: payload.modelImageDataUrl,
      product_image: payload.productImageDataUrl,
      background_image: payload.backgroundImageDataUrl,
      metadata: payload.modelMetadata,
    };
  }

  return {
    model: config.modelId,
    ...payload,
  };
}

export async function getShopAIKeyApiKey() {
  const settings = await getServerSettings();
  const apiKey = settings.shopaikeyApiKey;

  if (!apiKey) {
    throw new ProviderError("Missing ShopAIKey API key", 401);
  }

  return apiKey;
}

export async function getShopAIKeyEndpoint(
  provider: ShopAIKeyProvider,
  endpointMode: ShopAIKeyEndpointMode,
) {
  const settings = await getServerSettings();
  const map: Record<string, string | undefined> = {
    [settingKeys.shopaikeyOpenaiApiUrl]: settings.shopaikeyOpenaiApiUrl,
    [settingKeys.shopaikeyOpenaiDirectUrl]: settings.shopaikeyOpenaiDirectUrl,
    [settingKeys.shopaikeyAnthropicApiUrl]: settings.shopaikeyAnthropicApiUrl,
    [settingKeys.shopaikeyAnthropicDirectUrl]:
      settings.shopaikeyAnthropicDirectUrl,
    [settingKeys.shopaikeyGoogleGenaiApiUrl]:
      settings.shopaikeyGoogleGenaiApiUrl,
    [settingKeys.shopaikeyGoogleGenaiDirectUrl]:
      settings.shopaikeyGoogleGenaiDirectUrl,
  };
  const key = `shopaikey.${provider}.${endpointMode}Url`;
  const endpoint = map[key];

  if (!endpoint) {
    throw new ProviderError(
      `Missing ShopAIKey endpoint for ${provider}/${endpointMode}`,
    );
  }

  return endpoint;
}

export { getDefaultProviderConfig };

export async function callShopAIKey({
  config,
  payload,
  expectedType,
  timeoutMs,
}: CallInput): Promise<GeneratedResult> {
  if (!config.enabled) {
    throw new ProviderError("Provider config is disabled");
  }

  if (!config.modelId) {
    throw new ProviderError("Provider config modelId is required");
  }

  const apiKey = await getShopAIKeyApiKey();
  const configuredBaseUrl =
    config.baseUrl ||
    (await getShopAIKeyEndpoint(
      config.provider as ShopAIKeyProvider,
      config.endpointMode as ShopAIKeyEndpointMode,
    ));
  const baseUrl = normalizeProviderBaseUrl(config.provider, configuredBaseUrl);
  const endpointPath =
    config.endpointPath ?? config.endpoint ?? defaultEndpointForConfig(config);
  const finalUrl = joinUrl(baseUrl, endpointPath);

  if (config.provider === "google_genai" && !config.requestTemplate) {
    throw new ProviderError(
      "Google GenAI config requires requestTemplate or endpointPath/body mapping. Please configure it in Settings.",
      400,
      safeDebug({
        config,
        baseUrl,
        endpointPath,
        finalUrl,
        message:
          "Google GenAI config requires requestTemplate or endpointPath/body mapping. Please configure it in Settings.",
      }),
    );
  }

  const requestBody =
    parseJsonTemplate(config.requestTemplate, {
      ...payload,
      modelId: config.modelId,
      aspectRatio: payload.aspectRatio || "1:1",
      size: payload.size || "1024x1024",
      inputImageBase64: payload.inputImageBase64 || "",
    }) ??
    defaultPayloadForFeature(
      config.featureType as FeatureType,
      config,
      payload,
    );
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    timeoutMs ?? REQUEST_TIMEOUT_MS,
  );

  try {
    const multipart =
      isRecord(requestBody) && requestBody.__multipart === true
        ? buildMultipartBody(requestBody)
        : null;
    const res = await fetch(finalUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        ...(multipart ? {} : { "Content-Type": "application/json" }),
      },
      body: multipart ?? JSON.stringify(requestBody),
      signal: controller.signal,
    });
    const text = await res.text();
    let raw: unknown = {};

    try {
      raw = text ? JSON.parse(text) : {};
    } catch {
      raw = text;
    }

    if (!res.ok) {
      const message =
        getByPath(raw, "error.message") ||
        getByPath(raw, "message") ||
        `ShopAIKey request failed with status ${res.status}`;
      throw new ProviderError(
        String(message),
        res.status,
        safeDebug({
          config,
          baseUrl,
          endpointPath,
          finalUrl,
          responseStatus: res.status,
          responseBody: raw,
          message: String(message),
        }),
      );
    }

    let normalized: GeneratedResult;

    try {
      normalized = normalizeExtractedResult(
        raw,
        expectedType,
        config.responsePath,
      );
    } catch (parseError) {
      const message =
        parseError instanceof Error
          ? parseError.message
          : "Unable to parse ShopAIKey response";

      throw new ProviderError(
        message,
        parseError instanceof ProviderError ? parseError.status : 502,
        safeDebug({
          config,
          baseUrl,
          endpointPath,
          finalUrl,
          responseStatus: res.status,
          responseBody: raw,
          message,
        }),
      );
    }
    normalized.providerInfo = toProviderPublicInfo(config);

    return normalized;
  } catch (error) {
    if (error instanceof ProviderError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ProviderError("ShopAIKey request timed out", 408);
    }

    const message =
      error instanceof Error ? error.message : "ShopAIKey request failed";

    throw new ProviderError(
      message,
      500,
      safeDebug({
        config,
        baseUrl,
        endpointPath,
        finalUrl,
        message,
      }),
    );
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateFashionTryOn(input: {
  model: ModelProfileDto;
  modelImageDataUrl: string;
  modelImageMimeType: string;
  productImageDataUrl: string;
  productImageMimeType: string;
  backgroundImageDataUrl?: string;
  backgroundImageMimeType?: string;
  prompt: string;
  promptPreset?: string;
  aspectRatio?: string;
  configId?: string;
}) {
  const config = input.configId
    ? await getProviderConfig(input.configId)
    : ((await getDefaultProviderConfig("try_on")) ??
      (await getDefaultProviderConfig("image")));

  if (!config) {
    throw new ProviderError(
      input.configId
        ? "Selected provider config was not found"
        : "No provider config found for try_on or image. Add a try_on config in Settings.",
      404,
    );
  }

  if (!config.modelId) {
    throw new ProviderError(
      "Provider config modelId is required. Open Settings and fill the try_on model ID.",
      400,
    );
  }

  return callShopAIKey({
    config: {
      ...config,
      endpointMode: config.endpointMode || "direct",
    },
    payload: {
      prompt: input.prompt,
      promptPreset: input.promptPreset,
      aspectRatio: input.aspectRatio || "16:9",
      modelImageUrl: input.model.imageUrl,
      modelImageDataUrl: input.modelImageDataUrl,
      modelImageMimeType: input.modelImageMimeType,
      productImageDataUrl: input.productImageDataUrl,
      productImageMimeType: input.productImageMimeType,
      backgroundImageDataUrl: input.backgroundImageDataUrl || "",
      backgroundImageMimeType: input.backgroundImageMimeType || "",
      modelMetadata: {
        id: input.model.id,
        name: input.model.name,
        source: input.model.source,
        gender: input.model.gender,
        heightCm: input.model.heightCm,
        weightKg: input.model.weightKg,
        bodyShape: input.model.bodyShape,
        note: input.model.note,
      },
    },
    expectedType: "image",
    timeoutMs: HEAVY_IMAGE_TIMEOUT_MS,
  });
}

export function buildContentPrompt(input: {
  topic: string;
  platform: string;
  tone: string;
}) {
  return `Viết caption bán hàng/social bằng tiếng Việt cho ${input.platform}.
Chủ đề/sản phẩm: ${input.topic}.
Phong cách: ${input.tone}.

Yêu cầu:
- Có hook mở đầu mạnh.
- Nội dung tự nhiên, dễ đọc, không phóng đại quá mức.
- Có CTA rõ ràng.
- Có hashtag phù hợp với nền tảng ${input.platform}.
- Nếu là YouTube, gợi ý cả title ngắn và description ngắn.`;
}

export async function generateContent(input: {
  topic: string;
  platform: string;
  tone: string;
  configId?: string;
}) {
  const config = input.configId
    ? await getProviderConfig(input.configId)
    : await getDefaultProviderConfig("content");

  if (!config) {
    throw new ProviderError("No provider config found for content", 404);
  }

  const result = await callShopAIKey({
    config,
    payload: { prompt: buildContentPrompt(input), ...input },
    expectedType: "text",
  });

  if (!result.text) {
    throw new ProviderError(
      "ShopAIKey response did not include content text",
      502,
      result.raw,
    );
  }

  return result.text;
}

export async function generateImage(input: {
  prompt: string;
  configId?: string;
  providerConfigId?: string;
}) {
  const selectedConfigId = input.providerConfigId || input.configId;
  const config = selectedConfigId
    ? await getProviderConfig(selectedConfigId)
    : await getDefaultProviderConfig("image");

  if (!config) {
    throw new ProviderError(
      selectedConfigId
        ? "Selected provider config was not found"
        : "No provider config found for image",
      404,
    );
  }

  return callShopAIKey({
    config,
    payload: { prompt: input.prompt },
    expectedType: "image",
  });
}

export async function generateTTS(input: { text: string; configId?: string }) {
  const config = input.configId
    ? await getProviderConfig(input.configId)
    : await getDefaultProviderConfig("tts");

  if (!config) {
    throw new ProviderError("No provider config found for tts", 404);
  }

  return callShopAIKey({
    config,
    payload: { text: input.text },
    expectedType: "audio",
  });
}

export async function generateVideo(input: {
  prompt: string;
  configId?: string;
}) {
  const config = input.configId
    ? await getProviderConfig(input.configId)
    : await getDefaultProviderConfig("video");

  if (!config) {
    throw new ProviderError("No provider config found for video", 404);
  }

  return callShopAIKey({
    config,
    payload: { prompt: input.prompt },
    expectedType: "video",
  });
}

export async function generateModelImage(
  input: GenerateModelImageInput,
): Promise<GenerateModelImageResult> {
  const config = input.configId
    ? await getProviderConfig(input.configId)
    : await getDefaultProviderConfig("model_generation");

  if (!config) {
    throw new ProviderError(
      input.configId
        ? "Selected provider config was not found"
        : "No provider config found for model_generation",
      404,
    );
  }

  const result = await callShopAIKey({
    config,
    payload: { ...input },
    expectedType: "image",
    timeoutMs: HEAVY_IMAGE_TIMEOUT_MS,
  });
  const imageUrl = result.url || result.base64;

  if (!imageUrl) {
    throw new ProviderError(
      "Model generation response did not include image data",
      502,
      result.raw,
    );
  }

  return {
    imageUrl,
    prompt: input.prompt,
    raw: {
      provider: "shopaikey",
      input,
    },
    providerInfo: result.providerInfo,
  };
}
