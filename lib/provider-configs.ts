import "server-only";

import { z } from "zod";

import { db } from "@/lib/db";
import {
  endpointModes,
  featureTypes,
  shopAIKeyProviders,
  type FeatureType,
  type ProviderConfigDto,
} from "@/lib/provider-config-types";
import { DEFAULT_SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL } from "@/lib/settings";

const optionalNumberSchema = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().optional(),
);

export const providerConfigInputSchema = z.object({
  featureType: z.enum(featureTypes),
  provider: z.enum(shopAIKeyProviders),
  endpointMode: z.enum(endpointModes),
  baseUrl: z.string().url().optional().or(z.literal("")),
  modelId: z.string().trim().optional().or(z.literal("")),
  displayName: z.string().trim().optional().or(z.literal("")),
  estimatedPrice: z.string().trim().optional().or(z.literal("")),
  pricePerImage: optionalNumberSchema.refine(
    (value) => value === undefined || value >= 0,
    "Price per image must be 0 or greater",
  ),
  priceCurrency: z.string().trim().optional().or(z.literal("")),
  priceUnit: z.string().trim().optional().or(z.literal("")),
  qualityLabel: z.string().trim().optional().or(z.literal("")),
  sortOrder: optionalNumberSchema.refine(
    (value) => value === undefined || Number.isInteger(value),
    "Sort order must be an integer",
  ),
  endpointPath: z.string().trim().optional().or(z.literal("")),
  endpoint: z.string().trim().optional().or(z.literal("")),
  requestTemplate: z.string().trim().optional().or(z.literal("")),
  responsePath: z.string().trim().optional().or(z.literal("")),
  enabled: z.boolean().default(true),
  isDefault: z.boolean().default(false),
});

export const providerConfigPatchSchema = providerConfigInputSchema.partial();

function serialize(config: {
  id: string;
  featureType: string;
  provider: string;
  endpointMode: string;
  baseUrl: string | null;
  modelId: string | null;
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
  createdAt: Date;
  updatedAt: Date;
}): ProviderConfigDto {
  return {
    ...config,
    modelId: config.modelId || "",
    createdAt: config.createdAt.toISOString(),
    updatedAt: config.updatedAt.toISOString(),
  };
}

function normalizeNullable(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function normalizeOptionalNumber(value: number | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export async function listProviderConfigs(featureType?: string) {
  const configs = await db.modelProviderConfig.findMany({
    where: featureType ? { featureType } : undefined,
    orderBy: [
      { featureType: "asc" },
      { isDefault: "desc" },
      { sortOrder: "asc" },
      { displayName: "asc" },
      { createdAt: "desc" },
    ],
  });

  return configs.map(serialize);
}

export async function getProviderConfig(id: string) {
  const config = await db.modelProviderConfig.findUnique({ where: { id } });
  return config ? serialize(config) : null;
}

export async function createProviderConfig(input: unknown) {
  const parsed = providerConfigInputSchema.parse(input);

  return db.$transaction(async (tx) => {
    if (parsed.isDefault) {
      await tx.modelProviderConfig.updateMany({
        where: { featureType: parsed.featureType },
        data: { isDefault: false },
      });
    }

    const config = await tx.modelProviderConfig.create({
      data: {
        featureType: parsed.featureType,
        provider: parsed.provider,
        endpointMode: parsed.endpointMode,
        baseUrl: normalizeNullable(parsed.baseUrl),
        modelId: parsed.modelId?.trim() || null,
        displayName: normalizeNullable(parsed.displayName),
        estimatedPrice: normalizeNullable(parsed.estimatedPrice),
        pricePerImage: normalizeOptionalNumber(parsed.pricePerImage),
        priceCurrency: normalizeNullable(parsed.priceCurrency),
        priceUnit: normalizeNullable(parsed.priceUnit),
        qualityLabel: normalizeNullable(parsed.qualityLabel),
        sortOrder: normalizeOptionalNumber(parsed.sortOrder),
        endpointPath: normalizeNullable(parsed.endpointPath),
        endpoint: normalizeNullable(parsed.endpoint),
        requestTemplate: normalizeNullable(parsed.requestTemplate),
        responsePath: normalizeNullable(parsed.responsePath),
        enabled: parsed.enabled,
        isDefault: parsed.isDefault,
      },
    });

    return serialize(config);
  });
}

export async function updateProviderConfig(id: string, input: unknown) {
  const parsed = providerConfigPatchSchema.parse(input);
  const existing = await db.modelProviderConfig.findUnique({ where: { id } });

  if (!existing) {
    return null;
  }

  const nextFeatureType =
    parsed.featureType ?? (existing.featureType as FeatureType);

  return db.$transaction(async (tx) => {
    if (parsed.isDefault) {
      await tx.modelProviderConfig.updateMany({
        where: { featureType: nextFeatureType, id: { not: id } },
        data: { isDefault: false },
      });
    }

    const config = await tx.modelProviderConfig.update({
      where: { id },
      data: {
        featureType: parsed.featureType,
        provider: parsed.provider,
        endpointMode: parsed.endpointMode,
        baseUrl:
          parsed.baseUrl === undefined
            ? undefined
            : normalizeNullable(parsed.baseUrl),
        modelId:
          parsed.modelId === undefined
            ? undefined
            : parsed.modelId.trim() || null,
        displayName:
          parsed.displayName === undefined
            ? undefined
            : normalizeNullable(parsed.displayName),
        estimatedPrice:
          parsed.estimatedPrice === undefined
            ? undefined
            : normalizeNullable(parsed.estimatedPrice),
        pricePerImage:
          parsed.pricePerImage === undefined
            ? undefined
            : normalizeOptionalNumber(parsed.pricePerImage),
        priceCurrency:
          parsed.priceCurrency === undefined
            ? undefined
            : normalizeNullable(parsed.priceCurrency),
        priceUnit:
          parsed.priceUnit === undefined
            ? undefined
            : normalizeNullable(parsed.priceUnit),
        qualityLabel:
          parsed.qualityLabel === undefined
            ? undefined
            : normalizeNullable(parsed.qualityLabel),
        sortOrder:
          parsed.sortOrder === undefined
            ? undefined
            : normalizeOptionalNumber(parsed.sortOrder),
        endpointPath:
          parsed.endpointPath === undefined
            ? undefined
            : normalizeNullable(parsed.endpointPath),
        endpoint:
          parsed.endpoint === undefined
            ? undefined
            : normalizeNullable(parsed.endpoint),
        requestTemplate:
          parsed.requestTemplate === undefined
            ? undefined
            : normalizeNullable(parsed.requestTemplate),
        responsePath:
          parsed.responsePath === undefined
            ? undefined
            : normalizeNullable(parsed.responsePath),
        enabled: parsed.enabled,
        isDefault: parsed.isDefault,
      },
    });

    return serialize(config);
  });
}

export async function deleteProviderConfig(id: string) {
  const existing = await db.modelProviderConfig.findUnique({ where: { id } });

  if (!existing) {
    return null;
  }

  await db.modelProviderConfig.delete({ where: { id } });
  return serialize(existing);
}

export async function getDefaultProviderConfig(featureType: FeatureType) {
  const config =
    (await db.modelProviderConfig.findFirst({
      where: { featureType, enabled: true, isDefault: true },
      orderBy: { updatedAt: "desc" },
    })) ??
    (await db.modelProviderConfig.findFirst({
      where: { featureType, enabled: true },
      orderBy: { updatedAt: "desc" },
    }));

  if (!config) {
    return null;
  }

  return serialize(config);
}

export function toProviderPublicInfo(config: ProviderConfigDto) {
  return {
    provider: config.provider,
    modelId: config.modelId,
    endpointMode: config.endpointMode,
    displayName: config.displayName,
    estimatedPrice: config.estimatedPrice,
  };
}

async function ensureSeedConfig(input: {
  featureType: FeatureType;
  provider: "openai" | "anthropic" | "google_genai";
  endpointMode: "api" | "direct";
  baseUrl: string;
  modelId: string;
  displayName: string;
  estimatedPrice: string;
  qualityLabel: string;
  sortOrder: number;
  isDefault: boolean;
}) {
  return db.$transaction(async (tx) => {
    const existing = await tx.modelProviderConfig.findFirst({
      where: {
        featureType: input.featureType,
        modelId: input.modelId,
      },
    });

    if (existing) {
      return existing;
    }

    const existingDefault = input.isDefault
      ? await tx.modelProviderConfig.findFirst({
          where: {
            featureType: input.featureType,
            isDefault: true,
          },
        })
      : null;

    return tx.modelProviderConfig.create({
      data: {
        featureType: input.featureType,
        provider: input.provider,
        endpointMode: input.endpointMode,
        baseUrl: input.baseUrl,
        modelId: input.modelId,
        displayName: input.displayName,
        estimatedPrice: input.estimatedPrice,
        qualityLabel: input.qualityLabel,
        sortOrder: input.sortOrder,
        endpointPath: null,
        enabled: true,
        isDefault: input.isDefault && !existingDefault,
      },
    });
  });
}

export async function ensureDefaultTryOnProviderConfig() {
  const config = await ensureSeedConfig({
    featureType: "try_on",
    provider: "google_genai",
    endpointMode: "direct",
    baseUrl: DEFAULT_SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL,
    modelId: "gemini-2.5-flash-image",
    displayName: "Gemini 2.5 Flash Image",
    estimatedPrice: "~$0.15 / image",
    qualityLabel: "cheap",
    sortOrder: 10,
    isDefault: true,
  });

  return serialize(config);
}

export async function ensureDefaultModelGenerationProviderConfigs() {
  await ensureSeedConfig({
    featureType: "model_generation",
    provider: "google_genai",
    endpointMode: "direct",
    baseUrl: DEFAULT_SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL,
    modelId: "gemini-2.5-flash-image",
    displayName: "Gemini 2.5 Flash Image",
    estimatedPrice: "~$0.15 / image",
    qualityLabel: "cheap",
    sortOrder: 10,
    isDefault: true,
  });
  await ensureSeedConfig({
    featureType: "model_generation",
    provider: "google_genai",
    endpointMode: "direct",
    baseUrl: DEFAULT_SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL,
    modelId: "gemini-3-pro-image-preview",
    displayName: "Gemini 3 Pro Image Preview",
    estimatedPrice: "~$0.525 / image",
    qualityLabel: "high quality",
    sortOrder: 20,
    isDefault: false,
  });

  return listProviderConfigs("model_generation");
}
