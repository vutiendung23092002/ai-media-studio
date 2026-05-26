import { NextResponse } from "next/server";

import {
  getGoogleOAuthClient,
  GoogleIntegrationError,
  saveGoogleToken,
} from "@/lib/google-auth";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const oauthError = url.searchParams.get("error");

  if (oauthError) {
    return NextResponse.redirect(
      new URL(`/settings?google=error&reason=${oauthError}`, url.origin),
    );
  }

  if (!code) {
    return NextResponse.json(
      { ok: false, error: "Missing Google OAuth code" },
      { status: 400 },
    );
  }

  try {
    const client = await getGoogleOAuthClient();
    const { tokens } = await client.getToken(code);
    await saveGoogleToken(tokens);

    return NextResponse.redirect(
      new URL("/settings?google=connected", url.origin),
    );
  } catch (error) {
    const status = error instanceof GoogleIntegrationError ? error.status : 500;

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to finish Google OAuth",
      },
      { status },
    );
  }
}
