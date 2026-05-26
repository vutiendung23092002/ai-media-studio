# Google Drive + Google Sheets Integration

## 1. Mục tiêu

Webapp cần:

- OAuth Google.
- Chọn hoặc nhập Google Drive folder ID.
- Upload ảnh/video/audio lên Drive.
- Lấy link preview/download.
- Ghi metadata vào Google Sheet.
- Đọc bảng Sheet và hiển thị trong UI.
- Sửa một số cột trong UI rồi update ngược lên Sheet.

## 2. Google scopes

Dùng scopes:

```txt
https://www.googleapis.com/auth/drive.file
https://www.googleapis.com/auth/spreadsheets
```

`drive.file` chỉ cho app truy cập file/folder do app tạo hoặc user chọn, an toàn hơn full Drive.

## 3. Settings cần có

```txt
google.clientId
google.clientSecret
google.redirectUri
google.defaultDriveFolderId
google.defaultSheetId
```

## 4. OAuth routes

```txt
GET /api/google/oauth/start
GET /api/google/oauth/callback
```

Flow:

1. User click `Connect Google`.
2. Redirect tới Google OAuth.
3. Callback nhận `code`.
4. Exchange code lấy token.
5. Lưu token vào SQLite.
6. Redirect về Settings.

## 5. Drive service

File: `lib/google-drive.ts`

```ts
export async function uploadFileToDrive(input: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  folderId: string;
}) {
  // Upload file vào folderId.
  // Return fileId, webViewLink, webContentLink.
}

export function getDrivePreviewUrl(fileId: string) {
  return `https://drive.google.com/file/d/${fileId}/preview`;
}
```

## 6. Sheets service

File: `lib/google-sheets.ts`

```ts
export type MediaSheetRecord = {
  stt?: number;
  createdTime: string;
  mediaType: string;
  modelName?: string;
  content?: string;
  mediaLink?: string;
  driveFileId?: string;
  facebookPostUrl?: string;
  tiktokPostUrl?: string;
  youtubePostUrl?: string;
  status?: string;
  note?: string;
};

export async function appendMediaRecord(record: MediaSheetRecord) {
  // Append row vào sheet.
}

export async function readSheetRows() {
  // Read rows từ sheet.
}

export async function updateSheetCell(input: {
  rowIndex: number;
  column: string;
  value: string;
}) {
  // Update cell.
}
```

## 7. Sheet header

Tự tạo header nếu sheet rỗng:

```txt
STT
Thời gian tạo
Loại media
Người mẫu
Content
Link media
Drive file ID
Link bài đăng Facebook
Link bài đăng TikTok
Link bài đăng YouTube
Trạng thái
Ghi chú
```

## 8. Library page

Route: `/library`

Chức năng:

- Đọc rows từ Google Sheet.
- Render table.
- Cho sửa các cột:
  - Content
  - Link bài đăng Facebook
  - Link bài đăng TikTok
  - Link bài đăng YouTube
  - Trạng thái
  - Ghi chú
- Save update từng cell hoặc từng row.
- Hiển thị media preview nếu có Drive file ID.

## 9. Save media flow

Khi user bấm `Save to Drive`:

```txt
1. Validate Google connected.
2. Validate folder ID.
3. Upload file lên Drive.
4. Nhận fileId + webViewLink.
5. Tạo hoặc update MediaAsset trong SQLite.
6. Append row vào Google Sheet.
7. Lưu SheetRecord trong SQLite.
8. UI báo saved.
```
