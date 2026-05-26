import { NextResponse } from "next/server";

import { GoogleIntegrationError } from "@/lib/google-auth";
import { appendMediaRecord } from "@/lib/google-sheets";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await appendMediaRecord({
      createdTime: body.createdTime || new Date().toISOString(),
      mediaType: body.mediaType || "file",
      modelName: body.modelName || "",
      content: body.content || "",
      mediaLink: body.mediaLink || "",
      driveFileId: body.driveFileId || "",
      facebookPostUrl: body.facebookPostUrl || "",
      tiktokPostUrl: body.tiktokPostUrl || "",
      youtubePostUrl: body.youtubePostUrl || "",
      status: body.status || "draft",
      note: body.note || "",
    });

    return NextResponse.json({ ok: true, data: result });
  } catch (error) {
    const status = error instanceof GoogleIntegrationError ? error.status : 500;

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to append Google Sheet row",
      },
      { status },
    );
  }
}
