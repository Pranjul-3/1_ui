import { format, parse, partsOf, toDate } from "./dateTime";

/** Date → the picker's value ("yyyy-MM-dd HH:mm:ss", browser local time). */
export const toLocalDateTime = (date: Date): string => format(partsOf(date));

/** The picker's value → Date (null when empty / invalid). */
export function fromLocalDateTime(value: string): Date | null {
  const parts = parse(value);
  return parts ? toDate(parts) : null;
}
