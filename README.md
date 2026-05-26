# AI Media Studio

AI Media Studio là web app Next.js App Router để quản lý người mẫu AI, tạo nội dung/media bằng ShopAIKey, lưu file lên Google Drive, đồng bộ Google Sheets, và tạo ảnh AI Fashion Virtual Try-On.

## Công Nghệ

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma
- SQLite
- Google APIs
- ShopAIKey server-side integration

## Cài Đặt

```bash
npm install
copy .env.example .env.local
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

Mở app:

```txt
http://localhost:3000
```

## Biến Môi Trường

Secret chỉ được lưu trong `.env.local` hoặc Settings phía server. Không commit `.env.local`.

File `.env.local` cần các giá trị:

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
GOOGLE_REDIRECT_URI="http://localhost:3000/api/google/auth/callback"
DEFAULT_DRIVE_FOLDER_ID=""
DEFAULT_SHEET_ID=""
```

Không đưa lên git:

- `.env.local`
- database local: `*.db`, `*.sqlite`, `prisma/dev.db`
- file upload: `public/uploads/`
- Google token, API key, credential, service account JSON

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run prisma:generate
npm run prisma:migrate
```

Nếu chạy trên Windows bị lỗi Prisma `EPERM`, thường là do Next dev server hoặc Node process đang giữ file trong `node_modules/.prisma/client`. Tắt dev server rồi chạy lại:

```bash
npm run prisma:generate
```

## Tính Năng Hiện Có

- Dashboard layout dark gaming/glassmorphism.
- Settings lưu cấu hình server-side.
- AI Model Library: tạo người mẫu bằng upload ảnh hoặc placeholder AI.
- Google OAuth, Drive upload, Sheets read/write.
- Media Library đọc/sửa dữ liệu từ Google Sheet.
- ShopAIKey provider configs theo feature.
- Content generation basic.
- Image generation / AI Fashion Virtual Try-On.
- Save generated media lên Drive và append record vào Sheet.

## Cấu Hình Google OAuth

Trong Google Cloud Console, tạo OAuth Client và thêm redirect URI:

```txt
http://localhost:3000/api/google/auth/callback
```

Scopes cần dùng:

```txt
https://www.googleapis.com/auth/drive.file
https://www.googleapis.com/auth/spreadsheets
```

Sau đó vào `/settings`, nhập:

- Google Client ID
- Google Client Secret
- Google Redirect URI
- Default Google Drive Folder ID
- Default Google Sheet ID

Bấm `Connect Google`.

## Cấu Hình ShopAIKey

Vào `/settings`, nhập ShopAIKey API key và endpoint URLs.

Endpoint mặc định:

```txt
OpenAI API URL: https://api.shopaikey.com/v1
OpenAI Direct URL: https://direct.shopaikey.com/v1
Anthropic API URL: https://api.shopaikey.com
Anthropic Direct URL: https://direct.shopaikey.com
Google GenAI API URL: https://api.shopaikey.com
Google GenAI Direct URL: https://direct.shopaikey.com
```

Tạo Provider Config theo feature:

- `content`
- `image`
- `video`
- `tts`
- `try_on`
- `model_generation`

Với Virtual Try-On, nên dùng:

```txt
featureType = try_on
provider = openai
endpointMode = direct
baseUrl = https://direct.shopaikey.com/v1
modelId = model try-on của bạn
```

## Quy Trình Test Nhanh

1. Chạy app bằng `npm run dev`.
2. Vào `/settings`, nhập ShopAIKey và Google config.
3. Vào `/models`, tạo một người mẫu.
4. Vào `/generate/image`, chọn người mẫu, upload ảnh sản phẩm, generate try-on.
5. Nếu Google đã connect, bấm `Save to Drive` để upload file và append Google Sheet.
6. Vào `/library` để kiểm tra dữ liệu Sheet.

## Push Lên Git

Trước khi commit:

```bash
git status --ignored
git add .
git status
```

Kiểm tra chắc chắn các file sau không bị stage:

- `.env.local`
- `*.db`, `*.sqlite`, `prisma/dev.db`
- `public/uploads/`
- file có tên chứa `secret`, `credential`, `token`
- Google service account JSON

Commit và push:

```bash
git commit -m "Prepare project for repository"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```
