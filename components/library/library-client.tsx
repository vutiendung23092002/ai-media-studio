"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Save, TableProperties } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  editableSheetColumnKeySet,
  mediaSheetColumns,
  type SheetColumnKey,
  type SheetRow,
} from "@/lib/google-sheet-types";

type GoogleStatus = {
  connected: boolean;
  hasDefaultSheetId: boolean;
  hasDefaultDriveFolderId: boolean;
  error: string;
};

type ApiResponse<T> = {
  ok: boolean;
  data?: T;
  error?: string;
};

function isEditable(key: SheetColumnKey) {
  return editableSheetColumnKeySet.has(key);
}

export function LibraryClient() {
  const [status, setStatus] = useState<GoogleStatus | null>(null);
  const [rows, setRows] = useState<SheetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingRow, setSavingRow] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadRows() {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const statusRes = await fetch("/api/google/status");
      const statusJson = (await statusRes.json()) as ApiResponse<GoogleStatus>;

      if (!statusJson.ok || !statusJson.data) {
        throw new Error(statusJson.error || "Unable to load Google status");
      }

      setStatus(statusJson.data);

      if (!statusJson.data.connected) {
        setRows([]);
        setError("Google is not connected");
        return;
      }

      if (!statusJson.data.hasDefaultSheetId) {
        setRows([]);
        setError("Default Google Sheet ID is missing");
        return;
      }

      const rowsRes = await fetch("/api/google/sheets/rows");
      const rowsJson = (await rowsRes.json()) as ApiResponse<SheetRow[]>;

      if (!rowsJson.ok || !rowsJson.data) {
        throw new Error(rowsJson.error || "Unable to load sheet rows");
      }

      setRows(rowsJson.data);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load library",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void loadRows();
    });
  }, []);

  function updateCell(
    rowIndex: number,
    columnKey: SheetColumnKey,
    value: string,
  ) {
    setRows((current) =>
      current.map((row) =>
        row.rowIndex === rowIndex ? { ...row, [columnKey]: value } : row,
      ),
    );
  }

  async function saveRow(row: SheetRow) {
    setSavingRow(row.rowIndex);
    setError("");
    setMessage("");

    const values = {
      content: row.content,
      facebookPostUrl: row.facebookPostUrl,
      tiktokPostUrl: row.tiktokPostUrl,
      youtubePostUrl: row.youtubePostUrl,
      status: row.status,
      note: row.note,
    };

    try {
      const res = await fetch("/api/google/sheets/rows", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rowIndex: row.rowIndex, values }),
      });
      const json = (await res.json()) as ApiResponse<SheetRow[]>;

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to save row");
      }

      setRows(json.data);
      setMessage(`Saved row ${row.rowIndex}`);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Unable to save row",
      );
    } finally {
      setSavingRow(null);
    }
  }

  async function ensureHeaders() {
    setError("");
    setMessage("");

    try {
      const res = await fetch("/api/google/sheets/ensure-headers", {
        method: "POST",
      });
      const json = (await res.json()) as ApiResponse<{
        updated: boolean;
        appended: string[];
      }>;

      if (!json.ok || !json.data) {
        throw new Error(json.error || "Unable to ensure headers");
      }

      setMessage(
        json.data.updated
          ? `Headers updated: ${json.data.appended.join(", ")}`
          : "Headers already valid.",
      );
      await loadRows();
    } catch (headerError) {
      setError(
        headerError instanceof Error
          ? headerError.message
          : "Unable to ensure headers",
      );
    }
  }

  const setupRequired = !status?.connected || !status?.hasDefaultSheetId;

  return (
    <div className="grid gap-5">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-bold uppercase tracking-[0.16em] text-textMain">
              Google Sheet
            </h3>
            <p className="mt-1 text-sm text-textMuted">
              {loading
                ? "Loading sheet rows"
                : setupRequired
                  ? "Setup required"
                  : `${rows.length} row${rows.length === 1 ? "" : "s"} loaded`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="ghost"
              icon={<RefreshCw size={16} />}
              onClick={loadRows}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button
              type="button"
              variant="secondary"
              icon={<TableProperties size={16} />}
              onClick={ensureHeaders}
              disabled={loading || setupRequired}
            >
              Ensure Headers
            </Button>
          </div>
        </div>
        {message ? (
          <p className="mt-3 text-sm text-neonCyan">{message}</p>
        ) : null}
        {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
      </Card>

      {setupRequired ? (
        <Card className="grid min-h-72 place-items-center border-dashed bg-white/[0.02] text-center">
          <div className="max-w-xl">
            <h3 className="font-heading text-lg font-bold uppercase tracking-[0.16em] text-textMain">
              Google setup required
            </h3>
            <p className="mt-3 text-sm leading-6 text-textMuted">
              Connect Google in Settings and save a Default Google Sheet ID
              before reading or editing the media library.
            </p>
          </div>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1480px] text-left text-sm">
              <thead className="border-b border-panelBorder bg-white/[0.03] text-xs uppercase tracking-[0.12em] text-textMuted">
                <tr>
                  {mediaSheetColumns.map((column) => (
                    <th key={column.key} className="px-3 py-3 font-semibold">
                      {column.header}
                    </th>
                  ))}
                  <th className="px-3 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.length ? (
                  rows.map((row) => (
                    <tr
                      key={row.rowIndex}
                      className="border-b border-panelBorder/60"
                    >
                      {mediaSheetColumns.map((column) => {
                        const value = row[column.key] ?? "";

                        return (
                          <td
                            key={column.key}
                            className="min-w-32 px-3 py-3 align-top"
                          >
                            {isEditable(column.key) ? (
                              <input
                                value={value}
                                onChange={(event) =>
                                  updateCell(
                                    row.rowIndex,
                                    column.key,
                                    event.target.value,
                                  )
                                }
                                className="h-10 w-full rounded-md border border-panelBorder bg-white/[0.04] px-2 text-sm text-textMain outline-none focus:border-neonCyan/70"
                              />
                            ) : column.key === "mediaLink" && value ? (
                              <a
                                href={value}
                                target="_blank"
                                rel="noreferrer"
                                className="break-all text-neonCyan hover:underline"
                              >
                                {value}
                              </a>
                            ) : (
                              <span className="text-textMuted">
                                {value || "--"}
                              </span>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-3 py-3 align-top">
                        <Button
                          type="button"
                          icon={<Save size={16} />}
                          onClick={() => saveRow(row)}
                          disabled={savingRow === row.rowIndex}
                        >
                          {savingRow === row.rowIndex ? "Saving" : "Save"}
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={mediaSheetColumns.length + 1}
                      className="px-4 py-12 text-center text-textMuted"
                    >
                      No sheet rows yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
