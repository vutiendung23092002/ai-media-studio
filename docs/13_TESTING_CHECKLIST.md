# Testing Checklist

## 1. Foundation

- [ ] App chạy `npm run dev` không lỗi.
- [ ] Sidebar navigation hoạt động.
- [ ] Các page chính render được.
- [ ] Tailwind style đúng dark gaming theme.
- [ ] Prisma migrate chạy được.
- [ ] SQLite tạo file DB.

## 2. Settings

- [ ] Lưu ShopAIKey API key.
- [ ] API key không hiện trong frontend response nếu không cần.
- [ ] Lưu Google config.
- [ ] Load lại page vẫn thấy settings.
- [ ] Không commit `.env.local`.

## 3. Model Library

- [ ] Upload ảnh người mẫu thành công.
- [ ] Metadata lưu DB.
- [ ] Grid hiển thị model.
- [ ] Preview ảnh hoạt động.
- [ ] Delete model hoạt động.

## 4. Google

- [ ] Connect Google OAuth thành công.
- [ ] Token lưu DB.
- [ ] Upload test file lên Drive thành công.
- [ ] Lấy preview URL được.
- [ ] Append row vào Sheet thành công.
- [ ] Read Sheet hiển thị table.
- [ ] Update cell từ UI thành công.

## 5. Content

- [ ] Generate content Facebook.
- [ ] Generate content TikTok.
- [ ] Generate content YouTube.
- [ ] Lưu content vào DB.
- [ ] Save Sheet được.

## 6. Image Try-On

- [ ] Chọn người mẫu.
- [ ] Upload ảnh sản phẩm.
- [ ] Upload ảnh bối cảnh.
- [ ] Generate image không crash.
- [ ] Preview ảnh.
- [ ] Save Drive.
- [ ] Append Sheet.

## 7. Video Dancing

- [ ] Generate video không nhạc.
- [ ] Upload MP3.
- [ ] Ghép nhạc bằng ffmpeg.
- [ ] Preview video.
- [ ] Save Drive.
- [ ] Append Sheet.

## 8. TTS

- [ ] Nhập text tiếng Việt.
- [ ] Generate audio.
- [ ] Preview audio.
- [ ] Download.
- [ ] Save Drive.

## 9. TikTok Analytics

- [ ] Nhập username/link.
- [ ] Validate URL.
- [ ] Render dashboard skeleton.
- [ ] Không hứa lấy private analytics nếu chưa OAuth.

## 10. Error handling

- [ ] Missing API key báo lỗi rõ.
- [ ] Google chưa connect báo lỗi rõ.
- [ ] Upload sai MIME báo lỗi rõ.
- [ ] Provider timeout không crash UI.
- [ ] Retry được nếu cần.
