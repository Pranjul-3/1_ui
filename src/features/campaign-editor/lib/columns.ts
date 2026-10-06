import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import type { DropdownOption } from "@/shared/ui/reusablecomponent";

/** One text line → cells (comma, semicolon or tab separated; surrounding quotes removed). */
export function parseRow(line: string | undefined): string[] {
  if (!line) return [];
  const delimiter = [",", ";", "\t"].reduce(
    (best, d) => (line.split(d).length > line.split(best).length ? d : best),
    ",",
  );
  return line.split(delimiter).map((c) => c.trim().replace(/^"(.*)"$/, "$1"));
}

/** Header row → column names. */
export const parseHeaderRow = parseRow;

const NUMBER_HINTS = ["mobile", "phone", "msisdn", "number", "contact"];

/** Best guess for the recipient column: a header that sounds like a phone number, else the first column. */
export function guessRecipientColumn(columns: string[]): number {
  const index = columns.findIndex((c) =>
    NUMBER_HINTS.some((hint) => c.toLowerCase().includes(hint)),
  );
  return index >= 0 ? index : 0;
}

/** A column's name, or "Column N" when the file has no name for it. */
export const columnLabel = (columns: string[], index: number) =>
  columns[index]?.trim() || T.column(index);

export const columnOptions = (columns: string[]): DropdownOption[] =>
  columns.map((_, i) => ({ value: String(i), label: columnLabel(columns, i) }));
