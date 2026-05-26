# Feature: Image Generator / Virtual Try-On

## 1. Mục tiêu

Tạo ảnh thời trang 16:9, thay quần áo sản phẩm vào người mẫu, bối cảnh theo ảnh user gửi.

Yêu cầu quan trọng:

- Ảnh phải giống người thật nhất có thể.
- Người mẫu phải tự nhiên, không giống ảnh AI.
- Quần áo thay sang phải đúng màu sản phẩm.
- Giữ đúng họa tiết, form dáng, chất liệu, logo nếu có.
- Output 16:9.

## 1.1. Endpoint note

Virtual try-on là tác vụ nặng, mặc định dùng ShopAIKey Direct endpoint theo provider/model config.

## 2. User flow

```txt
1. Chọn người mẫu từ Model Library.
2. Upload ảnh sản phẩm quần áo.
3. Upload ảnh bối cảnh: phòng, địa điểm, background.
4. Chọn model AI phù hợp từ Settings.
5. Chọn prompt mặc định hoặc tự viết.
6. Generate.
7. Preview ảnh.
8. Save to Google Drive.
9. Append record vào Google Sheet.
```

## 3. UI fields

```txt
modelProfileId
productImageFile
sceneImageFile
providerModelId
promptMode = default | custom
customPrompt
aspectRatio = 16:9
```

## 4. Prompt mặc định tiếng Việt

```txt
Tạo một ảnh quảng cáo thời trang chân thực như ảnh chụp thật, tỉ lệ 16:9.

Người mẫu:
- Là người Việt Nam.
- Giữ khuôn mặt, dáng người, chiều cao và cân nặng theo thông tin người mẫu đã chọn.
- Trông giống người thật nhất có thể, không giống ảnh AI.
- Da tự nhiên, ánh sáng tự nhiên, biểu cảm tự nhiên.

Trang phục:
- Thay trang phục trên người mẫu bằng đúng sản phẩm trong ảnh sản phẩm tham chiếu.
- Giữ chính xác màu sắc, họa tiết, logo, chất liệu, form dáng của sản phẩm.
- Không tự ý đổi màu, không thêm họa tiết, không làm sai kiểu dáng.
- Quần áo phải mặc tự nhiên trên cơ thể người mẫu, đúng tỉ lệ.

Bối cảnh:
- Dùng bối cảnh theo ảnh tham chiếu đã gửi.
- Ánh sáng, phối cảnh và màu sắc phải khớp với bối cảnh.

Chất lượng:
- Ảnh siêu chân thực, như ảnh chụp bằng máy ảnh thật.
- Không méo tay, không méo mặt, không lỗi mắt, không da nhựa.
- Không watermark, không chữ rác, không biến dạng sản phẩm.
```

## 5. API

### POST `/api/shopaikey/image`

Input multipart/form-data:

```txt
modelProfileId
productImageFile
sceneImageFile
providerModelId
prompt
aspectRatio
```

Response:

```json
{
  "ok": true,
  "data": {
    "mediaAssetId": "...",
    "previewUrl": "/uploads/generated/result.png",
    "mimeType": "image/png"
  }
}
```

## 6. Save to Drive

Nút `Save to Drive` gọi:

```txt
POST /api/google/drive/upload
```

Sau đó gọi append Sheet.

## 7. Validation

- Phải chọn người mẫu.
- Phải có ảnh sản phẩm.
- Ảnh sản phẩm MIME: jpg/png/webp.
- Ảnh bối cảnh optional nhưng khuyến nghị có.
- Nếu không có bối cảnh, dùng prompt nền studio sạch.
