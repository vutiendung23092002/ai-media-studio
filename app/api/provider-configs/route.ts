import { NextResponse } from "next/server";
import { ZodError } from "zod";

import {
  createProviderConfig,
  ensureDefaultModelGenerationProviderConfigs,
  ensureDefaultTryOnProviderConfig,
  listProviderConfigs,
} from "@/lib/provider-configs";

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const featureType = url.searchParams.get("featureType") || undefined;

    if (featureType === "try_on") {
      await ensureDefaultTryOnProviderConfig();
    }

    if (featureType === "model_generation") {
      await ensureDefaultModelGenerationProviderConfigs();
    }

    if (!featureType) {
      await ensureDefaultModelGenerationProviderConfigs();
    }

    const configs = await listProviderConfigs(featureType);
    return NextResponse.json({ ok: true, data: configs });
  } catch {
    return errorResponse("Unable to load provider configs", 500);
  }
}

export async function POST(request: Request) {
  try {
    const config = await createProviderConfig(await request.json());
    return NextResponse.json({ ok: true, data: config }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(
        error.issues[0]?.message || "Invalid provider config",
      );
    }

    return errorResponse(
      error instanceof Error
        ? error.message
        : "Unable to create provider config",
      500,
    );
  }
}
