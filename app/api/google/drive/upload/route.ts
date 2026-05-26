import { NextResponse } from "next/server";

import { GoogleIntegrationError } from "@/lib/google-auth";
import { uploadFileToDrive } from "@/lib/google-drive";
import { appendMediaRecord } from "@/lib/google-sheets";

const MAX_UPLOAD_SIZE = 50 * 1024 * 1024;

function mediaTypeFromMime(mimeType: string) {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  return "file";
}

function safeFilename(name: string) {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-");
  return cleaned || `upload-${Date.now()}`;
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = (await request.json()) as {
        remoteUrl?: string;
        base64?: string;
        filename?: string;
        mimeType?: string;
        appendToSheet?: boolean;
        modelName?: string;
        content?: string;
        mediaType?: string;
        status?: string;
        note?: string;
      };
      let buffer: Buffer;
      const mimeType = body.mimeType || "image/png";

      if (body.remoteUrl) {
        const remoteRes = await fetch(body.remoteUrl);
        if (!remoteRes.ok) {
          throw new Error(`Unable to fetch remote media: ${remoteRes.status}`);
        }
        buffer = Buffer.from(await remoteRes.arrayBuffer());
      } else if (body.base64) {
        const normalized = body.base64.includes(",")
          ? body.base64.split(",").pop() || ""
          : body.base64;
        buffer = Buffer.from(normalized, "base64");
      } else {
        return NextResponse.json(
          { ok: false, error: "remoteUrl or base64 is required" },
          { status: 400 },
        );
      }

      const result = await uploadFileToDrive({
        buffer,
        filename: safeFilename(body.filename || `generated-${Date.now()}.png`),
        mimeType,
      });

      let sheetAppend = null;
      if (body.appendToSheet) {
        sheetAppend = await appendMediaRecord({
          createdTime: new Date().toISOString(),
          mediaType: body.mediaType || mediaTypeFromMime(mimeType),
          modelName: body.modelName || "Generated image",
          content: body.content || "Generated image",
          mediaLink: result.webViewLink || result.previewUrl,
          driveFileId: result.fileId,
          status: body.status || "saved_to_drive",
          note: body.note || "Saved generated image from AI Media Studio",
        });
      }

      return NextResponse.json({ ok: true, data: { ...result, sheetAppend } });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "File is required" },
        { status: 400 },
      );
    }

    if (file.size <= 0) {
      return NextResponse.json(
        { ok: false, error: "File is empty" },
        { status: 400 },
      );
    }

    if (file.size > MAX_UPLOAD_SIZE) {
      return NextResponse.json(
        { ok: false, error: "File must be 50MB or smaller" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadFileToDrive({
      buffer,
      filename: safeFilename(file.name),
      mimeType: file.type || "application/octet-stream",
      folderId: String(formData.get("folderId") || ""),
    });

    let sheetAppend = null;

    if (formData.get("appendToSheet") === "true") {
      sheetAppend = await appendMediaRecord({
        createdTime: new Date().toISOString(),
        mediaType: String(
          formData.get("mediaType") || mediaTypeFromMime(file.type || ""),
        ),
        modelName: String(formData.get("modelName") || "Test upload"),
        content: String(formData.get("content") || `Uploaded ${file.name}`),
        mediaLink: result.webViewLink || result.previewUrl,
        driveFileId: result.fileId,
        status: String(formData.get("status") || "saved_to_drive"),
        note: String(formData.get("note") || "Drive upload test"),
      });
    }

    return NextResponse.json({ ok: true, data: { ...result, sheetAppend } });
  } catch (error) {
    const status = error instanceof GoogleIntegrationError ? error.status : 500;

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to upload file to Drive",
      },
      { status },
    );
  }
}
