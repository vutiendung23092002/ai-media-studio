import { NextResponse } from "next/server";
import { z } from "zod";

import { callShopAIKey, ProviderError } from "@/lib/shopaikey";

const testSchema = z.object({
  provider: z.enum(["openai", "anthropic", "google_genai"]).default("openai"),
  endpointMode: z.enum(["api", "direct"]).default("api"),
  modelId: z.string().trim().min(1, "Model ID is required"),
  baseUrl: z.string().url().optional().or(z.literal("")),
});

export async function POST(request: Request) {
  try {
    const input = testSchema.parse(await request.json());
    const result = await callShopAIKey({
      config: {
        id: "test",
        featureType: "content",
        provider: input.provider,
        endpointMode: input.endpointMode,
        baseUrl: input.baseUrl || null,
        modelId: input.modelId,
        displayName: null,
        estimatedPrice: null,
        pricePerImage: null,
        priceCurrency: null,
        priceUnit: null,
        qualityLabel: null,
        sortOrder: null,
        endpointPath: null,
        endpoint: null,
        requestTemplate: null,
        responsePath: null,
        enabled: true,
        isDefault: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      payload: { prompt: "Reply with OK only." },
      expectedType: "text",
    });

    return NextResponse.json({
      ok: true,
      data: { success: true, text: result.text || "" },
    });
  } catch (error) {
    const status = error instanceof ProviderError ? error.status || 500 : 400;

    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "ShopAIKey test failed",
        debug: error instanceof ProviderError ? error.raw : undefined,
      },
      { status },
    );
  }
}
