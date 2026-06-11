import { NextResponse } from "next/server";
import { z } from "zod";

import { generateImage, ProviderError } from "@/lib/shopaikey";

const imageSchema = z.object({
  prompt: z.string().trim().min(1, "Prompt is required"),
  configId: z.string().optional(),
  providerConfigId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const input = imageSchema.parse(await request.json());
    const result = await generateImage(input);

    if (!result.url && !result.base64) {
      return NextResponse.json(
        {
          ok: false,
          error: "Image response did not include URL or base64 data",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      data: {
        url: result.url,
        base64: result.base64,
        mimeType: result.mimeType,
        provider: result.providerInfo,
        raw: result.raw,
      },
    });
  } catch (error) {
    const status = error instanceof ProviderError ? error.status || 500 : 400;

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Unable to generate image",
        debug: error instanceof ProviderError ? error.raw : undefined,
      },
      { status },
    );
  }
}
