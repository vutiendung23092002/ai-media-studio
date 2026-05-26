import { NextResponse } from "next/server";

import { deleteModelProfile, getModelProfile } from "@/lib/model-profiles";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const model = await getModelProfile(id);

    if (!model) {
      return errorResponse("Model profile not found", 404);
    }

    return NextResponse.json({ ok: true, data: model });
  } catch {
    return errorResponse("Unable to load model profile", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const deleted = await deleteModelProfile(id);

    if (!deleted) {
      return errorResponse("Model profile not found", 404);
    }

    return NextResponse.json({ ok: true, data: deleted });
  } catch {
    return errorResponse("Unable to delete model profile", 500);
  }
}
