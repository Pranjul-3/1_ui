import type { DateTimeParts } from "../DateTimePicker.types";

// Local browser time only: no time-zone conversion anywhere.

const pad = (n: number) => String(n).padStart(2, "0");
const PATTERN = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/;

export const partsOf = (d: Date): DateTimeParts => ({
  year: d.getFullYear(),
  month: d.getMonth(),
  day: d.getDate(),
  hour: d.getHours(),
  minute: d.getMinutes(),
  second: d.getSeconds(),
});

export const toDate = (p: DateTimeParts) => new Date(p.year, p.month, p.day, p.hour, p.minute, p.second);

export const format = (p: DateTimeParts) => `${p.year}-${pad(p.month + 1)}-${pad(p.day)} ${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`;

export function parse(value: string): DateTimeParts | null {
  const m = PATTERN.exec(value.trim());
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m.map(Number);
  const parts = { year: y, month: mo - 1, day: d, hour: h, minute: mi, second: s };
  return format(partsOf(toDate(parts))) === value.trim() ? parts : null;
}

/** Start of a local day. */
export const dayStart = (year: number, month: number, day: number) => new Date(year, month, day).getTime();

export const sameDay = (a: DateTimeParts, b: DateTimeParts) => a.year === b.year && a.month === b.month && a.day === b.day;

/** Day cells for a month view, padded with nulls before the 1st. */
export function monthGrid(year: number, month: number, weekStartsOn: number): Array<number | null> {
  const lead = (new Date(year, month, 1).getDay() - weekStartsOn + 7) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return [...Array.from({ length: lead }, () => null), ...Array.from({ length: days }, (_, i) => i + 1)];
}

/** Weekday short names in the browser's language, starting at `weekStartsOn`. */
export function weekdayNames(weekStartsOn: number): string[] {
  const base = new Date(2024, 0, 7); // a Sunday
  return Array.from({ length: 7 }, (_, i) =>
    new Date(base.getFullYear(), base.getMonth(), base.getDate() + ((i + weekStartsOn) % 7)).toLocaleDateString([], { weekday: "narrow" }),
  );
}

export const monthLabel = (year: number, month: number) => new Date(year, month, 1).toLocaleDateString([], { month: "long", year: "numeric" });

export const range = (count: number) => Array.from({ length: count }, (_, i) => i);
export { pad };
