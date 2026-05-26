import "server-only";

import { google } from "googleapis";
import type { Credentials, OAuth2Client } from "google-auth-library";

import { db } from "@/lib/db";
import { getServerSettings } from "@/lib/settings";

export const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/drive.file",
  "https://www.googleapis.com/auth/spreadsheets",
];

export class GoogleIntegrationError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
    this.name = "GoogleIntegrationError";
  }
}

export async function getGoogleOAuthClient() {
  const settings = await getServerSettings();

  if (!settings.googleClientId) {
    throw new GoogleIntegrationError("Missing Google Client ID");
  }

  if (!settings.googleClientSecret) {
    throw new GoogleIntegrationError("Missing Google Client Secret");
  }

  if (!settings.googleRedirectUri) {
    throw new GoogleIntegrationError("Missing Google Redirect URI");
  }

  return new google.auth.OAuth2(
    settings.googleClientId,
    settings.googleClientSecret,
    settings.googleRedirectUri,
  );
}

export async function getStoredGoogleToken() {
  return db.googleToken.findFirst({
    orderBy: { updatedAt: "desc" },
  });
}

export async function saveGoogleToken(tokens: Credentials) {
  const existing = await getStoredGoogleToken();
  const accessToken = tokens.access_token ?? existing?.accessToken;
  const refreshToken = tokens.refresh_token ?? existing?.refreshToken;

  if (!accessToken) {
    throw new GoogleIntegrationError(
      "Google did not return an access token",
      502,
    );
  }

  await db.$transaction([
    db.googleToken.deleteMany({}),
    db.googleToken.create({
      data: {
        accessToken,
        refreshToken,
        expiryDate: tokens.expiry_date
          ? new Date(tokens.expiry_date)
          : existing?.expiryDate,
        scope: tokens.scope ?? existing?.scope,
        tokenType: tokens.token_type ?? existing?.tokenType,
      },
    }),
  ]);

  return getStoredGoogleToken();
}

export async function getAuthorizedGoogleClient(): Promise<OAuth2Client> {
  const token = await getStoredGoogleToken();

  if (!token) {
    throw new GoogleIntegrationError("Google is not connected", 401);
  }

  if (
    !token.refreshToken &&
    token.expiryDate &&
    token.expiryDate.getTime() < Date.now()
  ) {
    throw new GoogleIntegrationError(
      "Google token expired and no refresh token is stored",
      401,
    );
  }

  const client = await getGoogleOAuthClient();
  client.setCredentials({
    access_token: token.accessToken,
    refresh_token: token.refreshToken ?? undefined,
    expiry_date: token.expiryDate?.getTime(),
    scope: token.scope ?? undefined,
    token_type: token.tokenType ?? undefined,
  });

  client.on("tokens", (tokens) => {
    saveGoogleToken(tokens).catch(() => undefined);
  });

  return client;
}

export async function getSafeGoogleStatus(options?: {
  testConnection?: boolean;
}) {
  const settings = await getServerSettings();
  const token = await getStoredGoogleToken();
  const status = {
    configured: Boolean(
      settings.googleClientId &&
      settings.googleClientSecret &&
      settings.googleRedirectUri,
    ),
    connected: Boolean(token),
    hasClientId: Boolean(settings.googleClientId),
    hasClientSecret: Boolean(settings.googleClientSecret),
    hasRedirectUri: Boolean(settings.googleRedirectUri),
    hasDefaultDriveFolderId: Boolean(settings.googleDefaultDriveFolderId),
    hasDefaultSheetId: Boolean(settings.googleDefaultSheetId),
    redirectUri: settings.googleRedirectUri,
    defaultDriveFolderId: settings.googleDefaultDriveFolderId,
    defaultSheetId: settings.googleDefaultSheetId,
    expiresAt: token?.expiryDate?.toISOString() ?? null,
    scope: token?.scope ?? null,
    driveReachable: null as boolean | null,
    error: "",
  };

  if (!options?.testConnection || !token) {
    return status;
  }

  try {
    const auth = await getAuthorizedGoogleClient();
    const drive = google.drive({ version: "v3", auth });
    await drive.files.list({ pageSize: 1, fields: "files(id)" });
    status.driveReachable = true;
  } catch (error) {
    status.driveReachable = false;
    status.error =
      error instanceof Error
        ? error.message
        : "Unable to test Google connection";
  }

  return status;
}
