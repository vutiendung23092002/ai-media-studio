# UI / UX Spec

## 1. Style direction

Giao diện lấy cảm hứng từ ảnh mẫu:

- Dark gaming landing page.
- Nền xanh đen / đen tím.
- Accent màu electric blue, cyan, violet.
- Card trong mờ kiểu glassmorphism.
- Heading uppercase, letter spacing rộng.
- Button viền sáng, hover glow.
- Sidebar hiện đại.
- Preview media lớn, form nằm bên cạnh.

## 2. Tailwind design tokens

Có thể cấu hình trong `tailwind.config.ts`:

```ts
const colors = {
  appBg: "#050816",
  panel: "rgba(10, 18, 40, 0.72)",
  panelBorder: "rgba(120, 180, 255, 0.22)",
  neonBlue: "#42A5FF",
  neonCyan: "#38F8FF",
  neonPurple: "#8B5CFF",
  textMain: "#F5F7FF",
  textMuted: "#97A3BA",
};
```

## 3. Font

Khuyến nghị:

- Heading: `Orbitron`, `Rajdhani`, hoặc `Exo 2`.
- Body: `Inter`.

Nếu dùng Google Fonts thì import trong layout.

## 4. Layout

### Desktop

```txt
Sidebar trái: navigation
Topbar: title, status, settings shortcut
Main content: cards / form / preview
Right panel: activity / selected model / queue
```

### Mobile

- Sidebar chuyển thành drawer.
- Form stack dọc.
- Preview nằm trên form hoặc dưới form.

## 5. Pages

### Dashboard

Hiển thị:

- Tổng số media đã tạo.
- Số ảnh / video / audio.
- Trạng thái Google connected hay chưa.
- Trạng thái ShopAIKey configured hay chưa.
- Recent media.
- Shortcut tới Image, Video, TTS, Library.

### Settings

Form cấu hình:

- ShopAIKey API key.
- ShopAIKey base URL.
- Google Client ID.
- Google Client Secret.
- Google Redirect URI.
- Default Drive Folder ID.
- Default Sheet ID.
- Model config cho từng feature.

Có nút:

- Save Settings.
- Test ShopAIKey.
- Connect Google.
- Test Drive Upload.
- Test Sheet Append.

### AI Models

- Grid card người mẫu.
- Upload model image.
- Form metadata.
- Form tạo người mẫu bằng AI.
- Preview ảnh người mẫu.

### Image Generator

- Step 1: Chọn người mẫu.
- Step 2: Upload ảnh sản phẩm.
- Step 3: Upload ảnh bối cảnh.
- Step 4: Chọn model AI.
- Step 5: Chọn prompt mặc định hoặc tự viết.
- Step 6: Generate.
- Step 7: Preview.
- Step 8: Save to Drive + Sheet.

### Video Generator

- Chọn người mẫu.
- Chọn prompt điệu nhảy.
- Upload hoặc chọn nhạc.
- Generate video.
- Preview.
- Save to Drive + Sheet.

### TTS

- Textarea nhập text.
- Chọn voice nếu có.
- Generate audio.
- Audio player.
- Download hoặc Save to Drive.

### Library

- Media grid.
- Bộ lọc type/status/date.
- Google Sheet table.
- Cho sửa Content, link bài đăng, ghi chú.

### TikTok Analytics

- Input username hoặc link kênh.
- Cards: followers, likes, videos, views nếu lấy được.
- Video list.
- Chart tăng trưởng nếu có dữ liệu lịch sử.

## 6. Components cần tạo

```txt
GlassCard
NeonButton
FormField
FileUpload
ModelPicker
MediaPreview
PromptSelector
SheetTable
StatusBadge
LoadingOverlay
ErrorAlert
```

## 7. Loading/error states

Mỗi thao tác gọi API phải có:

- Loading state.
- Error message rõ.
- Retry button nếu hợp lý.
- Không crash UI.
