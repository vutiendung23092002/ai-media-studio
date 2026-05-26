import "server-only";

import { z } from "zod";

import { db } from "@/lib/db";

export const DEFAULT_SHOPAIKEY_BASE_URL = "https://api.shopaikey.com/v1";
export const DEFAULT_SHOPAIKEY_OPENAI_API_URL = "https://api.shopaikey.com/v1";
export const DEFAULT_SHOPAIKEY_OPENAI_DIRECT_URL =
  "https://direct.shopaikey.com/v1";
export const DEFAULT_SHOPAIKEY_ANTHROPIC_API_URL = "https://api.shopaikey.com";
export const DEFAULT_SHOPAIKEY_ANTHROPIC_DIRECT_URL =
  "https://direct.shopaikey.com";
export const DEFAULT_SHOPAIKEY_GOOGLE_GENAI_API_URL =
  "https://api.shopaikey.com";
export const DEFAULT_SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL =
  "https://direct.shopaikey.com";
export const DEFAULT_GOOGLE_REDIRECT_URI =
  "http://localhost:3000/api/google/auth/callback";

export const settingKeys = {
  shopaikeyApiKey: "shopaikey.apiKey",
  shopaikeyBaseUrl: "shopaikey.baseUrl",
  shopaikeyOpenaiApiUrl: "shopaikey.openai.apiUrl",
  shopaikeyOpenaiDirectUrl: "shopaikey.openai.directUrl",
  shopaikeyAnthropicApiUrl: "shopaikey.anthropic.apiUrl",
  shopaikeyAnthropicDirectUrl: "shopaikey.anthropic.directUrl",
  shopaikeyGoogleGenaiApiUrl: "shopaikey.google_genai.apiUrl",
  shopaikeyGoogleGenaiDirectUrl: "shopaikey.google_genai.directUrl",
  googleClientId: "google.clientId",
  googleClientSecret: "google.clientSecret",
  googleRedirectUri: "google.redirectUri",
  googleDefaultDriveFolderId: "google.defaultDriveFolderId",
  googleDefaultSheetId: "google.defaultSheetId",
} as const;

const secretSettingKeys = new Set<string>([
  settingKeys.shopaikeyApiKey,
  settingKeys.googleClientSecret,
]);

export const settingsInputSchema = z.object({
  shopaikeyApiKey: z.string().optional(),
  shopaikeyBaseUrl: z.string().url().default(DEFAULT_SHOPAIKEY_BASE_URL),
  shopaikeyOpenaiApiUrl: z
    .string()
    .url()
    .default(DEFAULT_SHOPAIKEY_OPENAI_API_URL),
  shopaikeyOpenaiDirectUrl: z
    .string()
    .url()
    .default(DEFAULT_SHOPAIKEY_OPENAI_DIRECT_URL),
  shopaikeyAnthropicApiUrl: z
    .string()
    .url()
    .default(DEFAULT_SHOPAIKEY_ANTHROPIC_API_URL),
  shopaikeyAnthropicDirectUrl: z
    .string()
    .url()
    .default(DEFAULT_SHOPAIKEY_ANTHROPIC_DIRECT_URL),
  shopaikeyGoogleGenaiApiUrl: z
    .string()
    .url()
    .default(DEFAULT_SHOPAIKEY_GOOGLE_GENAI_API_URL),
  shopaikeyGoogleGenaiDirectUrl: z
    .string()
    .url()
    .default(DEFAULT_SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL),
  googleClientId: z.string().optional().default(""),
  googleClientSecret: z.string().optional(),
  googleRedirectUri: z.string().optional().default(DEFAULT_GOOGLE_REDIRECT_URI),
  googleDefaultDriveFolderId: z.string().optional().default(""),
  googleDefaultSheetId: z.string().optional().default(""),
});

export type SettingsInput = z.infer<typeof settingsInputSchema>;

export type ClientSettings = Omit<
  SettingsInput,
  "shopaikeyApiKey" | "googleClientSecret"
> & {
  shopaikeyApiKey: "";
  googleClientSecret: "";
  shopaikeyApiKeyConfigured: boolean;
  googleClientSecretConfigured: boolean;
  shopaikeyApiKeyMasked: string;
  googleClientSecretMasked: string;
};

type SettingMap = Record<string, string>;

function maskSecret(value?: string) {
  if (!value) {
    return "";
  }

  return value.length > 4 ? `***${value.slice(-4)}` : "***";
}

async function readSettingMap(): Promise<SettingMap> {
  const rows = await db.appSetting.findMany();

  return rows.reduce<SettingMap>((acc, row) => {
    acc[row.key] = row.value;
    return acc;
  }, {});
}

function readValue(map: SettingMap, key: string, fallback = "") {
  return map[key] ?? fallback;
}

export async function getSettingsForClient(): Promise<ClientSettings> {
  const map = await readSettingMap();
  const apiKey = readValue(
    map,
    settingKeys.shopaikeyApiKey,
    process.env.SHOPAIKEY_API_KEY || "",
  );
  const googleClientSecret = readValue(
    map,
    settingKeys.googleClientSecret,
    process.env.GOOGLE_CLIENT_SECRET || "",
  );

  return {
    shopaikeyApiKey: "",
    shopaikeyBaseUrl: readValue(
      map,
      settingKeys.shopaikeyBaseUrl,
      process.env.SHOPAIKEY_BASE_URL || DEFAULT_SHOPAIKEY_BASE_URL,
    ),
    shopaikeyOpenaiApiUrl: readValue(
      map,
      settingKeys.shopaikeyOpenaiApiUrl,
      process.env.SHOPAIKEY_OPENAI_API_URL || DEFAULT_SHOPAIKEY_OPENAI_API_URL,
    ),
    shopaikeyOpenaiDirectUrl: readValue(
      map,
      settingKeys.shopaikeyOpenaiDirectUrl,
      process.env.SHOPAIKEY_OPENAI_DIRECT_URL ||
        DEFAULT_SHOPAIKEY_OPENAI_DIRECT_URL,
    ),
    shopaikeyAnthropicApiUrl: readValue(
      map,
      settingKeys.shopaikeyAnthropicApiUrl,
      process.env.SHOPAIKEY_ANTHROPIC_API_URL ||
        DEFAULT_SHOPAIKEY_ANTHROPIC_API_URL,
    ),
    shopaikeyAnthropicDirectUrl: readValue(
      map,
      settingKeys.shopaikeyAnthropicDirectUrl,
      process.env.SHOPAIKEY_ANTHROPIC_DIRECT_URL ||
        DEFAULT_SHOPAIKEY_ANTHROPIC_DIRECT_URL,
    ),
    shopaikeyGoogleGenaiApiUrl: readValue(
      map,
      settingKeys.shopaikeyGoogleGenaiApiUrl,
      process.env.SHOPAIKEY_GOOGLE_GENAI_API_URL ||
        DEFAULT_SHOPAIKEY_GOOGLE_GENAI_API_URL,
    ),
    shopaikeyGoogleGenaiDirectUrl: readValue(
      map,
      settingKeys.shopaikeyGoogleGenaiDirectUrl,
      process.env.SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL ||
        DEFAULT_SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL,
    ),
    googleClientId: readValue(
      map,
      settingKeys.googleClientId,
      process.env.GOOGLE_CLIENT_ID || "",
    ),
    googleClientSecret: "",
    googleRedirectUri: readValue(
      map,
      settingKeys.googleRedirectUri,
      process.env.GOOGLE_REDIRECT_URI || DEFAULT_GOOGLE_REDIRECT_URI,
    ),
    googleDefaultDriveFolderId: readValue(
      map,
      settingKeys.googleDefaultDriveFolderId,
      process.env.DEFAULT_DRIVE_FOLDER_ID || "",
    ),
    googleDefaultSheetId: readValue(
      map,
      settingKeys.googleDefaultSheetId,
      process.env.DEFAULT_SHEET_ID || "",
    ),
    shopaikeyApiKeyConfigured: Boolean(apiKey),
    googleClientSecretConfigured: Boolean(googleClientSecret),
    shopaikeyApiKeyMasked: maskSecret(apiKey),
    googleClientSecretMasked: maskSecret(googleClientSecret),
  };
}

export async function getServerSettings(): Promise<SettingsInput> {
  const map = await readSettingMap();

  return {
    shopaikeyApiKey: readValue(
      map,
      settingKeys.shopaikeyApiKey,
      process.env.SHOPAIKEY_API_KEY || "",
    ),
    shopaikeyBaseUrl: readValue(
      map,
      settingKeys.shopaikeyBaseUrl,
      process.env.SHOPAIKEY_BASE_URL || DEFAULT_SHOPAIKEY_BASE_URL,
    ),
    shopaikeyOpenaiApiUrl: readValue(
      map,
      settingKeys.shopaikeyOpenaiApiUrl,
      process.env.SHOPAIKEY_OPENAI_API_URL || DEFAULT_SHOPAIKEY_OPENAI_API_URL,
    ),
    shopaikeyOpenaiDirectUrl: readValue(
      map,
      settingKeys.shopaikeyOpenaiDirectUrl,
      process.env.SHOPAIKEY_OPENAI_DIRECT_URL ||
        DEFAULT_SHOPAIKEY_OPENAI_DIRECT_URL,
    ),
    shopaikeyAnthropicApiUrl: readValue(
      map,
      settingKeys.shopaikeyAnthropicApiUrl,
      process.env.SHOPAIKEY_ANTHROPIC_API_URL ||
        DEFAULT_SHOPAIKEY_ANTHROPIC_API_URL,
    ),
    shopaikeyAnthropicDirectUrl: readValue(
      map,
      settingKeys.shopaikeyAnthropicDirectUrl,
      process.env.SHOPAIKEY_ANTHROPIC_DIRECT_URL ||
        DEFAULT_SHOPAIKEY_ANTHROPIC_DIRECT_URL,
    ),
    shopaikeyGoogleGenaiApiUrl: readValue(
      map,
      settingKeys.shopaikeyGoogleGenaiApiUrl,
      process.env.SHOPAIKEY_GOOGLE_GENAI_API_URL ||
        DEFAULT_SHOPAIKEY_GOOGLE_GENAI_API_URL,
    ),
    shopaikeyGoogleGenaiDirectUrl: readValue(
      map,
      settingKeys.shopaikeyGoogleGenaiDirectUrl,
      process.env.SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL ||
        DEFAULT_SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL,
    ),
    googleClientId: readValue(
      map,
      settingKeys.googleClientId,
      process.env.GOOGLE_CLIENT_ID || "",
    ),
    googleClientSecret: readValue(
      map,
      settingKeys.googleClientSecret,
      process.env.GOOGLE_CLIENT_SECRET || "",
    ),
    googleRedirectUri: readValue(
      map,
      settingKeys.googleRedirectUri,
      process.env.GOOGLE_REDIRECT_URI || DEFAULT_GOOGLE_REDIRECT_URI,
    ),
    googleDefaultDriveFolderId: readValue(
      map,
      settingKeys.googleDefaultDriveFolderId,
      process.env.DEFAULT_DRIVE_FOLDER_ID || "",
    ),
    googleDefaultSheetId: readValue(
      map,
      settingKeys.googleDefaultSheetId,
      process.env.DEFAULT_SHEET_ID || "",
    ),
  };
}

export async function saveSettings(input: SettingsInput) {
  const parsed = settingsInputSchema.parse(input);
  const entries: Array<[string, string | undefined]> = [
    [settingKeys.shopaikeyApiKey, parsed.shopaikeyApiKey],
    [settingKeys.shopaikeyBaseUrl, parsed.shopaikeyBaseUrl],
    [settingKeys.shopaikeyOpenaiApiUrl, parsed.shopaikeyOpenaiApiUrl],
    [settingKeys.shopaikeyOpenaiDirectUrl, parsed.shopaikeyOpenaiDirectUrl],
    [settingKeys.shopaikeyAnthropicApiUrl, parsed.shopaikeyAnthropicApiUrl],
    [
      settingKeys.shopaikeyAnthropicDirectUrl,
      parsed.shopaikeyAnthropicDirectUrl,
    ],
    [settingKeys.shopaikeyGoogleGenaiApiUrl, parsed.shopaikeyGoogleGenaiApiUrl],
    [
      settingKeys.shopaikeyGoogleGenaiDirectUrl,
      parsed.shopaikeyGoogleGenaiDirectUrl,
    ],
    [settingKeys.googleClientId, parsed.googleClientId],
    [settingKeys.googleClientSecret, parsed.googleClientSecret],
    [settingKeys.googleRedirectUri, parsed.googleRedirectUri],
    [settingKeys.googleDefaultDriveFolderId, parsed.googleDefaultDriveFolderId],
    [settingKeys.googleDefaultSheetId, parsed.googleDefaultSheetId],
  ];

  await db.$transaction(
    entries
      .filter(
        ([key, value]) => !secretSettingKeys.has(key) || Boolean(value?.trim()),
      )
      .map(([key, value]) =>
        db.appSetting.upsert({
          where: { key },
          update: {
            value: value ?? "",
            secret: secretSettingKeys.has(key),
          },
          create: {
            key,
            value: value ?? "",
            secret: secretSettingKeys.has(key),
          },
        }),
      ),
  );

  return getSettingsForClient();
}
