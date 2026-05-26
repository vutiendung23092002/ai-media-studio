import { NextResponse } from "next/server";

import { getSafeGoogleStatus } from "@/lib/google-auth";

export async function GET(request: Request) {
  const url = new URL(request.url);

  try {
    const status = await getSafeGoogleStatus({
      testConnection: url.searchParams.get("test") === "1",
    });

    return NextResponse.json({ ok: true, data: status });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to read Google status",
      },
      { status: 500 },
    );
  }
}
