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

export type SheetRow = {
  rowIndex: number;
  stt: string;
  createdTime: string;
  mediaType: string;
  modelName: string;
  content: string;
  mediaLink: string;
  driveFileId: string;
  facebookPostUrl: string;
  tiktokPostUrl: string;
  youtubePostUrl: string;
  status: string;
  note: string;
};

export const mediaSheetColumns = [
  { key: "stt", header: "STT" },
  { key: "createdTime", header: "Thời gian tạo" },
  { key: "mediaType", header: "Loại media" },
  { key: "modelName", header: "Người mẫu" },
  { key: "content", header: "Content" },
  { key: "mediaLink", header: "Link media" },
  { key: "driveFileId", header: "Drive file ID" },
  { key: "facebookPostUrl", header: "Link bài đăng Facebook" },
  { key: "tiktokPostUrl", header: "Link bài đăng TikTok" },
  { key: "youtubePostUrl", header: "Link bài đăng YouTube" },
  { key: "status", header: "Trạng thái" },
  { key: "note", header: "Ghi chú" },
] as const;

export type SheetColumnKey = (typeof mediaSheetColumns)[number]["key"];

export const editableSheetColumnKeys = [
  "content",
  "facebookPostUrl",
  "tiktokPostUrl",
  "youtubePostUrl",
  "status",
  "note",
] as const satisfies readonly SheetColumnKey[];

export const editableSheetColumnKeySet = new Set<SheetColumnKey>(
  editableSheetColumnKeys,
);

export const mediaSheetHeaders = mediaSheetColumns.map(
  (column) => column.header,
);
