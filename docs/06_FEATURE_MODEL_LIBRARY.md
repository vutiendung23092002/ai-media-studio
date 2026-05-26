# Feature: AI Model Profile Library

## 1. Mục tiêu

Quản lý danh sách người mẫu để dùng lại khi tạo ảnh/video.

Nguồn người mẫu:

1. User upload ảnh thật.
2. AI tạo người mẫu từ prompt.

Mỗi người mẫu phải có metadata để prompt tạo ảnh/video khớp hơn:

- Tên.
- Giới tính nếu cần.
- Chiều cao.
- Cân nặng.
- Dáng người.
- Ghi chú.
- Prompt gốc nếu tạo bằng AI.
- Ảnh đại diện.

## 2. Yêu cầu UI

Route: `/models`

Layout:

- Bên trái: form tạo/sửa model.
- Bên phải: grid danh sách model.
- Click card để preview ảnh lớn.

## 3. Upload model

Fields:

```txt
name
source = uploaded
heightCm
weightKg
bodyShape
note
imageFile
```

Ảnh local lưu ở:

```txt
/public/uploads/models
```

## 4. Generate model bằng AI

Fields:

```txt
name
source = ai_generated
prompt
heightCm
weightKg
bodyShape
note
```

Prompt mặc định:

```txt
Tạo ảnh chân dung/toàn thân của một người mẫu Việt Nam giống người thật nhất có thể.
Ảnh phải chân thực như chụp bằng máy ảnh thật, ánh sáng tự nhiên, da thật, khuôn mặt tự nhiên.
Không tạo cảm giác ảnh AI, không da nhựa, không mắt lỗi, không méo tay, không méo mặt.
Người mẫu có chiều cao {{heightCm}}cm, cân nặng {{weightKg}}kg, dáng người {{bodyShape}}.
Phong cách thời trang hiện đại, phù hợp để dùng cho quảng cáo sản phẩm thời trang.
```

## 5. API

### GET `/api/models`

Returns:

```json
{
  "ok": true,
  "data": [
    {
      "id": "...",
      "name": "Model A",
      "source": "uploaded",
      "heightCm": 165,
      "weightKg": 50,
      "bodyShape": "thon gọn",
      "imageUrl": "/uploads/models/a.jpg"
    }
  ]
}
```

### POST `/api/models`

Multipart form-data:

```txt
name
source
heightCm
weightKg
bodyShape
note
prompt
imageFile
```

### DELETE `/api/models/[id]`

Xóa DB record và file local nếu có.

## 6. Validation

- `name` required.
- `source` required.
- Nếu source `uploaded` thì `imageFile` required.
- Nếu source `ai_generated` thì `prompt` required.
- Image MIME chỉ nhận jpg/png/webp.
- Giới hạn size ảnh, ví dụ 10MB.
