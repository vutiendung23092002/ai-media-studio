import { NextResponse } from "next/server";
import { z } from "zod";

import { generateModelImage, ProviderError } from "@/lib/shopaikey";

const modelGenerationSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  gender: z.string().optional(),
  heightCm: z.coerce.number().int().positive().optional(),
  weightKg: z.coerce.number().int().positive().optional(),
  bodyShape: z.string().optional(),
  prompt: z.string().trim().min(1, "Prompt is required"),
  note: z.string().optional(),
  providerConfigId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const input = modelGenerationSchema.parse(await request.json());
    const result = await generateModelImage({
      ...input,
      configId: input.providerConfigId,
    });

    return NextResponse.json({
      ok: true,
      data: {
        imageUrl: result.imageUrl,
        prompt: result.prompt,
        provider: result.providerInfo,
      },
    });
  } catch (error) {
    const status = error instanceof ProviderError ? error.status || 500 : 400;

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to generate model image",
        debug: error instanceof ProviderError ? error.raw : undefined,
      },
      { status },
    );
  }
}
