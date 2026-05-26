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
import { DEFAULT_SHOPAIKEY_OPENAI_DIRECT_URL } from "@/lib/settings";

export const providerConfigInputSchema = z.object({
  featureType: z.enum(featureTypes),
  provider: z.enum(shopAIKeyProviders),
  endpointMode: z.enum(endpointModes),
  baseUrl: z.string().url().optional().or(z.literal("")),
  modelId: z.string().trim().optional().or(z.literal("")),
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

export async function listProviderConfigs(featureType?: string) {
  const configs = await db.modelProviderConfig.findMany({
    where: featureType ? { featureType } : undefined,
    orderBy: [
      { featureType: "asc" },
      { isDefault: "desc" },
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

export async function ensureDefaultTryOnProviderConfig() {
  const existing = await db.modelProviderConfig.findFirst({
    where: { featureType: "try_on", isDefault: true },
    orderBy: { updatedAt: "desc" },
  });

  if (existing) {
    return serialize(existing);
  }

  const fallback = await db.modelProviderConfig.findFirst({
    where: { featureType: "try_on" },
    orderBy: { updatedAt: "desc" },
  });

  if (fallback) {
    const updated = await db.modelProviderConfig.update({
      where: { id: fallback.id },
      data: { isDefault: true, endpointMode: "direct" },
    });

    return serialize(updated);
  }

  const created = await db.modelProviderConfig.create({
    data: {
      featureType: "try_on",
      provider: "openai",
      endpointMode: "direct",
      baseUrl: DEFAULT_SHOPAIKEY_OPENAI_DIRECT_URL,
      modelId: null,
      endpoint: "/images/generations",
      enabled: true,
      isDefault: true,
    },
  });

  return serialize(created);
}
