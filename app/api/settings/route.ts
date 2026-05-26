import { NextResponse } from "next/server";
import { ZodError } from "zod";

import {
  getSettingsForClient,
  saveSettings,
  settingsInputSchema,
} from "@/lib/settings";

export async function GET() {
  try {
    const settings = await getSettingsForClient();

    return NextResponse.json({ ok: true, data: settings });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to load settings" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = settingsInputSchema.parse(body);
    const settings = await saveSettings(input);

    return NextResponse.json({ ok: true, data: settings });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { ok: false, error: "Invalid settings payload" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { ok: false, error: "Unable to save settings" },
      { status: 500 },
    );
  }
}
