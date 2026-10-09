import type { TableColumn } from "../Table.types";
import { getColumnLabel, getColumnValue } from "./value";

const escapeCsvCell = (value: unknown): string => {
  if (value == null) return "";
  const text = Array.isArray(value) ? value.join(", ") : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function toCsv<TData>(
  rows: TData[],
  columns: TableColumn<TData>[],
): string {
  const exportable = columns.filter((c) => c.exportable !== false && !c.hidden);
  const header = exportable.map((c) => escapeCsvCell(getColumnLabel(c)));
  const body = rows.map((row) =>
    exportable.map((c) => escapeCsvCell(getColumnValue(row, c))).join(","),
  );
  return [header.join(","), ...body].join("\r\n");
}

/** `name_2026-10-02_14-05.csv` */
export function timestampedFileName(
  baseName: string,
  extension: string,
  date = new Date(),
): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp =
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `_${pad(date.getHours())}-${pad(date.getMinutes())}`;
  const safeName = baseName.trim().replace(/[^\w-]+/g, "_") || "table";
  return `${safeName}_${stamp}.${extension}`;
}

export function downloadCsv<TData>(
  rows: TData[],
  columns: TableColumn<TData>[],
  baseName: string,
): void {
  // BOM so Excel opens UTF-8 correctly.
  const blob = new Blob(["﻿", toCsv(rows, columns)], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = timestampedFileName(baseName, "csv");
  link.click();
  URL.revokeObjectURL(url);
}
