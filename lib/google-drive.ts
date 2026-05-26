import "server-only";

import { Readable } from "stream";
import { google } from "googleapis";

import {
  getAuthorizedGoogleClient,
  GoogleIntegrationError,
} from "@/lib/google-auth";
import { getServerSettings } from "@/lib/settings";

export type DriveUploadResult = {
  fileId: string;
  name: string;
  webViewLink?: string;
  webContentLink?: string;
  previewUrl: string;
};

export function getDrivePreviewUrl(fileId: string) {
  return `https://drive.google.com/file/d/${fileId}/preview`;
}

export async function ensureDriveFilePublicReadable(fileId: string) {
  const auth = await getAuthorizedGoogleClient();
  const drive = google.drive({ version: "v3", auth });

  await drive.permissions.create({
    fileId,
    requestBody: {
      role: "reader",
      type: "anyone",
    },
  });
}

export async function uploadFileToDrive(input: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  folderId?: string;
}): Promise<DriveUploadResult> {
  const settings = await getServerSettings();
  const folderId = input.folderId || settings.googleDefaultDriveFolderId;

  if (!folderId) {
    throw new GoogleIntegrationError("Missing Default Google Drive Folder ID");
  }

  const auth = await getAuthorizedGoogleClient();
  const drive = google.drive({ version: "v3", auth });

  const created = await drive.files.create({
    requestBody: {
      name: input.filename,
      parents: [folderId],
    },
    media: {
      mimeType: input.mimeType,
      body: Readable.from(input.buffer),
    },
    fields: "id,name,webViewLink,webContentLink",
  });

  const fileId = created.data.id;

  if (!fileId) {
    throw new GoogleIntegrationError(
      "Google Drive did not return a file ID",
      502,
    );
  }

  await ensureDriveFilePublicReadable(fileId);

  return {
    fileId,
    name: created.data.name || input.filename,
    webViewLink: created.data.webViewLink || undefined,
    webContentLink: created.data.webContentLink || undefined,
    previewUrl: getDrivePreviewUrl(fileId),
  };
}
