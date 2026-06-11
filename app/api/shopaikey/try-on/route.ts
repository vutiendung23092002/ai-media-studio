import { readFile } from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

import { getModelProfile } from "@/lib/model-profiles";
import { buildFashionTryOnPrompt } from "@/lib/prompts";
import { generateFashionTryOn, ProviderError } from "@/lib/shopaikey";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

function mimeFromPath(filePath: string) {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".svg") return "image/svg+xml";
  return "image/png";
}

function toDataUrl(buffer: Buffer, mimeType: string) {
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

async function fileToDataUrl(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files are allowed");
  }

  if (file.size <= 0) {
    throw new Error("Image file is empty");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Image file must be 10MB or smaller");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  return {
    dataUrl: toDataUrl(buffer, file.type || "image/png"),
    mimeType: file.type || "image/png",
  };
}

async function modelImageToDataUrl(imageUrl: string) {
  if (/^https?:\/\//i.test(imageUrl)) {
    const res = await fetch(imageUrl);

    if (!res.ok) {
      throw new Error("Unable to fetch model image");
    }

    const mimeType = res.headers.get("content-type") || "image/png";
    const buffer = Buffer.from(await res.arrayBuffer());

    return { dataUrl: toDataUrl(buffer, mimeType), mimeType };
  }

  if (!imageUrl.startsWith("/")) {
    throw new Error("Model image URL is invalid");
  }

  const publicRoot = path.resolve(process.cwd(), "public");
  const resolvedPath = path.resolve(publicRoot, `.${imageUrl}`);

  if (!resolvedPath.startsWith(publicRoot)) {
    throw new Error("Model image path is invalid");
  }

  const buffer = await readFile(resolvedPath);
  const mimeType = mimeFromPath(resolvedPath);

  return { dataUrl: toDataUrl(buffer, mimeType), mimeType };
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const modelId = String(formData.get("modelId") || "").trim();
    const productImage = formData.get("productImage");
    const backgroundImage = formData.get("backgroundImage");
    const providerConfigId = String(formData.get("providerConfigId") || "");
    const promptPreset = String(
      formData.get("promptPreset") || "Studio thời trang",
    );
    const customPrompt = String(formData.get("prompt") || "");
    const aspectRatio = String(formData.get("aspectRatio") || "16:9");

    if (!modelId) {
      return errorResponse("Please select a model profile");
    }

    if (!(productImage instanceof File)) {
      return errorResponse("Product image is required");
    }

    if (backgroundImage && !(backgroundImage instanceof File)) {
      return errorResponse("Background image is invalid");
    }

    const model = await getModelProfile(modelId);

    if (!model) {
      return errorResponse("Model profile not found", 404);
    }

    const modelImage = await modelImageToDataUrl(model.imageUrl);
    const product = await fileToDataUrl(productImage);
    const background =
      backgroundImage instanceof File && backgroundImage.size > 0
        ? await fileToDataUrl(backgroundImage)
        : null;
    const prompt = buildFashionTryOnPrompt({
      preset: promptPreset,
      modelName: model.name,
      gender: model.gender,
      heightCm: model.heightCm,
      weightKg: model.weightKg,
      bodyShape: model.bodyShape,
      note: model.note,
      customPrompt,
    });
    const result = await generateFashionTryOn({
      model,
      modelImageDataUrl: modelImage.dataUrl,
      modelImageMimeType: modelImage.mimeType,
      productImageDataUrl: product.dataUrl,
      productImageMimeType: product.mimeType,
      backgroundImageDataUrl: background?.dataUrl,
      backgroundImageMimeType: background?.mimeType,
      prompt,
      promptPreset,
      aspectRatio,
      configId: providerConfigId || undefined,
    });

    if (!result.url && !result.base64) {
      return errorResponse(
        "Try-on response did not include URL or base64 image data",
        502,
      );
    }

    return NextResponse.json({
      ok: true,
      data: {
        imageUrl: result.url,
        base64: result.base64,
        mimeType: result.mimeType || "image/png",
        provider: result.providerInfo,
        prompt,
        promptPreset,
        aspectRatio,
        model: {
          id: model.id,
          name: model.name,
          source: model.source,
          imageUrl: model.imageUrl,
          heightCm: model.heightCm,
          weightKg: model.weightKg,
          bodyShape: model.bodyShape,
        },
        inputMeta: {
          modelImageMimeType: modelImage.mimeType,
          productImageMimeType: product.mimeType,
          backgroundImageMimeType: background?.mimeType || null,
        },
      },
    });
  } catch (error) {
    const status = error instanceof ProviderError ? error.status || 500 : 400;

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to generate fashion try-on image",
        debug: error instanceof ProviderError ? error.raw : undefined,
      },
      { status },
    );
  }
}
