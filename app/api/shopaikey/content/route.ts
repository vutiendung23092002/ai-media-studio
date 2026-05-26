import { NextResponse } from "next/server";
import { z } from "zod";

import { generateContent, ProviderError } from "@/lib/shopaikey";

const contentSchema = z.object({
  topic: z.string().trim().min(1, "Topic is required"),
  platform: z.enum(["facebook", "tiktok", "youtube"]).default("facebook"),
  tone: z.string().trim().default("tự nhiên"),
  configId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const input = contentSchema.parse(await request.json());
    const content = await generateContent(input);

    return NextResponse.json({ ok: true, data: { content } });
  } catch (error) {
    const status = error instanceof ProviderError ? error.status || 500 : 400;

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Unable to generate content",
      },
      { status },
    );
  }
}
