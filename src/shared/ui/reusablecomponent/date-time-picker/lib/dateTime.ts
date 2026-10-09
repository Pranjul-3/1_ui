import { fromLocalValue, toLocalValue } from "@/shared/lib/date";
import type { DateTimeParts } from "../DateTimePicker.types";

// Local browser time only: no time-zone conversion anywhere.

const pad = (n: number) => String(n).padStart(2, "0");

export const partsOf = (d: Date): DateTimeParts => ({
  year: d.getFullYear(),
  month: d.getMonth(),
  day: d.getDate(),
  hour: d.getHours(),
  minute: d.getMinutes(),
  second: d.getSeconds(),
});

export const toDate = (p: DateTimeParts) =>
  new Date(p.year, p.month, p.day, p.hour, p.minute, p.second);

// Value text <-> parts through the shared dayjs helpers (strict: impossible dates are rejected).
export const format = (p: DateTimeParts) => toLocalValue(toDate(p));

export function parse(value: string): DateTimeParts | null {
  const date = fromLocalValue(value);
  return date ? partsOf(date) : null;
}

/** Start of a local day. */
export const dayStart = (year: number, month: number, day: number) =>
  new Date(year, month, day).getTime();

export const sameDay = (a: DateTimeParts, b: DateTimeParts) =>
  a.year === b.year && a.month === b.month && a.day === b.day;

/** Day cells for a month view, padded with nulls before the 1st. */
export function monthGrid(
  year: number,
  month: number,
  weekStartsOn: number,
): Array<number | null> {
  const lead = (new Date(year, month, 1).getDay() - weekStartsOn + 7) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
}

/** Weekday short names in the browser's language, starting at `weekStartsOn`. */
export function weekdayNames(weekStartsOn: number): string[] {
  const base = new Date(2024, 0, 7); // a Sunday
  return Array.from({ length: 7 }, (_, i) =>
    new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() + ((i + weekStartsOn) % 7),
    ).toLocaleDateString([], { weekday: "narrow" }),
  );
}

export const monthLabel = (year: number, month: number) =>
  new Date(year, month, 1).toLocaleDateString([], {
    month: "long",
    year: "numeric",
  });

export const range = (count: number) =>
  Array.from({ length: count }, (_, i) => i);
export { pad };
