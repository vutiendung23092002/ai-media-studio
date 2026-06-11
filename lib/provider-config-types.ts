export const featureTypes = [
  "content",
  "image",
  "video",
  "tts",
  "try_on",
  "model_generation",
] as const;

export const shopAIKeyProviders = [
  "openai",
  "anthropic",
  "google_genai",
] as const;
export const endpointModes = ["api", "direct"] as const;

export type FeatureType = (typeof featureTypes)[number];
export type ShopAIKeyProvider = (typeof shopAIKeyProviders)[number];
export type ShopAIKeyEndpointMode = (typeof endpointModes)[number];

export type ProviderConfigDto = {
  id: string;
  featureType: string;
  provider: string;
  endpointMode: string;
  baseUrl: string | null;
  modelId: string;
  displayName: string | null;
  estimatedPrice: string | null;
  pricePerImage: number | null;
  priceCurrency: string | null;
  priceUnit: string | null;
  qualityLabel: string | null;
  sortOrder: number | null;
  endpointPath: string | null;
  endpoint: string | null;
  requestTemplate: string | null;
  responsePath: string | null;
  enabled: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProviderConfigPublicInfo = {
  provider: string;
  modelId: string;
  endpointMode: string;
  displayName: string | null;
  estimatedPrice: string | null;
};
