# TikTok Analytics Dashboard

## 1. Mục tiêu

Tạo dashboard riêng để xem thông tin kênh TikTok dựa trên username hoặc link kênh.

## 2. Lưu ý quan trọng

Không được hứa chắc rằng chỉ nhập username/link là lấy được toàn bộ analytics.

Có 2 mức dữ liệu:

### Mức 1 - Public data

Có thể hiển thị nếu lấy được từ nguồn hợp lệ:

- Username.
- Avatar.
- Bio.
- Follower count nếu public.
- Video list nếu public.
- View/like/comment/share public nếu lấy được.

### Mức 2 - Authorized analytics

Cần OAuth TikTok và scope hợp lệ.

Có thể cần:

- Đăng ký TikTok developer app.
- App review.
- User authorization.
- Access token.
- Scope phù hợp.

## 3. UI

Route: `/analytics/tiktok`

Fields:

```txt
tiktokUsernameOrUrl
```

Cards:

```txt
Followers
Likes
Videos
Total views
Avg views/video
Engagement rate nếu tính được
```

Charts:

```txt
Views by video
Likes by video
Comments by video
Historical growth nếu có dữ liệu lưu theo ngày
```

Table:

```txt
Video title/caption
Post URL
Views
Likes
Comments
Shares
Created time
```

## 4. DB mở rộng nếu cần

```prisma
model TikTokChannelSnapshot {
  id          String   @id @default(cuid())
  username    String
  profileUrl  String?
  followers   Int?
  likes       Int?
  videos      Int?
  raw         String?
  capturedAt  DateTime @default(now())
}

model TikTokVideoSnapshot {
  id          String   @id @default(cuid())
  username    String
  videoUrl    String
  caption     String?
  views       Int?
  likes       Int?
  comments    Int?
  shares      Int?
  raw         String?
  capturedAt  DateTime @default(now())
}
```

## 5. API routes

```txt
POST /api/tiktok/analytics/lookup
GET /api/tiktok/analytics/history?username=
```

## 6. MVP approach

Phase đầu chỉ làm UI + DB + adapter skeleton.

Không dùng scraper bẩn nếu chưa rõ legal/risk. Sau này tích hợp API chính thức hoặc data provider hợp lệ.
