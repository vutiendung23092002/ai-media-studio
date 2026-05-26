import { NextResponse } from "next/server";

import { GoogleIntegrationError } from "@/lib/google-auth";
import { ensureSheetHeaders } from "@/lib/google-sheets";

export async function POST() {
  try {
    const result = await ensureSheetHeaders();

    return NextResponse.json({ ok: true, data: result });
  } catch (error) {
    const status = error instanceof GoogleIntegrationError ? error.status : 500;

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to ensure sheet headers",
      },
      { status },
    );
  }
}
