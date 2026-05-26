import { NextResponse } from "next/server";

import { GoogleIntegrationError } from "@/lib/google-auth";
import { readSheetRows, updateSheetRow } from "@/lib/google-sheets";

export async function GET() {
  try {
    const rows = await readSheetRows();

    return NextResponse.json({ ok: true, data: rows });
  } catch (error) {
    const status = error instanceof GoogleIntegrationError ? error.status : 500;

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to read Google Sheet rows",
      },
      { status },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      rowIndex?: number;
      values?: Record<string, string>;
    };

    if (!body.rowIndex || !body.values) {
      return NextResponse.json(
        { ok: false, error: "rowIndex and values are required" },
        { status: 400 },
      );
    }

    await updateSheetRow({
      rowIndex: body.rowIndex,
      values: body.values,
    });
    const rows = await readSheetRows();

    return NextResponse.json({ ok: true, data: rows });
  } catch (error) {
    const status = error instanceof GoogleIntegrationError ? error.status : 500;

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to update Google Sheet row",
      },
      { status },
    );
  }
}
