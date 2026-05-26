# Codex Prompts

Dùng từng prompt theo phase. Đừng bắt Codex làm hết một phát.

## Prompt 1 - Foundation

```txt
Tạo project Next.js App Router + TypeScript + Tailwind CSS cho webapp tên "AI Media Studio".

Yêu cầu phase 1:
1. Tạo giao diện dark gaming style: navy/black gradient, blue/purple/cyan accent, glassmorphism card, font heading kiểu gaming.
2. Có các trang:
   - Dashboard
   - Settings
   - AI Models
   - Content Generator
   - Image Generator
   - Video Generator
   - TTS
   - Media Library
   - TikTok Analytics
3. Dùng SQLite + Prisma.
4. Tạo schema Prisma gồm:
   - AppSetting
   - GoogleCredential
   - AiModelProfile
   - MediaAsset
   - SheetRecord
   - SocialPost
   - ModelProviderConfig
5. Settings page cho nhập:
   - ShopAIKey API key
   - ShopAIKey provider endpoint URLs:
  - OpenAI API URL: https://api.shopaikey.com/v1
  - OpenAI Direct URL: https://direct.shopaikey.com/v1
  - Anthropic API URL: https://api.shopaikey.com
  - Anthropic Direct URL: https://direct.shopaikey.com
  - Google GenAI API URL: https://api.shopaikey.com
  - Google GenAI Direct URL: https://direct.shopaikey.com
   - ShopAIKey direct base URL, mặc định https://direct.shopaikey.com/v1
   - Google Client ID
   - Google Client Secret
   - Google redirect URI
   - Default Google Drive folder ID
   - Default Google Sheet ID
6. Lưu settings vào SQLite, không expose API key ra client.
7. Tạo lib/shopaikey.ts để gọi API server-side only.
8. Tạo API route /api/settings GET/POST.
9. Tạo layout responsive, sidebar navigation, topbar, card UI.
10. Chưa cần gọi thật Google/ShopAIKey ở phase này, nhưng phải tạo service skeleton rõ ràng để phase sau implement.

Code sạch, tách component rõ, không hardcode secret ở frontend.
```

## Prompt 2 - Model Library

```txt
Implement phase 2: AI model profile library.

Yêu cầu:
1. Trang /models cho phép:
   - Upload ảnh người mẫu
   - Nhập tên model
   - Nhập chiều cao cm
   - Nhập cân nặng kg
   - Nhập dáng người
   - Nhập ghi chú
   - Chọn source: uploaded hoặc ai_generated
2. Lưu metadata vào SQLite bảng AiModelProfile.
3. Ảnh upload lưu vào thư mục /public/uploads/models trong bản local.
4. Hiển thị grid danh sách model đã lưu.
5. Có preview ảnh lớn khi click model.
6. Có API:
   - GET /api/models
   - POST /api/models
   - DELETE /api/models/:id
7. Thêm form "Tạo người mẫu bằng AI":
   - nhập prompt tiếng Việt
   - gọi server action giả lập trước bằng placeholder
   - thiết kế sẵn hàm generateModelImage() trong lib/shopaikey.ts để phase sau nối API thật.
8. Prompt mặc định phải nhấn mạnh:
   - người Việt Nam
   - giống người thật nhất có thể
   - ảnh chân thực như chụp bằng máy ảnh
   - không giống ảnh AI
```

## Prompt 3 - Google Drive + Sheets

```txt
Implement Google Drive and Google Sheets integration.

Yêu cầu:
1. Thêm OAuth Google:
   - route bắt đầu OAuth
   - callback nhận code
   - lưu access_token, refresh_token, expiry_date vào SQLite
2. Dùng googleapis package.
3. Scope cần có:
   - https://www.googleapis.com/auth/drive.file
   - https://www.googleapis.com/auth/spreadsheets
4. Tạo trang Settings có nút "Connect Google".
5. Sau khi connect, cho phép nhập Drive folder ID và Sheet ID.
6. Tạo lib/google-drive.ts:
   - uploadFileToDrive(buffer, filename, mimeType, folderId)
   - getDrivePreviewUrl(fileId)
7. Tạo lib/google-sheets.ts:
   - appendMediaRecord(record)
   - readSheetRows()
   - updateSheetCell(row, column, value)
8. Tạo trang /library:
   - đọc dữ liệu từ Google Sheet
   - hiển thị table
   - cho sửa cell Content, link Facebook, TikTok, YouTube, ghi chú
   - lưu thay đổi ngược về Google Sheet
9. Khi upload media thành công, ghi thêm một dòng vào sheet với các cột:
   STT, Thời gian tạo, Loại media, Người mẫu, Content, Link media, Drive file ID, Link bài đăng Facebook, Link bài đăng TikTok, Link bài đăng YouTube, Trạng thái, Ghi chú.
```

## Prompt 4 - Content + TTS

```txt
Implement Content Generator and TTS pages.

Yêu cầu:
1. /generate/content:
   - chọn platform: facebook, tiktok, youtube
   - form nhập productName, targetAudience, tone, mainBenefit, price, promotion, callToAction, extraNote
   - gọi /api/shopaikey/content
   - preview output
   - lưu content vào MediaAsset type content
   - append Google Sheet nếu user bấm Save
2. /generate/tts:
   - nhập text tiếng Việt
   - chọn voice nếu configured
   - chọn providerModelId
   - gọi /api/shopaikey/tts
   - preview bằng audio player
   - download hoặc Save to Drive
3. Dùng prompt mặc định tiếng Việt trong lib/prompts.ts.
4. Có loading/error state.
```

## Prompt 5 - Image Try-On

```txt
Implement Image Generator / Virtual Try-On.

Yêu cầu:
1. Trang /generate/image có flow:
   - chọn người mẫu từ AiModelProfile
   - upload ảnh sản phẩm quần áo
   - upload ảnh bối cảnh
   - chọn provider model từ ModelProviderConfig featureType try_on hoặc image
   - chọn prompt mặc định hoặc custom prompt
   - generate ảnh
   - preview ảnh
   - save to Drive + append Sheet
2. Output mong muốn là ảnh 16:9.
3. Prompt mặc định tiếng Việt phải nhấn mạnh:
   - giống người thật nhất có thể
   - người mẫu Việt Nam
   - giữ đúng màu sắc sản phẩm
   - giữ đúng họa tiết, chất liệu, form dáng
   - không lỗi AI, không méo tay/mặt
4. Không expose API key ra client.
5. Nếu ShopAIKey response format chưa chắc chắn, dùng adapter configurable requestTemplate/responsePath.
```

## Prompt 6 - Dancing Video

```txt
Implement Dancing Video Generator.

Yêu cầu:
1. Trang /generate/video:
   - chọn người mẫu
   - chọn video provider model
   - chọn prompt mặc định hoặc custom prompt
   - chọn nhạc: none, upload MP3, chọn từ thư viện local
   - generate video
   - nếu có MP3 thì ghép nhạc bằng ffmpeg
   - preview video
   - save to Drive + append Sheet
2. Prompt mặc định tiếng Việt có nhiều lựa chọn:
   - TikTok trend dance
   - Fashion walk dance
   - Cute dance
3. Nhấn mạnh video giống người thật nhất có thể, không méo mặt/tay/chân.
4. Không tự động scrape nhạc TikTok trong MVP.
```

## Prompt 7 - TikTok Analytics

```txt
Implement TikTok Analytics dashboard skeleton.

Yêu cầu:
1. Trang /analytics/tiktok:
   - input username hoặc TikTok channel URL
   - button lookup
   - cards metrics
   - video table
   - chart placeholder
2. Tạo DB model TikTokChannelSnapshot và TikTokVideoSnapshot nếu chưa có.
3. Tạo API /api/tiktok/analytics/lookup dạng adapter skeleton.
4. Không dùng scraper không rõ nguồn.
5. Ghi rõ trong code comment: public data và authorized analytics là 2 mức khác nhau; private/deep analytics cần OAuth/scope hợp lệ.
```
