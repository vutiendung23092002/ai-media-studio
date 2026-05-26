# Project Structure

## 1. Cấu trúc thư mục đề xuất

```txt
ai-media-studio/
  app/
    page.tsx
    layout.tsx
    globals.css

    settings/page.tsx
    models/page.tsx
    generate/content/page.tsx
    generate/image/page.tsx
    generate/video/page.tsx
    generate/tts/page.tsx
    library/page.tsx
    analytics/tiktok/page.tsx

    api/
      settings/route.ts
      models/route.ts
      models/[id]/route.ts

      shopaikey/
        content/route.ts
        image/route.ts
        video/route.ts
        tts/route.ts

      google/
        oauth/start/route.ts
        oauth/callback/route.ts
        drive/upload/route.ts
        sheets/read/route.ts
        sheets/update/route.ts

  components/
    layout/
      app-sidebar.tsx
      app-topbar.tsx
      page-shell.tsx

    ui/
      glass-card.tsx
      neon-button.tsx
      form-field.tsx
      file-upload.tsx
      loading-state.tsx
      error-state.tsx

    media/
      media-preview.tsx
      model-picker.tsx
      sheet-table.tsx
      drive-save-button.tsx

  lib/
    db.ts
    env.ts
    settings.ts
    shopaikey.ts
    google-auth.ts
    google-drive.ts
    google-sheets.ts
    prompts.ts
    ffmpeg.ts
    files.ts

  prisma/
    schema.prisma
    migrations/

  public/
    uploads/
      models/
      products/
      scenes/
      generated/
      audio/
      video/

  docs/
    *.md

  .env.local
  .gitignore
  package.json
```

## 2. Route pages

| Route | Chức năng |
|---|---|
| `/` | Dashboard tổng quan |
| `/settings` | Cấu hình API key, Google, model provider |
| `/models` | Quản lý người mẫu |
| `/generate/content` | Tạo content social |
| `/generate/image` | Virtual try-on / tạo ảnh |
| `/generate/video` | Tạo video dancing |
| `/generate/tts` | Text-to-Speech |
| `/library` | Xem media + Google Sheet table |
| `/analytics/tiktok` | Dashboard TikTok |

## 3. API routes

| API | Method | Chức năng |
|---|---|---|
| `/api/settings` | GET | Lấy settings |
| `/api/settings` | POST | Lưu settings |
| `/api/models` | GET | List người mẫu |
| `/api/models` | POST | Tạo người mẫu |
| `/api/models/[id]` | DELETE | Xóa người mẫu |
| `/api/shopaikey/content` | POST | Tạo content |
| `/api/shopaikey/image` | POST | Tạo ảnh |
| `/api/shopaikey/video` | POST | Tạo video |
| `/api/shopaikey/tts` | POST | Tạo audio |
| `/api/google/oauth/start` | GET | Bắt đầu OAuth |
| `/api/google/oauth/callback` | GET | OAuth callback |
| `/api/google/drive/upload` | POST | Upload media lên Drive |
| `/api/google/sheets/read` | GET | Đọc Sheet |
| `/api/google/sheets/update` | POST | Update Sheet |

## 4. Coding conventions

- Server-only logic để trong `lib/*` và chỉ import từ API routes/server actions.
- Component UI không được đọc `.env` trực tiếp.
- Upload file phải validate MIME type và size.
- Mọi API route phải trả JSON chuẩn:

```ts
{
  ok: boolean;
  data?: unknown;
  error?: string;
}
```

## 5. Git rules

`.gitignore` bắt buộc có:

```gitignore
.env
.env.local
.env.*.local
*.db
*.sqlite
node_modules
.next
public/uploads
prisma/dev.db
```
