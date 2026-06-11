import { NextResponse } from "next/server";
import { ZodError } from "zod";

import {
  createAiPlaceholderModelProfile,
  createUploadedModelProfile,
  listModelProfiles,
} from "@/lib/model-profiles";
import { ProviderError } from "@/lib/shopaikey";

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

function validationMessage(error: ZodError) {
  return error.issues[0]?.message || "Invalid model profile payload";
}

export async function GET() {
  try {
    const models = await listModelProfiles();

    return NextResponse.json({ ok: true, data: models });
  } catch {
    return errorResponse("Unable to load model profiles", 500);
  }
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const source = String(formData.get("source") || "uploaded");

      if (source !== "uploaded") {
        return errorResponse(
          "Multipart model creation only supports uploaded source",
        );
      }

      const model = await createUploadedModelProfile(formData);

      return NextResponse.json({ ok: true, data: model }, { status: 201 });
    }

    if (contentType.includes("application/json")) {
      const body = await request.json();

      if (body?.source !== "ai_generated") {
        return errorResponse(
          "JSON model creation only supports ai_generated source",
        );
      }

      const model = await createAiPlaceholderModelProfile(body);

      return NextResponse.json({ ok: true, data: model }, { status: 201 });
    }

    return errorResponse("Unsupported content type", 415);
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(validationMessage(error));
    }

    if (error instanceof Error) {
      return NextResponse.json(
        {
          ok: false,
          error: error.message,
          debug: error instanceof ProviderError ? error.raw : undefined,
        },
        { status: error instanceof ProviderError ? error.status || 500 : 400 },
      );
    }

    return errorResponse("Unable to create model profile", 500);
  }
}
