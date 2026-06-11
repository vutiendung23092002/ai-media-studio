# ENV and Security

## 1. `.env.local` mẫu

```env
DATABASE_URL="file:./dev.db"

SHOPAIKEY_API_KEY=""

SHOPAIKEY_OPENAI_API_URL="https://api.shopaikey.com/v1"
SHOPAIKEY_OPENAI_DIRECT_URL="https://direct.shopaikey.com/v1"

SHOPAIKEY_ANTHROPIC_API_URL="https://api.shopaikey.com"
SHOPAIKEY_ANTHROPIC_DIRECT_URL="https://direct.shopaikey.com"

SHOPAIKEY_GOOGLE_GENAI_API_URL="https://api.shopaikey.com"
SHOPAIKEY_GOOGLE_GENAI_DIRECT_URL="https://direct.shopaikey.com"

GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GOOGLE_REDIRECT_URI="http://localhost:3000/api/google/oauth/callback"

DEFAULT_DRIVE_FOLDER_ID=""
DEFAULT_SHEET_ID=""
```

## 1.1. ShopAIKey endpoint rules

Không dùng một `SHOPAIKEY_BASE_URL` duy nhất cho toàn bộ app. Endpoint phải chọn theo provider và tác vụ:

```txt
OpenAI API:        https://api.shopaikey.com/v1
OpenAI Direct:     https://direct.shopaikey.com/v1
Anthropic API:     https://api.shopaikey.com
Anthropic Direct:  https://direct.shopaikey.com
Google GenAI API:  https://api.shopaikey.com
Google GenAI Direct:https://direct.shopaikey.com
```

Default routing:

```txt
content          -> OpenAI API
image            -> OpenAI Direct
virtual try-on   -> OpenAI Direct
video            -> Google GenAI Direct hoặc model config tương ứng
tts              -> OpenAI API, trừ khi model config yêu cầu Direct
model generation -> OpenAI Direct
```

Direct endpoint là mặc định cho image/video/try-on vì đây là tác vụ nặng, dễ timeout.

## 2. `.gitignore`

```gitignore
node_modules
.next
out
.env
.env.local
.env.*.local
*.db
*.sqlite
prisma/dev.db
public/uploads
.DS_Store
```

## 3. Security rules

- Không bao giờ import API key vào client component.
- Không truyền API key xuống props.
- Không log API key/token ra console.
- Không commit `.env.local`.
- Google refresh token phải lưu DB server-side.
- Các API route upload phải validate MIME type và file size.
- Với file public upload, tránh dùng filename gốc trực tiếp; nên random filename.

## 4. Server/client boundary

Client gọi:

```txt
/api/shopaikey/*
/api/google/*
/api/models
/api/settings
```

Server-side mới gọi:

```txt
ShopAIKey
Google APIs
SQLite/Prisma
ffmpeg
```

## 5. Recommended package

```bash
npm install @prisma/client prisma googleapis openai zod
npm install -D tsx
```

Nếu dùng ffmpeg:

```bash
npm install fluent-ffmpeg
npm install -D @types/fluent-ffmpeg
```

Máy local cần cài ffmpeg binary hoặc dùng package phù hợp.

## 6. Pricing metadata security

Model pricing shown in the UI is informational metadata stored in `ModelProviderConfig`. It is user-configured, editable in Settings, and not guaranteed realtime.

Do not hardcode prices in frontend generation code. Do not use estimated pricing text for billing or accounting.
