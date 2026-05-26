# ShopAIKey Integration

## 1. Mục tiêu

Dùng ShopAIKey làm AI provider cho các chức năng:

- Generate content.
- Generate image.
- Virtual try-on.
- Generate video.
- Text-to-Speech.
- Generate AI model profile image.

ShopAIKey có nhiều nhóm endpoint theo provider. App phải cấu hình theo provider + endpoint mode, không hardcode một `baseUrl` duy nhất.

## 1.1. Endpoint groups

### OpenAI-compatible

```txt
API endpoint:    https://api.shopaikey.com/v1
Direct endpoint: https://direct.shopaikey.com/v1
```

Dùng cho các model OpenAI-compatible và các model media được expose qua OpenAI format.

### Anthropic-compatible

```txt
API endpoint:    https://api.shopaikey.com
Direct endpoint: https://direct.shopaikey.com
```

Dùng cho Claude/Anthropic-compatible model. Không thêm `/v1` nếu dùng Anthropic-compatible endpoint.

### Google GenAI-compatible

```txt
API endpoint:    https://api.shopaikey.com
Direct endpoint: https://direct.shopaikey.com
```

Dùng cho Gemini/Google GenAI-compatible model. Không thêm `/v1` nếu dùng Google GenAI-compatible endpoint.

### Quy tắc dùng Direct endpoint

Với tác vụ nặng, ưu tiên Direct endpoint để giảm lỗi timeout và lỗi bị trừ tiền khi request fail lâu:

```txt
image generation  -> direct
video generation  -> direct
virtual try-on    -> direct
AI model image    -> direct
content text      -> api
tts               -> api hoặc direct tùy model config
```

## 2. Nguyên tắc

- Không gọi ShopAIKey trực tiếp từ browser.
- API key chỉ dùng server-side.
- Model ID không hardcode trong component.
- Cho phép cấu hình model theo feature trong Settings.
- Có adapter linh hoạt vì các model ảnh/video/TTS có thể cần payload khác nhau.

## 3. Environment

Dùng một API key chung, nhưng tách endpoint theo provider:

```env
SHOPAIKEY_API_KEY=

SHOPAIKEY_OPENAI_API_URL=https://api.shopaikey.com/v1
SHOPAIKEY_OPENAI_DIRECT_URL=https://direct.shopaikey.com/v1

SHOPAIKEY_ANTHROPIC_API_URL=https://api.shopaikey.com
SHOPAIKEY_ANTHROPIC_DIRECT_URL=https://direct.shopaikey.com

SHOPAIKEY_GOOGLE_GENAI_API_URL=https://api.shopaikey.com
SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL=https://direct.shopaikey.com
```

## 4. Service skeleton

File: `lib/shopaikey.ts`

```ts
import OpenAI from "openai";

export type ShopAIKeyProvider = "openai" | "anthropic" | "google_genai";
export type ShopAIKeyEndpointMode = "api" | "direct";
export type FeatureType = "content" | "image" | "video" | "tts" | "try_on" | "model_generation";

export function getShopAIKeyEndpoint(input: {
  provider: ShopAIKeyProvider;
  endpointMode: ShopAIKeyEndpointMode;
  settings: Record<string, string>;
}) {
  const key = `shopaikey.${input.provider}.${input.endpointMode}Url`;
  return input.settings[key];
}

export function getDefaultEndpointForFeature(featureType: FeatureType): ShopAIKeyEndpointMode {
  if (["image", "video", "try_on", "model_generation"].includes(featureType)) {
    return "direct";
  }
  return "api";
}

export function createShopAIKeyOpenAIClient(apiKey: string, baseUrl: string) {
  return new OpenAI({
    apiKey,
    baseURL: baseUrl,
  });
}

export async function generateContent(input: {
  apiKey: string;
  baseUrl: string;
  model: string;
  prompt: string;
}) {
  const client = createShopAIKeyOpenAIClient(input.apiKey, input.baseUrl);

  const res = await client.chat.completions.create({
    model: input.model,
    messages: [
      { role: "system", content: "Bạn là chuyên gia viết content mạng xã hội bằng tiếng Việt." },
      { role: "user", content: input.prompt },
    ],
  });

  return res.choices[0]?.message?.content ?? "";
}
```

## 5. Adapter cho image/video/TTS

Vì mỗi model có thể khác format, tạo generic function:

```ts
export async function callConfiguredModel(input: {
  apiKey: string;
  provider: ShopAIKeyProvider;
  endpointMode: ShopAIKeyEndpointMode;
  baseUrl: string;
  endpoint?: string;
  modelId: string;
  requestTemplate: Record<string, unknown>;
  variables: Record<string, unknown>;
  responsePath?: string;
}) {
  // 1. Render requestTemplate với variables.
  // 2. Gọi endpoint tương ứng.
  // 3. Extract result bằng responsePath.
  // 4. Return normalized result.
}
```

Normalized result:

```ts
export type GeneratedResult = {
  type: "text" | "image" | "video" | "audio";
  url?: string;
  base64?: string;
  text?: string;
  mimeType?: string;
  raw: unknown;
};
```

## 6. API routes

### POST `/api/shopaikey/content`

Body:

```json
{
  "platform": "tiktok",
  "topic": "áo khoác nữ mùa đông",
  "tone": "trẻ trung",
  "model": "model-id"
}
```

Response:

```json
{
  "ok": true,
  "data": {
    "content": "..."
  }
}
```

### POST `/api/shopaikey/image`

Body:

```json
{
  "modelProfileId": "...",
  "productImageUrl": "...",
  "sceneImageUrl": "...",
  "prompt": "...",
  "model": "model-id",
  "aspectRatio": "16:9"
}
```

### POST `/api/shopaikey/video`

Body:

```json
{
  "modelProfileId": "...",
  "prompt": "...",
  "model": "model-id",
  "musicLocalPath": "..."
}
```

### POST `/api/shopaikey/tts`

Body:

```json
{
  "text": "...",
  "voice": "...",
  "model": "model-id"
}
```

## 7. Error handling

Chuẩn hóa lỗi:

```ts
export class ProviderError extends Error {
  constructor(
    message: string,
    public status?: number,
    public raw?: unknown,
  ) {
    super(message);
  }
}
```

Các lỗi cần xử lý:

- Missing API key.
- Invalid API key.
- Model not found.
- Provider timeout.
- Rate limit.
- Invalid response format.
- Media generation failed.
