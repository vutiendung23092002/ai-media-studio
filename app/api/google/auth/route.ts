import { NextResponse } from "next/server";

import {
  getGoogleOAuthClient,
  GOOGLE_SCOPES,
  GoogleIntegrationError,
} from "@/lib/google-auth";

export async function GET() {
  try {
    const client = await getGoogleOAuthClient();
    const url = client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: GOOGLE_SCOPES,
    });

    return NextResponse.redirect(url);
  } catch (error) {
    const status = error instanceof GoogleIntegrationError ? error.status : 500;

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to start Google OAuth",
      },
      { status },
    );
  }
}
