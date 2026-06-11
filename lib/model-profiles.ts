import "server-only";

import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { z } from "zod";

import { db } from "@/lib/db";
import type { ModelProfileDto } from "@/lib/model-types";
import { defaultPrompts } from "@/lib/prompts";
import { generateModelImage } from "@/lib/shopaikey";

export const modelGenders = ["male", "female", "other"] as const;
export const modelSources = ["uploaded", "ai_generated"] as const;

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const LOCAL_MODEL_UPLOAD_PREFIX = "/uploads/models/";

const baseModelSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  gender: z.enum(modelGenders).optional(),
  heightCm: z.coerce.number().int().positive().max(260).optional(),
  weightKg: z.coerce.number().int().positive().max(500).optional(),
  bodyShape: z.string().trim().optional(),
  note: z.string().trim().optional(),
});

const aiModelSchema = baseModelSchema.extend({
  source: z.literal("ai_generated"),
  prompt: z.string().trim().optional(),
  providerConfigId: z.string().trim().optional(),
});

function serializeModel(model: {
  id: string;
  name: string;
  source: string;
  gender: string | null;
  heightCm: number | null;
  weightKg: number | null;
  bodyShape: string | null;
  note: string | null;
  prompt: string | null;
  imageUrl: string;
  driveFileId: string | null;
  createdAt: Date;
  updatedAt: Date;
}): ModelProfileDto {
  return {
    ...model,
    createdAt: model.createdAt.toISOString(),
    updatedAt: model.updatedAt.toISOString(),
  };
}

function normalizeOptionalText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function normalizeOptionalNumber(value?: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value.trim()) {
    return undefined;
  }

  return value;
}

function imageExtension(file: File) {
  const typeExtension = file.type.split("/")[1]?.toLowerCase();
  const normalized = typeExtension === "jpeg" ? "jpg" : typeExtension;

  if (!normalized || !/^[a-z0-9]+$/.test(normalized)) {
    return "jpg";
  }

  return normalized;
}

async function saveModelImage(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error("File must be an image");
  }

  if (file.size <= 0) {
    throw new Error("Image file is empty");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Image file must be 10MB or smaller");
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", "models");
  await mkdir(uploadDir, { recursive: true });

  const filename = `${Date.now()}-${randomUUID()}.${imageExtension(file)}`;
  const localPath = path.join(uploadDir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());

  await writeFile(localPath, buffer);

  return {
    imageUrl: `${LOCAL_MODEL_UPLOAD_PREFIX}${filename}`,
    localPath,
  };
}

export async function listModelProfiles() {
  const models = await db.aiModelProfile.findMany({
    orderBy: { createdAt: "desc" },
  });

  return models.map(serializeModel);
}

export async function getModelProfile(id: string) {
  const model = await db.aiModelProfile.findUnique({ where: { id } });

  return model ? serializeModel(model) : null;
}

export async function createUploadedModelProfile(formData: FormData) {
  const imageFile = formData.get("image");

  if (!(imageFile instanceof File)) {
    throw new Error("Image is required for uploaded model profiles");
  }

  const parsed = baseModelSchema.parse({
    name: formData.get("name"),
    gender: normalizeOptionalText(String(formData.get("gender") ?? "")),
    heightCm: normalizeOptionalNumber(formData.get("heightCm")),
    weightKg: normalizeOptionalNumber(formData.get("weightKg")),
    bodyShape: normalizeOptionalText(String(formData.get("bodyShape") ?? "")),
    note: normalizeOptionalText(String(formData.get("note") ?? "")),
  });

  const savedImage = await saveModelImage(imageFile);

  try {
    const model = await db.aiModelProfile.create({
      data: {
        ...parsed,
        source: "uploaded",
        imageUrl: savedImage.imageUrl,
        localPath: savedImage.localPath,
      },
    });

    return serializeModel(model);
  } catch (error) {
    await unlink(savedImage.localPath).catch(() => undefined);
    throw error;
  }
}

export async function createAiPlaceholderModelProfile(input: unknown) {
  const parsed = aiModelSchema.parse(input);
  const prompt = parsed.prompt || defaultPrompts.modelProfile;
  const generated = await generateModelImage({
    name: parsed.name,
    gender: parsed.gender,
    heightCm: parsed.heightCm,
    weightKg: parsed.weightKg,
    bodyShape: parsed.bodyShape,
    prompt,
    note: parsed.note,
    configId: parsed.providerConfigId,
  });

  const model = await db.aiModelProfile.create({
    data: {
      name: parsed.name,
      source: "ai_generated",
      gender: parsed.gender,
      heightCm: parsed.heightCm,
      weightKg: parsed.weightKg,
      bodyShape: parsed.bodyShape,
      note: parsed.note,
      prompt,
      imageUrl: generated.imageUrl,
    },
  });

  return serializeModel(model);
}

export async function deleteModelProfile(id: string) {
  const model = await db.aiModelProfile.findUnique({ where: { id } });

  if (!model) {
    return null;
  }

  await db.aiModelProfile.delete({ where: { id } });

  if (model.imageUrl.startsWith(LOCAL_MODEL_UPLOAD_PREFIX)) {
    const filename = path.basename(model.imageUrl);
    const localPath = path.join(
      process.cwd(),
      "public",
      "uploads",
      "models",
      filename,
    );
    await unlink(localPath).catch(() => undefined);
  }

  return serializeModel(model);
}
