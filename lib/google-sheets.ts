import "server-only";

import { google } from "googleapis";

import {
  getAuthorizedGoogleClient,
  GoogleIntegrationError,
} from "@/lib/google-auth";
import {
  editableSheetColumnKeySet,
  mediaSheetColumns,
  mediaSheetHeaders,
  type MediaSheetRecord,
  type SheetColumnKey,
  type SheetRow,
} from "@/lib/google-sheet-types";
import { getServerSettings } from "@/lib/settings";

const DEFAULT_RANGE = "A:Z";
const HEADER_RANGE = "1:1";

function columnLetter(index: number) {
  let dividend = index + 1;
  let columnName = "";

  while (dividend > 0) {
    const modulo = (dividend - 1) % 26;
    columnName = String.fromCharCode(65 + modulo) + columnName;
    dividend = Math.floor((dividend - modulo) / 26);
  }

  return columnName;
}

function rowFromValues(rowIndex: number, values: string[]): SheetRow {
  return mediaSheetColumns.reduce(
    (row, column, index) => ({
      ...row,
      [column.key]: values[index] ?? "",
    }),
    { rowIndex } as SheetRow,
  );
}

function recordToRow(record: MediaSheetRecord) {
  return [
    record.stt ?? "",
    record.createdTime,
    record.mediaType,
    record.modelName ?? "",
    record.content ?? "",
    record.mediaLink ?? "",
    record.driveFileId ?? "",
    record.facebookPostUrl ?? "",
    record.tiktokPostUrl ?? "",
    record.youtubePostUrl ?? "",
    record.status ?? "",
    record.note ?? "",
  ];
}

async function getSheetsClient() {
  const auth = await getAuthorizedGoogleClient();
  return google.sheets({ version: "v4", auth });
}

async function getDefaultSheetId() {
  const settings = await getServerSettings();

  if (!settings.googleDefaultSheetId) {
    throw new GoogleIntegrationError("Missing Default Google Sheet ID");
  }

  return settings.googleDefaultSheetId;
}

export async function getSheetHeaders() {
  const spreadsheetId = await getDefaultSheetId();
  const sheets = await getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: HEADER_RANGE,
  });

  return (res.data.values?.[0] ?? []).map(String);
}

export async function ensureSheetHeaders() {
  const spreadsheetId = await getDefaultSheetId();
  const sheets = await getSheetsClient();
  const headers = await getSheetHeaders();

  if (!headers.length) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: "A1",
      valueInputOption: "RAW",
      requestBody: { values: [mediaSheetHeaders] },
    });

    return {
      headers: mediaSheetHeaders,
      updated: true,
      appended: mediaSheetHeaders,
    };
  }

  const missing = mediaSheetHeaders.filter(
    (header) => !headers.includes(header),
  );

  if (!missing.length) {
    return { headers, updated: false, appended: [] as string[] };
  }

  const startColumn = columnLetter(headers.length);
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${startColumn}1`,
    valueInputOption: "RAW",
    requestBody: { values: [missing] },
  });

  return {
    headers: [...headers, ...missing],
    updated: true,
    appended: missing,
  };
}

export async function readSheetRows() {
  const spreadsheetId = await getDefaultSheetId();
  const sheets = await getSheetsClient();
  await ensureSheetHeaders();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: DEFAULT_RANGE,
  });
  const values = (res.data.values ?? []) as string[][];

  return values.slice(1).map((row, index) => rowFromValues(index + 2, row));
}

export async function appendMediaRecord(record: MediaSheetRecord) {
  const spreadsheetId = await getDefaultSheetId();
  const sheets = await getSheetsClient();
  await ensureSheetHeaders();
  const row = recordToRow(record);

  const res = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: "A:A",
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [row] },
  });

  return {
    updatedRange: res.data.updates?.updatedRange ?? "",
    row,
  };
}

export async function updateSheetCell(input: {
  rowIndex: number;
  columnKey: SheetColumnKey;
  value: string;
}) {
  if (!editableSheetColumnKeySet.has(input.columnKey)) {
    throw new GoogleIntegrationError("This sheet column is not editable");
  }

  if (input.rowIndex < 2) {
    throw new GoogleIntegrationError("Invalid sheet row index");
  }

  const columnIndex = mediaSheetColumns.findIndex(
    (column) => column.key === input.columnKey,
  );

  if (columnIndex < 0) {
    throw new GoogleIntegrationError("Unknown sheet column");
  }

  const spreadsheetId = await getDefaultSheetId();
  const sheets = await getSheetsClient();
  await ensureSheetHeaders();

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${columnLetter(columnIndex)}${input.rowIndex}`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [[input.value]] },
  });

  return { ok: true };
}

export async function updateSheetRow(input: {
  rowIndex: number;
  values: Partial<Record<SheetColumnKey, string>>;
}) {
  const entries = Object.entries(input.values) as Array<
    [SheetColumnKey, string]
  >;

  for (const [columnKey, value] of entries) {
    await updateSheetCell({ rowIndex: input.rowIndex, columnKey, value });
  }

  return { ok: true };
}
