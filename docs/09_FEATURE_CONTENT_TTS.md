# Feature: Content Generator + Text-to-Speech

## 1. Content Generator

### Mục tiêu

Tạo content để đăng:

- Facebook
- TikTok
- YouTube

### User input

```txt
platform
productName
targetAudience
tone
mainBenefit
price
promotion
callToAction
extraNote
```

### Output

```txt
caption
title
description
hashtags
script optional
```

## 2. Prompt Facebook

```txt
Viết caption Facebook bằng tiếng Việt cho sản phẩm/dịch vụ sau.
Phong cách: {{tone}}.
Đối tượng khách hàng: {{targetAudience}}.
Lợi ích chính: {{mainBenefit}}.
Giá/khuyến mãi nếu có: {{price}} {{promotion}}.
CTA: {{callToAction}}.

Yêu cầu:
- Tự nhiên, dễ đọc, không quá sến.
- Có hook đầu bài.
- Có xuống dòng hợp lý.
- Có 5-10 hashtag phù hợp.
- Không bịa thông tin ngoài input.
```

## 3. Prompt TikTok

```txt
Viết caption TikTok tiếng Việt cho sản phẩm/dịch vụ sau.
Phong cách: {{tone}}.
Đối tượng: {{targetAudience}}.
Lợi ích chính: {{mainBenefit}}.
CTA: {{callToAction}}.

Yêu cầu:
- Ngắn, bắt trend, dễ hiểu.
- Có hook mạnh.
- Có 5-12 hashtag.
- Không dùng claim quá đà.
```

## 4. Prompt YouTube

```txt
Tạo title, description và hashtag YouTube tiếng Việt cho video quảng bá sản phẩm/dịch vụ sau.
Sản phẩm: {{productName}}.
Đối tượng: {{targetAudience}}.
Lợi ích chính: {{mainBenefit}}.
CTA: {{callToAction}}.

Output dạng JSON:
{
  "title": "...",
  "description": "...",
  "hashtags": ["..."],
  "shortCaption": "..."
}
```

## 5. API content

### POST `/api/shopaikey/content`

Body:

```json
{
  "platform": "facebook",
  "productName": "...",
  "targetAudience": "...",
  "tone": "...",
  "mainBenefit": "...",
  "price": "...",
  "promotion": "...",
  "callToAction": "...",
  "extraNote": "..."
}
```

## 6. Text-to-Speech

### Mục tiêu

Chuyển văn bản tiếng Việt thành giọng nói.

### User input

```txt
text
voice optional
speed optional
providerModelId
```

### Output

```txt
audio file
preview audio player
download button
save to Drive button
```

### API

POST `/api/shopaikey/tts`

Body:

```json
{
  "text": "Xin chào...",
  "voice": "female-vietnamese",
  "speed": 1,
  "providerModelId": "model-id"
}
```

Response:

```json
{
  "ok": true,
  "data": {
    "mediaAssetId": "...",
    "previewUrl": "/uploads/audio/result.mp3",
    "mimeType": "audio/mpeg"
  }
}
```
