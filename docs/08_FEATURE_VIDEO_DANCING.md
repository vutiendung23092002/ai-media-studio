# Feature: Dancing Video Generator

## 1. Mục tiêu

Tạo video người mẫu đang nhảy, có thể ghép nhạc nếu user chọn/upload.

Yêu cầu quan trọng:

- Video phải giống người thật nhất có thể.
- Giữ nhận diện người mẫu tự nhiên.
- Chuyển động không méo hình, không lỗi tay/chân/mặt.
- Có thể không có âm thanh nếu user không chọn nhạc.

## 1.1. Endpoint note

Video generation là tác vụ nặng, mặc định dùng ShopAIKey Direct endpoint theo provider/model config.

## 2. User flow

```txt
1. Chọn người mẫu.
2. Chọn model video.
3. Chọn prompt điệu nhảy mặc định hoặc tự viết.
4. Chọn nhạc:
   - Không nhạc.
   - Upload MP3.
   - Chọn từ thư viện local.
   - Dán link nhạc nếu sau này hỗ trợ.
5. Generate video.
6. Nếu có audio thì ghép bằng ffmpeg.
7. Preview video.
8. Save to Drive.
9. Append record vào Sheet.
```

## 3. Prompt mặc định

### Trend dance energetic

```txt
Tạo video một người mẫu Việt Nam nhảy điệu nhảy năng động theo phong cách TikTok trend.
Giữ khuôn mặt và dáng người giống người mẫu tham chiếu nhất có thể.
Chuyển động mượt, tự nhiên, biểu cảm vui vẻ, ánh sáng đẹp.
Video phải giống quay người thật, không giống AI, không méo mặt, không lỗi tay chân.
```

### Fashion walk dance

```txt
Tạo video người mẫu Việt Nam vừa catwalk vừa nhảy nhẹ theo phong cách thời trang hiện đại.
Giữ nhận diện khuôn mặt, dáng người, tỉ lệ cơ thể của người mẫu tham chiếu.
Chuyển động tự nhiên, sang, phù hợp video quảng cáo thời trang.
Không lỗi tay chân, không méo mặt, không biến dạng cơ thể.
```

### Cute dance

```txt
Tạo video người mẫu Việt Nam nhảy điệu dễ thương, nhẹ nhàng, phù hợp nội dung TikTok bán hàng.
Giữ người mẫu giống ảnh tham chiếu nhất có thể.
Biểu cảm tự nhiên, ánh sáng đẹp, chuyển động mượt, không có lỗi AI.
```

## 4. Music handling

MVP không tự động scrape nhạc TikTok trend vì dễ vướng API/quyền/copyright.

MVP hỗ trợ:

- Upload MP3.
- Chọn nhạc từ thư viện local.
- Không nhạc.

Sau này có thể thêm:

- TikTok OAuth.
- Chọn sound nếu API hợp lệ.
- Lưu thư viện sound trend thủ công.

## 5. ffmpeg flow

Nếu user upload MP3:

```txt
1. Generate silent video.
2. Save video local.
3. Save MP3 local.
4. Run ffmpeg để mux audio vào video.
5. Output final mp4.
6. Preview final mp4.
```

Pseudo command:

```bash
ffmpeg -i input_video.mp4 -i input_audio.mp3 -shortest -c:v copy -c:a aac output_final.mp4
```

## 6. API

### POST `/api/shopaikey/video`

Multipart form-data:

```txt
modelProfileId
providerModelId
prompt
musicFile optional
```

Response:

```json
{
  "ok": true,
  "data": {
    "mediaAssetId": "...",
    "previewUrl": "/uploads/video/final.mp4",
    "mimeType": "video/mp4"
  }
}
```
