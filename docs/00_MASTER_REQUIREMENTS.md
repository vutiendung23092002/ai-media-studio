# AI Media Studio - Master Requirements

## 1. Mục tiêu

Xây dựng một webapp dùng API key ShopAIKey để tạo:

- Content đăng Facebook, TikTok, YouTube.
- Ảnh thời trang / virtual try-on.
- Video dancing từ người mẫu.
- Audio text-to-speech tiếng Việt.
- Quản lý media đã tạo.
- Lưu media lên Google Drive.
- Ghi metadata vào Google Sheets.
- Xem / sửa bảng Google Sheets ngay trong UI.
- Dashboard TikTok Analytics riêng.

Webapp phải có giao diện dark gaming style giống ảnh mẫu: nền tối xanh đen, accent xanh dương / tím / cyan, card kiểu glassmorphism, chữ heading tracking rộng, dùng Tailwind CSS.

## 2. Stack đề xuất

- Next.js App Router
- TypeScript
- Tailwind CSS
- SQLite
- Prisma ORM
- Google Drive API
- Google Sheets API
- ShopAIKey API
- ffmpeg cho ghép nhạc video

## 3. Nguyên tắc bắt buộc

### Security

- Không expose API key ra client.
- Tất cả request tới ShopAIKey phải đi qua server-side API routes hoặc server actions.
- Google OAuth token phải lưu server-side.
- `.env`, database local, token file không được commit Git.

### Architecture

- Chia feature rõ ràng.
- Không hardcode model ID trong UI.
- Model cho từng chức năng phải cấu hình được trong Settings.
- Request adapter ShopAIKey phải linh hoạt vì mỗi model có thể cần body khác nhau.
- Mỗi phase phải chạy được trước khi sang phase tiếp theo.

### Media

- Media tạo xong phải preview được trong UI.
- Có nút lưu lên Google Drive.
- Khi lưu Drive thành công thì ghi một dòng vào Google Sheet.
- Nên lưu cả `driveFileId`, không chỉ lưu link.

## 4. Các module chính

1. Dashboard
2. Settings
3. AI Model Profile Library
4. Content Generator
5. Image Generator / Virtual Try-On
6. Video Dancing Generator
7. Text-to-Speech
8. Media Library
9. Google Sheet Editor
10. TikTok Analytics Dashboard

## 5. Sheet columns

Google Sheet cần có các cột:

| Column | Meaning |
|---|---|
| STT | Số thứ tự |
| Thời gian tạo | Timestamp tạo record |
| Loại media | image / video / audio / content |
| Người mẫu | Tên model profile nếu có |
| Content | Caption / mô tả / script |
| Link media | Link preview/download từ Drive |
| Drive file ID | Google Drive file ID |
| Link bài đăng Facebook | URL bài đăng Facebook |
| Link bài đăng TikTok | URL bài đăng TikTok |
| Link bài đăng YouTube | URL bài đăng YouTube |
| Trạng thái | draft / saved / posted / failed |
| Ghi chú | Note nội bộ |

## 6. Phase phát triển

### Phase 1 - Project foundation

- Tạo project Next.js.
- Tạo UI shell.
- Tạo layout dark gaming style.
- Tạo Settings page.
- Tạo SQLite + Prisma.
- Lưu / đọc settings.
- Tạo service skeleton cho ShopAIKey, Google Drive, Google Sheets.

### Phase 2 - AI model profile library

- Upload ảnh người mẫu.
- Nhập chiều cao, cân nặng, dáng người, ghi chú.
- Tạo người mẫu bằng AI từ prompt.
- Lưu ảnh người mẫu vào local folder hoặc Drive.
- Hiển thị grid người mẫu để chọn lại.

### Phase 3 - Google integration

- OAuth Google.
- Chọn / nhập Drive folder ID.
- Chọn / nhập Sheet ID.
- Upload file lên Drive.
- Append record vào Sheet.
- Đọc Sheet về UI.
- Sửa cell trong UI và update ngược lên Sheet.

### Phase 4 - Content generator

- Tạo caption Facebook.
- Tạo caption TikTok.
- Tạo title / description YouTube.
- Tạo hashtag.
- Lưu content vào Sheet.

### Phase 5 - Virtual Try-On image generator

- Chọn người mẫu.
- Upload ảnh sản phẩm quần áo.
- Upload ảnh bối cảnh.
- Chọn model AI.
- Chọn prompt mặc định hoặc tự nhập.
- Kết quả ảnh 16:9.
- Yêu cầu ảnh giống người thật nhất có thể.
- Quần áo phải đúng màu, đúng họa tiết, đúng form sản phẩm.

### Phase 6 - Dancing video generator

- Chọn người mẫu.
- Chọn prompt điệu nhảy.
- Chọn model video.
- Upload MP3 hoặc chọn nhạc trong thư viện.
- Tạo video.
- Ghép nhạc nếu có.
- Preview video.
- Save Drive + ghi Sheet.

### Phase 7 - Text-to-Speech

- Nhập text tiếng Việt.
- Chọn voice nếu API/model hỗ trợ.
- Tạo audio.
- Preview, tải xuống, hoặc lưu Drive.

### Phase 8 - TikTok analytics dashboard

- Nhập username hoặc link kênh TikTok.
- Hiển thị thông tin public nếu lấy được.
- Hỗ trợ OAuth nếu sau này dùng TikTok API chính thức.
- Không hứa lấy được private analytics nếu chưa có OAuth/scope hợp lệ.

## 7. Definition of Done

Một feature chỉ được coi là xong khi:

- UI chạy được.
- API route hoạt động.
- Có loading / error state.
- Không leak secret ra client.
- Có record trong DB nếu cần.
- Có thể preview kết quả.
- Có thể lưu Drive / ghi Sheet nếu là media.
- Code đã tách component / service rõ ràng.
