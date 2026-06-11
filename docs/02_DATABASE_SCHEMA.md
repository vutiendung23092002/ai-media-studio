# Database Schema

Dùng SQLite + Prisma.

## 1. Prisma schema đề xuất

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model AppSetting {
  id        String   @id @default(cuid())
  key       String   @unique
  value     String
  secret    Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model GoogleCredential {
  id           String   @id @default(cuid())
  accessToken  String
  refreshToken String?
  expiryDate   DateTime?
  scope        String?
  tokenType    String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model AiModelProfile {
  id          String   @id @default(cuid())
  name        String
  source      String   // uploaded | ai_generated
  gender      String?
  heightCm    Int?
  weightKg    Int?
  bodyShape   String?
  note        String?
  prompt      String?
  imageUrl    String
  localPath   String?
  driveFileId String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  mediaAssets MediaAsset[]
}

model MediaAsset {
  id             String   @id @default(cuid())
  type           String   // image | video | audio | content
  title          String?
  content        String?
  prompt         String?
  localPath      String?
  previewUrl     String?
  driveUrl       String?
  driveFileId    String?
  mimeType       String?
  status         String   @default("draft")
  modelProfileId String?
  modelProfile   AiModelProfile? @relation(fields: [modelProfileId], references: [id])
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  sheetRecord SheetRecord?
  socialPosts SocialPost[]
}

model SheetRecord {
  id          String   @id @default(cuid())
  mediaId     String   @unique
  media       MediaAsset @relation(fields: [mediaId], references: [id])
  sheetId     String
  rowIndex    Int?
  stt         Int?
  createdTime DateTime @default(now())
  note        String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model SocialPost {
  id        String   @id @default(cuid())
  mediaId   String
  media     MediaAsset @relation(fields: [mediaId], references: [id])
  platform  String   // facebook | tiktok | youtube
  postUrl   String?
  status    String   @default("draft")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model ModelProviderConfig {
  id              String   @id @default(cuid())
  featureType     String   // content | image | video | tts | try_on | model_generation
  provider        String   // openai | anthropic | google_genai
  endpointMode    String   // api | direct
  baseUrl         String?  // optional override, otherwise read from AppSetting/env endpoint map
  modelId         String?
  displayName     String?
  estimatedPrice  String?  // informational only, user-configured
  pricePerImage   Float?
  priceCurrency   String?  // USD | credits | ...
  priceUnit       String?  // image | video | audio | 1k tokens
  qualityLabel    String?  // cheap | balanced | high quality
  sortOrder       Int?
  endpointPath    String?  // optional path appended to baseUrl
  endpoint        String?
  requestTemplate String?  // JSON string
  responsePath    String?
  isDefault       Boolean  @default(false)
  enabled         Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

## 2. Settings keys

Nên lưu theo key/value:

```txt
shopaikey.apiKey
shopaikey.openai.apiUrl
shopaikey.openai.directUrl
shopaikey.anthropic.apiUrl
shopaikey.anthropic.directUrl
shopaikey.google_genai.apiUrl
shopaikey.google_genai.directUrl
google.clientId
google.clientSecret
google.redirectUri
google.defaultDriveFolderId
google.defaultSheetId
ui.theme
```

Các key secret:

```txt
shopaikey.apiKey
google.clientSecret
```

## 2.1. Default ShopAIKey provider configs

Seed hoặc tạo mặc định trong Settings:

```txt
content          -> provider=openai       endpointMode=api
image            -> provider=openai       endpointMode=direct
try_on           -> provider=openai       endpointMode=direct
video            -> provider=google_genai endpointMode=direct
tts              -> provider=openai       endpointMode=api
model_generation -> provider=openai       endpointMode=direct
```

Lưu ý: image/video/try_on/model_generation phải ưu tiên Direct endpoint vì là tác vụ nặng.

## 3. Media status

```txt
draft
processing
generated
saved_to_drive
sheet_synced
posted
failed
```

## 4. Social platform enum

```txt
facebook
tiktok
youtube
```

## 5. Model pricing metadata

`ModelProviderConfig` stores optional pricing fields for UI display:

```txt
displayName
estimatedPrice
pricePerImage
priceCurrency
priceUnit
qualityLabel
sortOrder
endpointPath
```

Pricing is informational only. It is entered or edited by the user in Settings and is not guaranteed to match realtime ShopAIKey pricing. Generation logic must not hardcode prices.
