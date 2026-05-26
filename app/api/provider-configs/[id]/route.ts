import { NextResponse } from "next/server";
import { ZodError } from "zod";

import {
  deleteProviderConfig,
  updateProviderConfig,
} from "@/lib/provider-configs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const config = await updateProviderConfig(id, await request.json());

    if (!config) {
      return errorResponse("Provider config not found", 404);
    }

    return NextResponse.json({ ok: true, data: config });
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(
        error.issues[0]?.message || "Invalid provider config",
      );
    }

    return errorResponse(
      error instanceof Error
        ? error.message
        : "Unable to update provider config",
      500,
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const deleted = await deleteProviderConfig(id);

    if (!deleted) {
      return errorResponse("Provider config not found", 404);
    }

    return NextResponse.json({ ok: true, data: deleted });
  } catch {
    return errorResponse("Unable to delete provider config", 500);
  }
}
